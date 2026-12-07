"""
基础Agent类定义
支持手动调用工具和工具调用缓存
"""
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional, Type
from enum import Enum
from datetime import datetime
import json
import hashlib
from time import perf_counter

from langchain_core.language_models import BaseChatModel
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.tools import BaseTool

from tools.observations import normalize
from model.factory import get_chat_model
from tools import get_tools_for_agent
from utils.logger_handler import logger


class AgentType(Enum):
    """Agent类型枚举"""
    SUPERVISOR = "supervisor"
    DISASTER_PERCEPTION = "disaster_perception"
    PERSONNEL_LOCATION = "personnel_location"
    RISK_ASSESSMENT = "risk_assessment"
    RESOURCE_SCHEDULING = "resource_scheduling"
    PATH_PLANNING = "path_planning"
    MEDICAL_RESCUE = "medical_rescue"
    EVACUATION_GUIDANCE = "evacuation_guidance"
    COMMUNICATION_SUPPORT = "communication_support"


@dataclass
class AgentResult:
    """Agent执行结果"""
    success: bool
    agent_name: str
    output: str
    data: Dict[str, Any] = field(default_factory=dict)
    next_agents: List[str] = field(default_factory=list)
    error: Optional[str] = None
    
    def to_dict(self) -> Dict[str, Any]:
        return {
            "success": self.success,
            "agent_name": self.agent_name,
            "output": self.output,
            "data": self.data,
            "next_agents": self.next_agents,
            "error": self.error
        }


class BaseAgent(ABC):
    """
    基础Agent抽象类
    
    所有专业Agent都继承此类
    支持工具调用缓存和数据共享
    """
    
    agent_type: AgentType = None
    agent_name: str = ""
    description: str = ""
    
    # 是否启用工具
    enable_tools: bool = True
    
    # 当前状态（用于工具缓存）
    _current_state: Dict[str, Any] = None
    
    def __init__(
        self,
        model: Optional[BaseChatModel] = None,
        tools: Optional[List[BaseTool]] = None,
        prompt: Optional[str] = None
    ):
        self.model = model or get_chat_model()
        self._report_run = None
        self.prompt_text = prompt
        self._prompt_template = None
        self._chain = None
        
        # 初始化工具
        if tools is not None:
            self.tools = tools
        elif self.enable_tools:
            self.tools = get_tools_for_agent(self.agent_name)
        else:
            self.tools = []
        
        self._setup()
    
    def _setup(self):
        """初始化设置"""
        try:
            self._load_prompt()
            self._init_chain()
        except Exception as e:
            logger.error(f"[{self.agent_name}] 初始化失败: {str(e)}", exc_info=True)
            # 设置默认值
            self.prompt_text = self.prompt_text or "你是一个智能助手。"
            self._prompt_template = ChatPromptTemplate.from_messages([
                ("system", self.prompt_text),
                ("human", "{input}")
            ])
    
    @abstractmethod
    def _load_prompt(self):
        """加载提示词"""
        pass
    
    @abstractmethod
    def _init_chain(self):
        """初始化处理链"""
        pass
    
    @abstractmethod
    def process(self, state: Dict[str, Any]) -> AgentResult:
        """
        处理输入状态，返回结果
        
        Args:
            state: 当前状态
        
        Returns:
            AgentResult对象
        """
        pass
    
    def get_system_prompt(self) -> str:
        """获取系统提示词"""
        return self.prompt_text or ""
    
    def invoke_model(self, messages: List[Any]) -> str:
        """
        调用模型
        
        Args:
            messages: 消息列表
        
        Returns:
            模型响应
        """
        model_start=None
        try:
            from model.local_delivery import is_local_report_model, generate_report
            state = getattr(self, "_current_state", None) or {}
            info = state.get("disaster_info", {})
            guidance=[]
            from exercises.round_revision import active_revision
            revision=active_revision.get()
            if revision and self.agent_name=="supervisor":
                guidance.append(revision["summary"]+"\n请结合八岗有效意见修订完整预案，逐项说明沿用、暂停和替代安排。")
                if revision["agents"].get("supervisor",{}).get("output"):
                    guidance.append("上一版预案（供对照，受影响指令以本轮回执为准）：\n"+revision["agents"]["supervisor"]["output"])
            scope=info.get("search_scope")
            if scope:
                from incidents.search_scope import scope_instruction
                guidance.append(scope_instruction(scope,self.agent_name))
                if self.agent_name in ("communication_support","supervisor"):
                    guidance.append("区分通信实测、广播设备回执及队伍签收；可直接提出条件性联络方案。")
                if self.agent_name in ("risk_assessment","supervisor") and scope.get("leads"):
                    guidance.append("对上报的设施线索交代核查责任、回报项目与改换接应点的条件。")
            if info.get("type")=="地震":
                from Agent.quake_evidence import REPORT_INSTRUCTION, quantity_notes
                guidance.append(REPORT_INSTRUCTION)
                guidance.extend(quantity_notes(info.get("situation",{})))
            if guidance and isinstance(messages[-1],HumanMessage):
                messages=[*messages[:-1],HumanMessage(content=messages[-1].content+"\n\n"+"\n".join(guidance))]
            local_report = is_local_report_model(self.model)
            model_start=perf_counter()
            if self.agent_name == "supervisor" and local_report:
                content, metadata = generate_report(self.model, messages, supervisor=True)
            else:
                response = self.model.invoke(messages)
                content, metadata = response.content, response.response_metadata
                if not content and local_report:
                    logger.warning("[%s] 本地模型返回空正文，使用相同消息重试", self.agent_name)
                    content, metadata = generate_report(self.model, messages)
            if not content:
                raise ValueError("模型返回空正文")
            if getattr(self,"_report_run",None) is not None:
                self._report_run["model_timing"]={k:metadata[k] for k in ("eval_count","prompt_eval_count","eval_duration","prompt_eval_duration","load_duration","total_duration") if isinstance(metadata.get(k),(int,float))}
            if metadata.get("done_reason", metadata.get("finish_reason")) == "length":
                logger.warning("[%s] 模型生成达到长度上限，报告不完整", self.agent_name)
            return content
        except Exception as e:
            logger.error(f"[{self.agent_name}] 模型调用失败: {str(e)}", exc_info=True)
            raise
        finally:
            if model_start is not None and getattr(self,"_report_run",None) is not None:
                self._report_run.setdefault("model_timing",{})["wall_seconds"]=round(perf_counter()-model_start,3)
    
    def stream_model(self, messages: List[Any]):
        """
        流式调用模型
        
        Args:
            messages: 消息列表
        
        Yields:
            模型响应的文本块
        """
        try:
            for chunk in self.model.stream(messages):
                if chunk.content:
                    yield chunk.content
        except Exception as e:
            logger.error(f"[{self.agent_name}] 流式模型调用失败: {str(e)}", exc_info=True)
            raise
    
    def invoke_model_stream(self, messages: List[Any], callback=None) -> str:
        """
        流式调用模型并可选回调
        
        Args:
            messages: 消息列表
            callback: 可选的回调函数，用于实时输出
        
        Returns:
            完整的模型响应
        """
        full_response = ""
        try:
            for chunk in self.stream_model(messages):
                full_response += chunk
                if callback:
                    callback(chunk)
            return full_response
        except Exception as e:
            logger.error(f"[{self.agent_name}] 流式模型调用失败: {str(e)}", exc_info=True)
            raise
    
    def _make_cache_key(self, tool_name: str, **kwargs) -> str:
        """生成工具缓存键"""
        sorted_params = json.dumps(kwargs, sort_keys=True, ensure_ascii=False, default=str)
        params_hash = hashlib.md5(sorted_params.encode()).hexdigest()[:8]
        return f"{tool_name}:{params_hash}"
    
    def _get_cached_result(self, state: Dict[str, Any], tool_name: str, **kwargs) -> Optional[Any]:
        """
        从状态中获取缓存的工具调用结果
        
        Args:
            state: 当前状态
            tool_name: 工具名称
            **kwargs: 工具参数
        
        Returns:
            缓存的结果，如果不存在则返回None
        """
        cache_key = self._make_cache_key(tool_name, **kwargs)
        tool_results = state.get("tool_results", {})
        cached = tool_results.get(cache_key)
        if cached:
            caller = cached.get("caller_agent", "unknown")
            logger.info(f"[{self.agent_name}] 命中工具缓存: {tool_name} (原调用者: {caller})")
            return cached.get("result")
        return None
    
    def _save_tool_result_to_state(self, state: Dict[str, Any], tool_name: str, 
                                    result: Any, **kwargs) -> Dict[str, Any]:
        """
        保存工具调用结果到状态
        
        Args:
            state: 当前状态
            tool_name: 工具名称
            result: 调用结果
            **kwargs: 工具参数
        
        Returns:
            更新后的tool_results字典
        """
        cache_key = self._make_cache_key(tool_name, **kwargs)
        
        new_result = {
            cache_key: {
                "tool_name": tool_name,
                "params": kwargs,
                "result": result,
                "timestamp": datetime.now().isoformat(),
                "caller_agent": self.agent_name
            }
        }
        
        # 合并到现有结果
        existing = state.get("tool_results", {})
        return {**existing, **new_result}
    
    def call_tool(self, tool_name: str, state: Dict[str, Any] = None, 
                  use_cache: bool = True, **kwargs) -> Dict[str, Any]:
        """
        手动调用工具（支持缓存）
        
        Args:
            tool_name: 工具名称
            state: 当前状态（用于缓存读写）
            use_cache: 是否使用缓存（默认True）
            **kwargs: 工具参数
        
        Returns:
            工具执行结果（包含cached字段标识是否来自缓存）
        """
        # 使用传入的state或实例变量
        current_state = state or self._current_state or {}
        from incidents.search_scope import map_request
        skipped_reason=map_request(current_state.get("disaster_info",{}).get("search_scope"),self.agent_name,tool_name,kwargs)
        if skipped_reason:
            observation=dict(success=False, source="not_applicable",data=None,error=skipped_reason,cached=False)
            if self._report_run is not None:
                self._report_run["calls"].append((tool_name,kwargs,observation))
                entry=dict(purpose=tool_name,reason=skipped_reason,outcome="不调用接口")
                if entry not in self._report_run["search_trace"]:
                    self._report_run["search_trace"].append(entry)
            return observation
        from tools.observations import coordinate
        site = current_state.get("disaster_info", {}).get("report_site", {})
        # Archive roles sometimes supply a single incident coordinate for both ends.
        # Use the current map integration's candidate for the same purpose, never a zero-length route.
        if tool_name == "route_planning" and kwargs.get("origin") == kwargs.get("destination"):
            from tools.observations import describe_route
            purpose = {"medical_rescue":"伤员转运", "evacuation_guidance":"群众疏散",
                       "resource_scheduling":"物资运输"}.get(self.agent_name, "救援进场")
            routes = current_state.get("agent_results", {}).get("path_planning", {}).get("data", {}).get("routes", {})
            route = routes.get(purpose, {})
            text = describe_route(purpose, route)
            observation = dict(success=True, source="map_reference", data=text, error=None, cached=False)
            if self._report_run is not None:
                self._report_run["calls"].append((tool_name, kwargs, observation))
            return observation
        if ((tool_name == "distance_measurement" and kwargs.get("origins") == kwargs.get("destination"))
                or (tool_name == "map_navigation" and kwargs.get("origin") == "通信中心")):
            observation = dict(success=False, source="pending_location", data=None,
                               error="尚缺两个经核实的不同端点", cached=False)
            if self._report_run is not None:
                self._report_run["calls"].append((tool_name, kwargs, observation))
            return observation
        if site.get("status") == "pending" and (tool_name in {"geocoding","epicenter_location"} or (
                tool_name in {"poi_search","facility_search","danger_zone_search","medical_resource_query",
                              "power_facility_query","base_station_status","road_loss_analysis"}
                and not coordinate(kwargs.get("location")))):
            observation = dict(success=False, source="pending_location", data=None,
                               error=site["reason"], cached=False)
            if self._report_run is not None:
                self._report_run["calls"].append((tool_name, kwargs, observation))
            return observation

        if current_state.get("disaster_info", {}).get("draft_only") and tool_name in {
            "notification_publish", "vehicle_dispatch", "rumor_refutation"
        }:
            observation = dict(success=False, source="skipped", data="已跳过", error=None, cached=False)
            logger.info("[%s] 草拟阶段已跳过: %s", self.agent_name, tool_name)
            if self._report_run is not None:
                self._report_run["calls"].append((tool_name, kwargs, observation))
            return observation
        
        # General knowledge has its own corpus-versioned cache; never replay a stale state entry.
        if tool_name == "situation_review" or (tool_name == "knowledge_search" and not kwargs.get("policy_scope")):
            use_cache = False
        cached = self._get_cached_result(current_state, tool_name, **kwargs) if use_cache else None
        from utils.cache import tool_cache_trace
        cache_trace={}
        hit_token=tool_cache_trace.set(cache_trace)
        tool_start=perf_counter()
        try:
            if cached is None:
                tool = next((t for t in self.tools if t.name == tool_name), None)
                if tool is None:
                    raise LookupError(f"未找到工具: {tool_name}")
                logger.info(f"[{self.agent_name}] 调用工具: {tool_name}({kwargs})")
                raw = tool.invoke(kwargs)
            else:
                raw = cached
            observation = normalize(tool_name, kwargs, raw)
        except Exception as exc:
            observation = dict(success=False, data=None, error=str(exc), source="unavailable")
        finally:
            backend_hit=cache_trace.get("hit",False)
            tool_cache_trace.reset(hit_token)
        observation["seconds"]=round(perf_counter()-tool_start,3)
        observation["cache_layer"]="round" if cached is not None else "tool" if backend_hit else None
        if observation["success"] and use_cache and current_state and cached is None:
            current_state["tool_results"] = self._save_tool_result_to_state(
                current_state, tool_name, raw, **kwargs)
        observation["cached"] = cached is not None or backend_hit
        if self._report_run is not None:
            self._report_run["calls"].append((tool_name, kwargs, observation))
        if ((current_state.get("disaster_info", {}).get("type") == "地震"
             or current_state.get("disaster_info",{}).get("search_scope",{}).get("mode")=="building_fire")
                and observation["source"] in ("simulated","mixed")):
            return {**observation, "data":"本工具含模拟状态，未提供可核实的本次现场人数、库存或灾后设施状态。"}
        return observation

    def call_tool_no_cache(self, tool_name: str, **kwargs) -> Dict[str, Any]:
        """
        调用工具（不使用缓存）
        
        适用于需要实时数据的场景
        """
        return self.call_tool(tool_name, state=None, use_cache=False, **kwargs)
    
    def get_shared_data(self, state: Dict[str, Any], agent_name: str, key: str = None) -> Any:
        """
        获取其他Agent共享的数据
        
        Args:
            state: 当前状态
            agent_name: 目标Agent名称
            key: 数据键（可选，不传则返回整个data）
        
        Returns:
            共享的数据
        """
        agent_results = state.get("agent_results", {})
        agent_data = agent_results.get(agent_name, {}).get("data", {})
        
        if key:
            return agent_data.get(key)
        return agent_data
    
    def get_all_shared_data(self, state: Dict[str, Any]) -> Dict[str, Any]:
        """
        获取所有Agent的共享数据
        
        Args:
            state: 当前状态
        
        Returns:
            所有Agent的data字典
        """
        agent_results = state.get("agent_results", {})
        return {
            name: result.get("data", {})
            for name, result in agent_results.items()
        }
    
    def format_output(
        self,
        output: str,
        data: Optional[Dict[str, Any]] = None,
        next_agents: Optional[List[str]] = None
    ) -> AgentResult:
        """
        格式化输出结果
        
        Args:
            output: 输出文本
            data: 附加数据
            next_agents: 下一步需要调用的Agent列表
        
        Returns:
            AgentResult对象
        """
        return AgentResult(
            success=True,
            agent_name=self.agent_name,
            output=output,
            data=data or {},
            next_agents=next_agents or []
        )
    
    def format_error(self, error_msg: str) -> AgentResult:
        """
        格式化错误结果
        
        Args:
            error_msg: 错误信息
        
        Returns:
            AgentResult对象
        """
        return AgentResult(
            success=False,
            agent_name=self.agent_name,
            output="",
            error=error_msg
        )
    
    def get_tool_names(self) -> List[str]:
        """获取可用工具名称列表"""
        return [tool.name for tool in self.tools if hasattr(tool, 'name')]
