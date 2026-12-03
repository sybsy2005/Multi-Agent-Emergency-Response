"""Record tool and RAG evidence alongside the original role output."""
from copy import copy
from functools import wraps
from time import perf_counter

from rag.retrieval_trace import active
from rag.professional import agent_scope


# The field reassessment interface uses these labels for its read-only review.
CHECKS = {
    "disaster_perception": ("核对事发地点和上报时间", "请求现场测量水深及影响范围", "向气象部门复核当地观测"),
    "personnel_location": ("联系报告人复核人数与最后已知位置", "登记失联人员并去重", "核查特殊人群的转移需求"),
    "risk_assessment": ("复核积水变化及次生风险", "登记风险判断的观测时间和依据", "核查关键设施受影响范围"),
    "communication_support": ("向运营方复核基站运行状态", "通过备用渠道联系失联队伍", "登记通信回执与盲区"),
    "path_planning": ("核实起点和候选目的地坐标", "向交通或现场队伍核查道路通行", "联系接收设施核实开放情况"),
    "medical_rescue": ("核实伤员数量和现场分级", "联系接收医院核实容量", "向调度席复核车辆、路线和接收回执"),
    "resource_scheduling": ("核对实物库存和已预留数量", "核实可用车辆和驾驶员", "确认物资出发点及接收单位"),
    "evacuation_guidance": ("核查安置点容量和开放状态", "复核转移对象及无障碍需求", "核对路线并逐队登记通知签收"),
    "supervisor": ("指定现场责任人核验道路与接收点", "协调跨组核查资源冲突", "复核行动授权和未签收任务"),
}


def track_evidence(process):
    @wraps(process)
    def wrapped(instance, state):
        # Cached model/tool clients can be shared. Observations belong to this branch only.
        agent = copy(instance)
        agent._current_state = state
        path = state.get("agent_results", {}).get("path_planning", {}).get("data", {})
        audit = agent._report_run = {"calls": [], "routes": path.get("routes", {}), "search_trace":[]}
        audit.update(queries=[],proofs={},citations=[])
        audit["professional_scope"]=agent_scope(state)
        audit["professional_intent"]=state.get("user_input","")
        audit["situation"]=state.get("disaster_info",{}).get("situation",{})
        token=active.set(audit);started=perf_counter()
        try:
            result = process(agent, state)
        finally:
            active.reset(token)
        # Map receipts are useful even if text generation fails after the queries.
        result.data.update(audit.get("map_data",{}))
        filtered=False
        if result.success:
            from incidents.command_receipts import filter_status_claims, publish_instructions
            result.data["model_draft"]=result.output
            cleaned=filter_status_claims(result.output,audit["situation"].get("statements",[]))
            filtered=cleaned!=result.output
            result.output=cleaned
        if result.success and state.get("disaster_info", {}).get("type") == "地震":
            from Agent.quake_evidence import publish
            result.output = publish(agent.agent_name, state, result)
        scope=state.get("disaster_info",{}).get("search_scope")
        if result.success and scope:
            from incidents.search_scope import publish_scope
            result.output=publish_scope(agent.agent_name,scope,state,result.output,result.data)
        if result.success:
            publish_instructions(agent.agent_name,scope or {},state,result,filtered)
            if result.output != result.data["model_draft"]:
                from incidents.report_claims import trim_empty_labels
                result.output=trim_empty_labels(result.output)
        result.data["search_trace"]=audit["search_trace"]
        result.data["knowledge_trace"]={k:audit[k] for k in ("queries","proofs","citations")}
        result.data["knowledge_trace"]["professional_review"]=audit.get("professional_review",{})
        result.data["brief_runtime"]=audit.get("runtime")
        result.data["action_evidence"]=audit.get("action_evidence",[])
        result.data["elapsed_s"]=round(perf_counter()-started,3)
        result.data["verification_priorities"] = audit.get("priorities", [])
        result.data["route_evidence"] = audit["routes"]
        result.data["tool_evidence"] = [
            {"tool": n, "source": r["source"], "success": r["success"], "cached": r["cached"]}
            for n, _, r in audit["calls"]
        ]
        return result
    return wrapped
