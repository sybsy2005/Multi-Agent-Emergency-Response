from utils.config_handler import prompts_conf
from utils.path_tool import get_abs_path
from utils.logger_handler import logger


def load_rag_prompts():
    """加载RAG总结提示词"""
    try:
        rag_prompt_path = get_abs_path(prompts_conf["rag_summarize_prompt_path"])
    except KeyError as e:
        logger.error(f"[load_rag_prompts]在yaml配置项中没有rag_summarize_prompt_path配置项")
        raise e

    try:
        return open(rag_prompt_path, "r", encoding="utf-8").read()
    except Exception as e:
        logger.error(f"[load_rag_prompts]解析RAG总结提示词出错，{str(e)}")
        raise e

def load_supervisor_prompts():
    """加载总指挥Agent提示词"""
    try:
        prompt_path = get_abs_path(prompts_conf["supervisor_prompt_path"])
    except KeyError as e:
        logger.error(f"[load_supervisor_prompts]在yaml配置项中没有supervisor_prompt_path配置项")
        raise e

    try:
        return open(prompt_path, "r", encoding="utf-8").read()
    except Exception as e:
        logger.error(f"[load_supervisor_prompts]解析总指挥Agent提示词出错，{str(e)}")
        raise e


def load_disaster_perception_prompts():
    """加载灾情感知Agent提示词"""
    try:
        prompt_path = get_abs_path(prompts_conf["disaster_perception_prompt_path"])
    except KeyError as e:
        logger.error(f"[load_disaster_perception_prompts]在yaml配置项中没有disaster_perception_prompt_path配置项")
        raise e

    try:
        return open(prompt_path, "r", encoding="utf-8").read()
    except Exception as e:
        logger.error(f"[load_disaster_perception_prompts]解析灾情感知Agent提示词出错，{str(e)}")
        raise e


def load_personnel_location_prompts():
    """加载人员定位Agent提示词"""
    try:
        prompt_path = get_abs_path(prompts_conf["personnel_location_prompt_path"])
    except KeyError as e:
        logger.error(f"[load_personnel_location_prompts]在yaml配置项中没有personnel_location_prompt_path配置项")
        raise e

    try:
        return open(prompt_path, "r", encoding="utf-8").read()
    except Exception as e:
        logger.error(f"[load_personnel_location_prompts]解析人员定位Agent提示词出错，{str(e)}")
        raise e


def load_risk_assessment_prompts():
    """加载风险评估Agent提示词"""
    try:
        prompt_path = get_abs_path(prompts_conf["risk_assessment_prompt_path"])
    except KeyError as e:
        logger.error(f"[load_risk_assessment_prompts]在yaml配置项中没有risk_assessment_prompt_path配置项")
        raise e

    try:
        return open(prompt_path, "r", encoding="utf-8").read()
    except Exception as e:
        logger.error(f"[load_risk_assessment_prompts]解析风险评估Agent提示词出错，{str(e)}")
        raise e


def load_resource_scheduling_prompts():
    """加载资源调度Agent提示词"""
    try:
        prompt_path = get_abs_path(prompts_conf["resource_scheduling_prompt_path"])
    except KeyError as e:
        logger.error(f"[load_resource_scheduling_prompts]在yaml配置项中没有resource_scheduling_prompt_path配置项")
        raise e

    try:
        return open(prompt_path, "r", encoding="utf-8").read()
    except Exception as e:
        logger.error(f"[load_resource_scheduling_prompts]解析资源调度Agent提示词出错，{str(e)}")
        raise e


def load_path_planning_prompts():
    """加载路径规划Agent提示词"""
    try:
        prompt_path = get_abs_path(prompts_conf["path_planning_prompt_path"])
    except KeyError as e:
        logger.error(f"[load_path_planning_prompts]在yaml配置项中没有path_planning_prompt_path配置项")
        raise e

    try:
        return open(prompt_path, "r", encoding="utf-8").read()
    except Exception as e:
        logger.error(f"[load_path_planning_prompts]解析路径规划Agent提示词出错，{str(e)}")
        raise e


def load_medical_rescue_prompts():
    """加载医疗救援Agent提示词"""
    try:
        prompt_path = get_abs_path(prompts_conf["medical_rescue_prompt_path"])
    except KeyError as e:
        logger.error(f"[load_medical_rescue_prompts]在yaml配置项中没有medical_rescue_prompt_path配置项")
        raise e

    try:
        return open(prompt_path, "r", encoding="utf-8").read()
    except Exception as e:
        logger.error(f"[load_medical_rescue_prompts]解析医疗救援Agent提示词出错，{str(e)}")
        raise e


def load_evacuation_guidance_prompts():
    """加载疏散引导Agent提示词"""
    try:
        prompt_path = get_abs_path(prompts_conf["evacuation_guidance_prompt_path"])
    except KeyError as e:
        logger.error(f"[load_evacuation_guidance_prompts]在yaml配置项中没有evacuation_guidance_prompt_path配置项")
        raise e

    try:
        return open(prompt_path, "r", encoding="utf-8").read()
    except Exception as e:
        logger.error(f"[load_evacuation_guidance_prompts]解析疏散引导Agent提示词出错，{str(e)}")
        raise e


def load_communication_support_prompts():
    """加载通信保障Agent提示词"""
    try:
        prompt_path = get_abs_path(prompts_conf["communication_support_prompt_path"])
    except KeyError as e:
        logger.error(f"[load_communication_support_prompts]在yaml配置项中没有communication_support_prompt_path配置项")
        raise e

    try:
        return open(prompt_path, "r", encoding="utf-8").read()
    except Exception as e:
        logger.error(f"[load_communication_support_prompts]解析通信保障Agent提示词出错，{str(e)}")
        raise e
