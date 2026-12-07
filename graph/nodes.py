"""
节点定义
将Agent包装为LangGraph节点

并行协调机制：
  LangGraph Send API 创建并行分支后，所有分支通过 add_edge 指向同一汇合节点。
  LangGraph 自动等待所有分支完成并合并状态后，才执行汇合节点。
  无需手动追踪完成状态（pending_agents 仅用于日志显示）。

工具调用缓存：
  tool_results 字段存储所有Agent的工具调用结果，后续Agent可直接复用，
  避免重复调用相同参数的工具，提高执行效率。
"""
from typing import Any, Callable, Dict

from graph.state import AgentState
from Agent.base_agent import AgentResult, BaseAgent
from Agent.supervisor import SupervisorAgent
from Agent.disaster_perception import DisasterPerceptionAgent
from Agent.personnel_location import PersonnelLocationAgent
from Agent.risk_assessment import RiskAssessmentAgent
from Agent.resource_scheduling import ResourceSchedulingAgent
from Agent.path_planning import PathPlanningAgent
from Agent.medical_rescue import MedicalRescueAgent
from Agent.evacuation_guidance import EvacuationGuidanceAgent
from Agent.communication_support import CommunicationSupportAgent
from utils.logger_handler import logger


# Agent实例缓存
_agent_instances: Dict[str, BaseAgent] = {}


def get_agent_instance(agent_name: str) -> BaseAgent:
    """获取Agent实例（单例模式）"""
    if agent_name not in _agent_instances:
        agent_classes = {
            "supervisor": SupervisorAgent,
            "disaster_perception": DisasterPerceptionAgent,
            "personnel_location": PersonnelLocationAgent,
            "risk_assessment": RiskAssessmentAgent,
            "resource_scheduling": ResourceSchedulingAgent,
            "path_planning": PathPlanningAgent,
            "medical_rescue": MedicalRescueAgent,
            "evacuation_guidance": EvacuationGuidanceAgent,
            "communication_support": CommunicationSupportAgent,
        }
        agent_class = agent_classes.get(agent_name)
        if agent_class:
            _agent_instances[agent_name] = agent_class()
    return _agent_instances.get(agent_name)


def _execute_agent(agent_name: str, state: AgentState) -> AgentResult:
    """执行单个Agent并返回结果"""
    if state["disaster_info"].get("historical_clock"):
        from exercises.activities import historical_reply
        return historical_reply(agent_name,state)
    from exercises.round_revision import active_revision
    revision=active_revision.get()
    if revision and agent_name not in revision["roles"]:
        prior=revision["agents"][agent_name]
        data=dict(prior.get("snapshot_data",{}))
        data.update({k:prior[k] for k in ("routes","route_receipts","facilities","map_focus","route_conflicts") if k in prior})
        data["inherited_from"]=prior.get("inherited_from") or revision["previous"]
        return AgentResult(True,agent_name,prior["output"],data)
    agent = get_agent_instance(agent_name)
    if not agent:
        return AgentResult(
            success=False,
            agent_name=agent_name,
            output="",
            data={},
            next_agents=[],
            error=f"未找到Agent: {agent_name}"
        )
    
    
    if revision and revision.get("road_update") and agent_name!="supervisor":
        from Agent.evidence_report import revise_road_opinion
        return revise_road_opinion(agent,state)
    return agent.process(state)


def _save_result(agent_name: str, result: AgentResult, state: AgentState):
    """
    将Agent结果保存到状态中。
    并行分支中不可变地更新字典和列表（创建新对象而非就地修改），
    配合 state.py 中的 _merge_dict 和 operator.add reducer 正确合并。
    
    同时处理工具调用结果缓存：
    - 从Agent的数据中提取tool_results_update并合并到状态
    """
    state["agent_results"] = {
        **state.get("agent_results", {}),
        agent_name: result.to_dict()
    }
    if result.output:
        state["messages"] = state.get("messages", []) + [
            {"role": "assistant", "content": f"[{agent_name}] {result.output}", "name": agent_name}
        ]
    
    # 处理工具调用结果缓存
    tool_results_update = result.data.pop("tool_results_update", None) if result.data else None
    if tool_results_update:
        existing = state.get("tool_results", {})
        state["tool_results"] = {**existing, **tool_results_update}


# ==================== 各阶段节点函数 ====================

def disaster_perception_node(state: AgentState) -> AgentState:
    """阶段1：灾情感知Agent - 采集基础灾情数据"""
    agent_name = "disaster_perception"
    logger.info(f"[Node] ====== 阶段1: 执行 {agent_name} ======")
    try:
        state["current_agent"] = agent_name
        from tools.report_site import resolve_site
        from incidents.situation import derive
        info = dict(state.get("disaster_info") or {})
        if "situation" not in info:
            info["situation"]=derive([state.get("user_input","")])
        from incidents.search_scope import derive_scope
        info["search_scope"]=derive_scope(info,info.get("prior_hospitals"))
        info["report_site"] = info.get("operator_site") or info.get("report_site") or resolve_site(state.get("user_input",""),info,info.get("workspace_city",""))
        state["disaster_info"] = info
        result = _execute_agent(agent_name, state)
        _save_result(agent_name, result, state)
        logger.info(f"[Node] {agent_name} 执行完成, success={result.success}")
        if result.success:
            state["pending_agents"] = ["personnel_location", "risk_assessment", "communication_support"]
            logger.info(f"[Node] 阶段2 待并行执行: {state['pending_agents']}")
        else:
            state["error"] = f"{agent_name}: {result.error or '执行失败'}"
    except Exception as e:
        logger.error(f"[Node] {agent_name} 执行失败: {str(e)}", exc_info=True)
        state["agent_results"] = {
            **state.get("agent_results", {}),
            agent_name: AgentResult(success=False, agent_name=agent_name, output="",
                                    data={}, next_agents=[], error=str(e)).to_dict()
        }
        state["error"] = f"{agent_name}: {str(e)}"
    return state


# ==================== 阶段2：情报层（3个Agent并行） ====================

def personnel_location_node(state: AgentState) -> AgentState:
    """阶段2：人员定位Agent（并行）"""
    agent_name = "personnel_location"
    logger.info(f"[Node] ====== 阶段2(并行): 执行 {agent_name} ======")
    try:
        state["current_agent"] = agent_name
        result = _execute_agent(agent_name, state)
        _save_result(agent_name, result, state)
        logger.info(f"[Node] {agent_name} 执行完成, success={result.success}")
    except Exception as e:
        logger.error(f"[Node] {agent_name} 执行失败: {str(e)}", exc_info=True)
        state["agent_results"] = {
            **state.get("agent_results", {}),
            agent_name: AgentResult(success=False, agent_name=agent_name, output="",
                                    data={}, next_agents=[], error=str(e)).to_dict()
        }
    return state


def risk_assessment_node(state: AgentState) -> AgentState:
    """阶段2：风险评估Agent（并行）"""
    agent_name = "risk_assessment"
    logger.info(f"[Node] ====== 阶段2(并行): 执行 {agent_name} ======")
    try:
        state["current_agent"] = agent_name
        result = _execute_agent(agent_name, state)
        _save_result(agent_name, result, state)
        logger.info(f"[Node] {agent_name} 执行完成, success={result.success}")
    except Exception as e:
        logger.error(f"[Node] {agent_name} 执行失败: {str(e)}", exc_info=True)
        state["agent_results"] = {
            **state.get("agent_results", {}),
            agent_name: AgentResult(success=False, agent_name=agent_name, output="",
                                    data={}, next_agents=[], error=str(e)).to_dict()
        }
    return state


def communication_support_node(state: AgentState) -> AgentState:
    """阶段2：通信保障Agent（并行）"""
    agent_name = "communication_support"
    logger.info(f"[Node] ====== 阶段2(并行): 执行 {agent_name} ======")
    try:
        state["current_agent"] = agent_name
        result = _execute_agent(agent_name, state)
        _save_result(agent_name, result, state)
        logger.info(f"[Node] {agent_name} 执行完成, success={result.success}")
    except Exception as e:
        logger.error(f"[Node] {agent_name} 执行失败: {str(e)}", exc_info=True)
        state["agent_results"] = {
            **state.get("agent_results", {}),
            agent_name: AgentResult(success=False, agent_name=agent_name, output="",
                                    data={}, next_agents=[], error=str(e)).to_dict()
        }
    return state


# ==================== 阶段3调度与行动层 ====================

def action_phase1_dispatch_node(state: AgentState) -> AgentState:
    """
    阶段3-调度节点：情报层全部完成后（LangGraph自动等待），启动路径规划
    路径规划需要单独执行，因为医疗救援、资源调度、疏散引导都依赖路径
    """
    logger.info("[Node] ====== 阶段3-调度: 情报层全部完成，启动路径规划 ======")
    state["pending_agents"] = ["path_planning"]
    logger.info(f"[Node] 阶段3-1 待执行: 路径规划（医疗救援等依赖路径结果）")
    return state


def path_planning_node(state: AgentState) -> AgentState:
    """阶段3-1：路径规划Agent（单独执行，医疗救援等依赖此结果）"""
    agent_name = "path_planning"
    logger.info(f"[Node] ====== 阶段3-1: 执行 {agent_name} ======")
    try:
        state["current_agent"] = agent_name
        result = _execute_agent(agent_name, state)
        _save_result(agent_name, result, state)
        logger.info(f"[Node] {agent_name} 执行完成, success={result.success}")
        # 路径规划完成后，设置待执行的并行Agent
        state["pending_agents"] = ["medical_rescue", "resource_scheduling", "evacuation_guidance"]
        logger.info(f"[Node] 阶段3-2 待并行执行: {state['pending_agents']}")
    except Exception as e:
        logger.error(f"[Node] {agent_name} 执行失败: {str(e)}", exc_info=True)
        state["agent_results"] = {
            **state.get("agent_results", {}),
            agent_name: AgentResult(success=False, agent_name=agent_name, output="",
                                    data={}, next_agents=[], error=str(e)).to_dict()
        }
    return state


def action_phase2_dispatch_node(state: AgentState) -> AgentState:
    """
    阶段3-调度节点（保留用于兼容，实际不执行）
    路径规划完成后直接通过 Send API 分发到三个Agent
    """
    logger.info("[Node] ====== 阶段3-调度: 已通过Send API分发到医疗救援+资源调度+疏散引导 ======")
    return state


def medical_rescue_node(state: AgentState) -> AgentState:
    """阶段3-2：医疗救援Agent（依赖路径规划，与资源调度、疏散引导并行）"""
    agent_name = "medical_rescue"
    logger.info(f"[Node] ====== 阶段3-2(并行): 执行 {agent_name} ======")
    try:
        state["current_agent"] = agent_name
        result = _execute_agent(agent_name, state)
        _save_result(agent_name, result, state)
        logger.info(f"[Node] {agent_name} 执行完成, success={result.success}")
    except Exception as e:
        logger.error(f"[Node] {agent_name} 执行失败: {str(e)}", exc_info=True)
        state["agent_results"] = {
            **state.get("agent_results", {}),
            agent_name: AgentResult(success=False, agent_name=agent_name, output="",
                                    data={}, next_agents=[], error=str(e)).to_dict()
        }
    return state


def resource_scheduling_node(state: AgentState) -> AgentState:
    """阶段3-2：资源调度Agent（依赖路径规划，与医疗救援、疏散引导并行）"""
    agent_name = "resource_scheduling"
    logger.info(f"[Node] ====== 阶段3-2(并行): 执行 {agent_name} ======")
    try:
        state["current_agent"] = agent_name
        result = _execute_agent(agent_name, state)
        _save_result(agent_name, result, state)
        logger.info(f"[Node] {agent_name} 执行完成, success={result.success}")
    except Exception as e:
        logger.error(f"[Node] {agent_name} 执行失败: {str(e)}", exc_info=True)
        state["agent_results"] = {
            **state.get("agent_results", {}),
            agent_name: AgentResult(success=False, agent_name=agent_name, output="",
                                    data={}, next_agents=[], error=str(e)).to_dict()
        }
    return state


def evacuation_guidance_node(state: AgentState) -> AgentState:
    """阶段3-2：疏散引导Agent（依赖路径规划，与医疗救援、资源调度并行）"""
    agent_name = "evacuation_guidance"
    logger.info(f"[Node] ====== 阶段3-2(并行): 执行 {agent_name} ======")
    try:
        state["current_agent"] = agent_name
        result = _execute_agent(agent_name, state)
        _save_result(agent_name, result, state)
        logger.info(f"[Node] {agent_name} 执行完成, success={result.success}")
    except Exception as e:
        logger.error(f"[Node] {agent_name} 执行失败: {str(e)}", exc_info=True)
        state["agent_results"] = {
            **state.get("agent_results", {}),
            agent_name: AgentResult(success=False, agent_name=agent_name, output="",
                                    data={}, next_agents=[], error=str(e)).to_dict()
        }
    return state


def supervisor_node(state: AgentState) -> AgentState:
    """阶段4：总指挥Agent - 汇总所有Agent结果，校验/整合/输出指令"""
    agent_name = "supervisor"
    logger.info(f"[Node] ====== 阶段4: 执行 {agent_name} (总指挥汇总) ======")
    try:
        state["current_agent"] = agent_name
        result = _execute_agent(agent_name, state)
        _save_result(agent_name, result, state)
        state["final_output"] = result.output
        logger.info(f"[Node] {agent_name} 执行完成, success={result.success}")
    except Exception as e:
        logger.error(f"[Node] {agent_name} 执行失败: {str(e)}", exc_info=True)
        state["agent_results"] = {
            **state.get("agent_results", {}),
            agent_name: AgentResult(success=False, agent_name=agent_name, output="",
                                    data={}, next_agents=[], error=str(e)).to_dict()
        }
        state["error"] = f"{agent_name}: {str(e)}"
    return state


def create_agent_nodes() -> Dict[str, Callable[[AgentState], AgentState]]:
    """创建所有Agent节点"""
    return {
        "supervisor": supervisor_node,
        "disaster_perception": disaster_perception_node,
        "personnel_location": personnel_location_node,
        "risk_assessment": risk_assessment_node,
        "resource_scheduling": resource_scheduling_node,
        "path_planning": path_planning_node,
        "medical_rescue": medical_rescue_node,
        "evacuation_guidance": evacuation_guidance_node,
        "communication_support": communication_support_node,
    }
