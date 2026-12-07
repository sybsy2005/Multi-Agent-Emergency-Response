"""
状态定义
定义LangGraph图的状态结构

重要：使用Send API并行时，所有字段必须使用Annotated定义reducer，
否则多个并行分支同时返回状态更新会报错：
  "Can receive only one value per step. Use an Annotated key to handle multiple values."
"""
from typing import Any, Dict, List, Optional, TypedDict, Annotated, NotRequired
from langgraph.graph.message import add_messages
import operator
from utils.agent_profiles import round_instructions


class DisasterInfo(TypedDict):
    situation: NotRequired[Dict[str, Any]]
    search_scope: NotRequired[Dict[str, Any]]
    prior_hospitals: NotRequired[Dict[int, str]]
    team_origin_coordinates: NotRequired[str]
    team_staging: NotRequired[Dict[str, Any]]
    pickup_is_map_entrance: NotRequired[bool]
    evacuation_exits: NotRequired[List[Dict[str, Any]]]
    pickup_label: NotRequired[str]
    draft_only: NotRequired[bool]
    report_site: NotRequired[Dict[str, Any]]
    workspace_city: NotRequired[str]
    operator_site: NotRequired[Dict[str, Any]]
    area_catalog: NotRequired[Dict[str, Any]]
    evacuation_mode: NotRequired[str]
    """灾情信息"""
    type: str  # 灾害类型
    location: str  # 发生地点（行政区域，如：新建区）
    severity: str  # 严重程度
    time: Optional[str]  # 发生时间
    description: Optional[str]  # 详细描述
    # 震源详细信息
    epicenter_address: Optional[str]  # 震源详细地址（如：江西理工大学南昌校区）
    epicenter_coordinates: Optional[str]  # 震源坐标（经度,纬度）
    epicenter_source: NotRequired[Optional[str]]
    reported_quakes: NotRequired[List[Dict[str,str]]]
    rescue_origin_coordinates: NotRequired[str]
    response_decision: NotRequired[Dict[str,Any]]
    admin_district: Optional[str]  # 所属行政区域（区县名）
    admin_adcode: Optional[str]  # 行政区划代码
    admin_province: Optional[str]  # 所属省份
    admin_city: Optional[str]  # 所属城市


class AgentResult(TypedDict):
    """Agent执行结果"""
    success: bool
    agent_name: str
    output: str
    data: Dict[str, Any]
    next_agents: List[str]
    error: Optional[str]


class ToolCallResult(TypedDict):
    """工具调用结果"""
    tool_name: str  # 工具名称
    params: Dict[str, Any]  # 调用参数
    result: Any  # 返回结果
    timestamp: str  # 调用时间
    caller_agent: str  # 调用者Agent


# ==================== Reducer 函数 ====================

def _merge_dict(old, new):
    """合并字典：新值覆盖旧值中相同的key，保留各自独有的key"""
    if old is None:
        return new
    if new is None:
        return old
    return {**(old if isinstance(old, dict) else {}),
            **(new if isinstance(new, dict) else {})}


def _keep_first(old, new):
    """LangGraph initializes this string channel to ""; retain the first real input."""
    return old or new


def _keep_latest(old, new):
    """保留最新值"""
    return new


def _merge_tool_results(old, new):
    """
    合并工具调用结果
    使用 tool_name + params_hash 作为键，避免重复调用相同参数的工具
    """
    if old is None:
        old = {}
    if new is None:
        return old
    
    result = dict(old)
    for key, value in new.items():
        if key not in result:
            # 只保存第一次调用的结果，后续相同参数的调用直接复用
            result[key] = value
    return result


class AgentState(TypedDict):
    """
    多Agent系统状态

    工作流阶段：
    Phase 1: 灾情感知Agent采集基础灾情数据
    Phase 2: 人员定位 + 风险评估 + 通信保障 并行（情报层）
    Phase 3-1: 路径规划Agent 单独执行（医疗救援等依赖路径结果）
    Phase 3-2: 医疗救援 + 资源调度 + 疏散引导 并行（依赖路径规划结果）
    Phase 4: 总指挥Agent汇总所有结果，校验/整合/输出指令

    并行协调机制：
      LangGraph Send API fan-out + add_edge fan-in 模式。
      多个并行分支通过 add_edge 指向同一汇合节点，
      LangGraph 自动等待所有分支完成后才执行汇合节点。
      所有字段使用 Annotated reducer 处理多分支状态合并。
    
    工具调用缓存：
      tool_results 字段存储所有Agent的工具调用结果，
      后续Agent可直接复用，避免重复调用相同参数的工具。
    """
    user_input: Annotated[str, _keep_first]
    disaster_info: Annotated[DisasterInfo, _merge_dict]
    agent_results: Annotated[Dict[str, AgentResult], _merge_dict]
    agent_instructions: Annotated[Dict[str, Dict[str, str]], _merge_dict]
    # 工具调用结果缓存 - key为 "tool_name:params_hash"
    tool_results: Annotated[Dict[str, ToolCallResult], _merge_tool_results]
    current_agent: Annotated[Optional[str], _keep_latest]
    pending_agents: Annotated[List[str], _keep_latest]
    messages: Annotated[List, operator.add]
    final_output: Annotated[Optional[str], _keep_latest]
    error: Annotated[Optional[str], _keep_latest]


def create_initial_state(user_input: str, disaster_info: Optional[Dict] = None) -> AgentState:
    """创建初始状态"""
    return AgentState(
        user_input=user_input,
        disaster_info=disaster_info or {},
        agent_results={},
        agent_instructions=round_instructions(),
        tool_results={},  # 初始化工具调用结果缓存
        current_agent=None,
        pending_agents=[],
        messages=[],
        final_output=None,
        error=None
    )


# ==================== 工具结果共享辅助函数 ====================

def make_tool_cache_key(tool_name: str, **params) -> str:
    """生成工具缓存键"""
    import json
    import hashlib
    sorted_params = json.dumps(params, sort_keys=True, ensure_ascii=False, default=str)
    params_hash = hashlib.md5(sorted_params.encode()).hexdigest()[:8]
    return f"{tool_name}:{params_hash}"


def get_cached_tool_result(state: AgentState, tool_name: str, **params) -> Optional[Any]:
    """
    从状态中获取缓存的工具调用结果
    
    Args:
        state: 当前状态
        tool_name: 工具名称
        **params: 工具调用参数
    
    Returns:
        缓存的结果，如果不存在则返回None
    """
    cache_key = make_tool_cache_key(tool_name, **params)
    tool_results = state.get("tool_results", {})
    cached = tool_results.get(cache_key)
    if cached:
        return cached.get("result")
    return None


def save_tool_result(state: AgentState, tool_name: str, result: Any, 
                     caller_agent: str, **params) -> Dict[str, ToolCallResult]:
    """
    保存工具调用结果到状态
    
    Args:
        state: 当前状态
        tool_name: 工具名称
        result: 调用结果
        caller_agent: 调用者Agent名称
        **params: 工具调用参数
    
    Returns:
        更新后的tool_results字典（用于状态更新）
    """
    from datetime import datetime
    cache_key = make_tool_cache_key(tool_name, **params)
    
    new_result = {
        cache_key: ToolCallResult(
            tool_name=tool_name,
            params=params,
            result=result,
            timestamp=datetime.now().isoformat(),
            caller_agent=caller_agent
        )
    }
    
    # 合并到现有结果
    existing = state.get("tool_results", {})
    return {**existing, **new_result}
