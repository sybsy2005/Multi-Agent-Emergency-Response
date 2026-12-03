"""
图定义
使用LangGraph构建多Agent工作流图

工作流架构（Send API并行）：
  阶段1: 灾情感知Agent -> 采集基础灾情数据
  阶段2: Send -> [人员定位, 风险评估, 通信保障] 并行（情报层）
  阶段3-1: 路径规划Agent -> 单独执行（医疗救援等依赖路径结果）
  阶段3-2: Send -> [医疗救援, 资源调度, 疏散引导] 并行（依赖路径规划）
  阶段4: 总指挥Agent -> 汇总8个Agent结果，校验/整合/输出指令

并行协调机制（关键设计）：
  使用 LangGraph Send API 的 fan-out + add_edge fan-in 模式：
  - fan-out: 通过 add_conditional_edges 返回 Send 列表，并行启动多个分支
  - fan-in: 所有并行分支通过 add_edge 指向同一个汇合节点
  - LangGraph 自动等待所有分支完成后，合并状态，再执行汇合节点
  - 无需手动追踪完成状态，也无需条件路由来等待并行分支
"""
from typing import Literal

from langgraph.graph import StateGraph, END
from langgraph.types import Send

from graph.state import AgentState, create_initial_state
from graph.nodes import (
    disaster_perception_node,
    personnel_location_node,
    risk_assessment_node,
    communication_support_node,
    action_phase1_dispatch_node,
    action_phase2_dispatch_node,
    path_planning_node,
    medical_rescue_node,
    resource_scheduling_node,
    evacuation_guidance_node,
    supervisor_node,
)
from utils.logger_handler import logger


# ==================== v1: 简化版（串行+条件分支，无真正并行） ====================

def route_after_perception(state: AgentState) -> Literal["personnel_location", "risk_assessment", "communication_support"]:
    """v1路由：灾情感知完成后，启动阶段2"""
    logger.info("[Router-v1] 阶段1完成 -> 启动阶段2情报层")
    return "personnel_location"


def route_after_intelligence(state: AgentState) -> Literal["action_phase1_dispatch", "__end__"]:
    """v1路由：情报层全部完成后，启动行动层第一阶段"""
    pending = state.get("pending_agents", [])
    if pending:
        return END
    logger.info("[Router-v1] 阶段2情报层全部完成 -> 启动阶段3-1")
    return "action_phase1_dispatch"


def route_after_action1(state: AgentState) -> Literal["action_phase2_dispatch", "__end__"]:
    """v1路由：行动层第一阶段完成后，启动第二阶段"""
    pending = state.get("pending_agents", [])
    if pending:
        return END
    logger.info("[Router-v1] 阶段3-1全部完成 -> 启动阶段3-2")
    return "action_phase2_dispatch"


def route_after_action2(state: AgentState) -> Literal["supervisor", "__end__"]:
    """v1路由：行动层第二阶段完成后，启动总指挥"""
    pending = state.get("pending_agents", [])
    if pending:
        return END
    logger.info("[Router-v1] 阶段3全部完成 -> 启动阶段4总指挥")
    return "supervisor"


def create_emergency_response_graph():
    """
    创建应急救援响应图（v1: 串行条件分支版本）

    注意：此版本通过pending_agents队列实现条件分支，
    但并非真正的并行执行。如需真正的并行，请使用 create_emergency_response_graph_v2()
    """
    workflow = StateGraph(AgentState)

    workflow.add_node("disaster_perception", disaster_perception_node)
    workflow.add_node("personnel_location", personnel_location_node)
    workflow.add_node("risk_assessment", risk_assessment_node)
    workflow.add_node("communication_support", communication_support_node)
    workflow.add_node("action_phase1_dispatch", action_phase1_dispatch_node)
    workflow.add_node("action_phase2_dispatch", action_phase2_dispatch_node)
    workflow.add_node("path_planning", path_planning_node)
    workflow.add_node("medical_rescue", medical_rescue_node)
    workflow.add_node("resource_scheduling", resource_scheduling_node)
    workflow.add_node("evacuation_guidance", evacuation_guidance_node)
    workflow.add_node("supervisor", supervisor_node)

    workflow.set_entry_point("disaster_perception")

    workflow.add_conditional_edges(
        "disaster_perception",
        route_after_perception,
        {
            "personnel_location": "personnel_location",
            "risk_assessment": "risk_assessment",
            "communication_support": "communication_support",
        }
    )

    for agent_name in ["personnel_location", "risk_assessment", "communication_support"]:
        workflow.add_conditional_edges(
            agent_name,
            route_after_intelligence,
            {"action_phase1_dispatch": "action_phase1_dispatch", "__end__": END}
        )

    workflow.add_conditional_edges(
        "action_phase1_dispatch", lambda _: "path_planning", {"path_planning": "path_planning"}
    )

    for agent_name in ["path_planning", "medical_rescue"]:
        workflow.add_conditional_edges(
            agent_name,
            route_after_action1,
            {"action_phase2_dispatch": "action_phase2_dispatch", "__end__": END}
        )

    workflow.add_conditional_edges(
        "action_phase2_dispatch", lambda _: "resource_scheduling", {"resource_scheduling": "resource_scheduling"}
    )

    for agent_name in ["resource_scheduling", "evacuation_guidance"]:
        workflow.add_conditional_edges(
            agent_name,
            route_after_action2,
            {"supervisor": "supervisor", "__end__": END}
        )

    workflow.add_edge("supervisor", END)

    graph = workflow.compile()
    logger.info("[Graph] 应急救援响应图创建完成（串行条件分支工作流v1）")
    return graph


# ==================== v2: Send API并行版（fan-out + add_edge fan-in） ====================

def create_emergency_response_graph_v2():
    """
    创建应急救援响应图（v2: Send API并行版本）

    使用 LangGraph 的 fan-out + fan-in 模式实现真正的并行：

    1. disaster_perception（串行）-> Send fan-out 到情报层3个Agent
    2. 情报层3个Agent -> add_edge fan-in 到 action_phase1_dispatch（LangGraph自动等待）
    3. action_phase1_dispatch -> 执行路径规划（单独执行）
    4. 路径规划 -> Send fan-out 到行动层的3个Agent（医疗救援、资源调度、疏散引导）
    5. 行动层3个Agent -> add_edge fan-in 到 supervisor
    6. supervisor -> END

    关键：fan-in 不需要条件路由！add_edge 指向同一目标节点时，
    LangGraph 自动等待所有并行分支完成、合并状态后才执行目标节点。
    """
    from model.factory import refresh_models
    refresh_models()
    workflow = StateGraph(AgentState)

    # ==================== 添加所有节点 ====================
    workflow.add_node("disaster_perception", disaster_perception_node)
    workflow.add_node("personnel_location", personnel_location_node)
    workflow.add_node("risk_assessment", risk_assessment_node)
    workflow.add_node("communication_support", communication_support_node)
    workflow.add_node("action_phase1_dispatch", action_phase1_dispatch_node)
    workflow.add_node("path_planning", path_planning_node)
    workflow.add_node("medical_rescue", medical_rescue_node)
    workflow.add_node("resource_scheduling", resource_scheduling_node)
    workflow.add_node("evacuation_guidance", evacuation_guidance_node)
    workflow.add_node("supervisor", supervisor_node)

    workflow.set_entry_point("disaster_perception")

    # ==================== 阶段1 -> 阶段2：fan-out（Send API 并行启动情报层） ====================
    def send_intelligence_agents(state: AgentState):
        """使用 Send API 并行启动情报层三个Agent"""
        logger.info("[Router-Send] 阶段1完成 -> 并行发送到情报层3个Agent")
        return [
            Send("personnel_location", state),
            Send("risk_assessment", state),
            Send("communication_support", state),
        ]

    workflow.add_conditional_edges("disaster_perception", send_intelligence_agents)

    # ==================== 阶段2 fan-in：所有情报层Agent完成后 -> 调度节点 ====================
    # LangGraph 自动等待3个并行分支全部完成，合并状态后执行 action_phase1_dispatch
    workflow.add_edge("personnel_location", "action_phase1_dispatch")
    workflow.add_edge("risk_assessment", "action_phase1_dispatch")
    workflow.add_edge("communication_support", "action_phase1_dispatch")

    # ==================== 阶段3-1：路径规划单独执行（医疗救援等依赖路径） ====================
    # 调度节点 -> 路径规划（单独执行）
    workflow.add_edge("action_phase1_dispatch", "path_planning")

    # ==================== 阶段3-2：路径规划完成后 -> fan-out（Send API 并行启动医疗救援+资源调度+疏散引导） ====================
    def send_action_agents(state: AgentState):
        logger.info("[Router-Send] 路径规划完成 -> 并行发送到医疗救援+资源调度+疏散引导")
        return [
            Send("medical_rescue", state),
            Send("resource_scheduling", state),
            Send("evacuation_guidance", state),
        ]

    workflow.add_conditional_edges("path_planning", send_action_agents)

    # ==================== 阶段3-2 fan-in -> 阶段4 总指挥 ====================
    workflow.add_edge("medical_rescue", "supervisor")
    workflow.add_edge("resource_scheduling", "supervisor")
    workflow.add_edge("evacuation_guidance", "supervisor")

    # ==================== 阶段4 -> END ====================
    workflow.add_edge("supervisor", END)

    graph = workflow.compile()
    logger.info("[Graph] 应急救援响应图v2创建完成（Send API并行工作流）")
    return graph
