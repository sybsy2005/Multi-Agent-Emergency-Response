"""Role names and per-round report preferences used by exercises and historical replays."""
from utils.config_handler import load_rag_config


ROLE_NAMES = {
    "disaster_perception": "灾情感知", "personnel_location": "人员定位",
    "risk_assessment": "风险评估", "communication_support": "通信保障",
    "path_planning": "路径规划", "medical_rescue": "医疗救援",
    "resource_scheduling": "资源调度", "evacuation_guidance": "疏散引导",
    "supervisor": "总指挥",
}
INSTRUCTION_LIMIT = 2000


def round_instructions():
    return load_rag_config().get("agent_instructions", {})


def role_prompt(base, state, role):
    profiles = state.get("agent_instructions")
    if profiles is None:
        profiles = round_instructions()
    prefs = profiles.get(role, {})
    extra = [label + "：" + prefs[key] for key, label in
             (("focus", "岗位关注重点"), ("report", "报告呈现要求")) if prefs.get(key)]
    return base + "\n\n" + "\n".join(extra) if extra else base
