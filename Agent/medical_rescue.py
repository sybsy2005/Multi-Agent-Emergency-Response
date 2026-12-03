"""
医疗救援Agent (Medical Rescue Agent)
负责伤员救治方案制定与医疗资源协调

工作流阶段3-行动层2（依赖路径规划，与资源调度、疏散引导并行执行）
前置依赖：路径规划Agent（转运路线）、人员定位Agent（人员分布+伤情估计）、灾情感知Agent（基础数据）
后续消费者：总指挥Agent
"""
from typing import Any, Dict, List

from langchain_core.prompts import ChatPromptTemplate
from langchain_core.messages import HumanMessage, SystemMessage

from Agent.evidence_report import track_evidence
from Agent.base_agent import BaseAgent, AgentResult, AgentType
from utils.prompt_loader import load_medical_rescue_prompts
from utils.logger_handler import logger


class MedicalRescueAgent(BaseAgent):
    """医疗救援Agent"""

    agent_type = AgentType.MEDICAL_RESCUE
    agent_name = "medical_rescue"
    description = "医疗救援Agent，负责伤员救治方案制定与医疗资源协调"

    def _load_prompt(self):
        try:
            self.prompt_text = load_medical_rescue_prompts()
        except Exception as e:
            logger.warning(f"[MedicalRescueAgent] 加载提示词失败: {str(e)}")
            self.prompt_text = "你是医疗救援Agent，负责伤员救治方案制定与医疗资源协调。"

    def _init_chain(self):
        self.prompt_template = ChatPromptTemplate.from_messages([
            ("system", self.prompt_text),
            ("human", "{input}")
        ])

    @track_evidence
    def process(self, state: Dict[str, Any]) -> AgentResult:
        """
        处理医疗救援逻辑 - 工作流阶段3-2（依赖路径规划，与资源调度、疏散引导并行）
        依赖：路径规划（转运路线）+ 人员定位 + 灾情感知
        """
        try:
            user_input = state.get("user_input", "")
            disaster_info = state.get("disaster_info", {})
            agent_results = state.get("agent_results", {})

            location = disaster_info.get("location", "未知地点")
            disaster_type = disaster_info.get("type", "未知灾害")

            # 获取前置Agent结果
            perception_data = agent_results.get("disaster_perception", {}).get("data", {})
            personnel_output = agent_results.get("personnel_location", {}).get("output", "")
            personnel_data = agent_results.get("personnel_location", {}).get("data", {})
            # 获取路径规划结果（关键依赖）
            path_output = agent_results.get("path_planning", {}).get("output", "")
            path_data = agent_results.get("path_planning", {}).get("data", {})

            # 使用已有坐标
            coordinates = perception_data.get("coordinates", "") or personnel_data.get("coordinates", "") or path_data.get("coordinates", "")

            # 1. 检索医疗急救知识
            knowledge_result = self.call_tool("knowledge_search", query=f"{disaster_type}伤员救治急救", k=3)
            knowledge_info = knowledge_result.get("data", "") if knowledge_result.get("success") else ""

            # 2. 医疗资源查询（使用专用工具）
            medical_resource_result = self.call_tool("medical_resource_query", location=coordinates or location, resource_type="hospital")
            medical_resource_info = medical_resource_result.get("data", "") if medical_resource_result.get("success") else ""
            
            # 查询救护车资源
            ambulance_result = self.call_tool("medical_resource_query", location=coordinates or location, resource_type="ambulance")
            ambulance_info = ambulance_result.get("data", "") if ambulance_result.get("success") else ""

            # 3. 设施搜索（使用专用工具）
            facility_hospital_result = self.call_tool("facility_search", facility_type="hospital", location=coordinates or location, radius=5000)
            facility_hospital_info = facility_hospital_result.get("data", "") if facility_hospital_result.get("success") else ""

            # 4. 搜索附近医院（复用已有数据）
            hospital_info = personnel_data.get("hospitals", "") or facility_hospital_info
            if not hospital_info:
                hospital_result = self.call_tool("poi_search", keywords="医院", location=coordinates or location, radius=5000)
                hospital_info = hospital_result.get("data", "") if hospital_result.get("success") else ""

            # 5. 生命体征监测演示（如有伤员信息）
            vital_signs_info = ""
            if "伤员" in user_input or "受伤" in user_input:
                # 模拟生命体征监测（实际应用中需要真实患者ID）
                vital_result = self.call_tool("vital_signs_monitor", patient_id="patient_001", vital_type="all")
                vital_signs_info = vital_result.get("data", "") if vital_result.get("success") else ""

            # 6. 路径规划（用于伤员转运）
            route_info = ""
            if coordinates:
                route_result = self.call_tool("route_planning", origin=coordinates, destination=coordinates)
                if route_result.get("success"):
                    route_info = route_result.get("data", "")

            task = f"""
请制定医疗救援方案：

【灾情信息】
- 灾害类型：{disaster_type}
- 发生地点：{location}
- 坐标信息：{coordinates}
- 现场描述：{user_input}

【人员情况（来自人员定位Agent）】
{personnel_output[:1000] if personnel_output else '暂无人员定位信息'}

【路径规划方案（来自路径规划Agent）- 关键：伤员转运路线数据】
{path_output[:1000] if path_output else '暂无路径规划结果'}

请使用路径规划Agent提供的伤员转运路线，作为伤员转运安排的核心依据。

【医疗资源查询】
{medical_resource_info}

【救护车资源】
{ambulance_info}

【周边医院资源】
{hospital_info}

【生命体征监测参考】
{vital_signs_info if vital_signs_info else '暂无具体伤员信息'}

【转运路线参考】
{route_info if route_info else '暂无'}

【医疗急救知识】
{knowledge_info}

请综合以上信息，制定完整的医疗救援方案，包括：
1. 伤情评估（伤亡预测、伤情分布、危重/重伤/轻伤数量估算）
2. START检伤分类方案（红/黄/绿/黑色标识分类标准及处置优先级）
3. 现场救治方案（急救措施、临时医疗点设置）
4. 伤员转运安排（使用路径规划的转运路线，明确目标医院分配、转运优先级）
5. 医疗资源需求（药品清单、设备清单、医务人员配置）
6. 特殊伤情处置（针对{disaster_type}的特殊伤情处理方案）
7. 心理干预建议（灾后心理危机干预方案）

注意：此方案将纳入总指挥最终救援指令中，请确保转运路线与路径规划方案一致。
"""

            messages = [
                SystemMessage(content=self.prompt_text),
                HumanMessage(content=task)
            ]

            response = self.invoke_model(messages)

            return AgentResult(
                success=True,
                agent_name=self.agent_name,
                output=response,
                data={
                    "hospitals": hospital_info,
                    "medical_resources": medical_resource_info,
                    "ambulance_info": ambulance_info,
                },
                next_agents=[]
            )

        except Exception as e:
            logger.error(f"[MedicalRescueAgent] 处理失败: {str(e)}", exc_info=True)
            return self.format_error(f"处理失败: {str(e)}")
