"""
疏散引导Agent (Evacuation Guidance Agent)
负责群众疏散组织与引导

工作流阶段3-行动层2（与资源调度并行执行）
前置依赖：人员定位Agent（人员分布）、风险评估Agent（危险区域）、路径规划Agent（疏散路线）
后续消费者：总指挥Agent
"""
from typing import Any, Dict, List

from langchain_core.prompts import ChatPromptTemplate
from langchain_core.messages import HumanMessage, SystemMessage

from Agent.evidence_report import track_evidence
from Agent.base_agent import BaseAgent, AgentResult, AgentType
from utils.prompt_loader import load_evacuation_guidance_prompts
from utils.logger_handler import logger


class EvacuationGuidanceAgent(BaseAgent):
    """疏散引导Agent"""

    agent_type = AgentType.EVACUATION_GUIDANCE
    agent_name = "evacuation_guidance"
    description = "疏散引导Agent，负责群众疏散组织与引导"

    def _load_prompt(self):
        try:
            self.prompt_text = load_evacuation_guidance_prompts()
        except Exception as e:
            logger.warning(f"[EvacuationGuidanceAgent] 加载提示词失败: {str(e)}")
            self.prompt_text = "你是疏散引导Agent，负责群众疏散组织与引导。"

    def _init_chain(self):
        self.prompt_template = ChatPromptTemplate.from_messages([
            ("system", self.prompt_text),
            ("human", "{input}")
        ])

    @track_evidence
    def process(self, state: Dict[str, Any]) -> AgentResult:
        """
        处理疏散引导逻辑 - 工作流阶段3-2（与资源调度并行）
        依赖：路径规划（疏散路线）+ 人员定位 + 风险评估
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
            risk_output = agent_results.get("risk_assessment", {}).get("output", "")
            risk_data = agent_results.get("risk_assessment", {}).get("data", {})
            path_output = agent_results.get("path_planning", {}).get("output", "")
            path_data = agent_results.get("path_planning", {}).get("data", {})

            coordinates = perception_data.get("coordinates", "") or personnel_data.get("coordinates", "")

            # 1. 检索疏散引导知识
            knowledge_result = self.call_tool("knowledge_search", query=f"{disaster_type}疏散引导", k=3)
            knowledge_info = knowledge_result.get("data", "") if knowledge_result.get("success") else ""

            # 2. 路损分析（使用专用工具）
            road_loss_result = self.call_tool("road_loss_analysis", location=coordinates or location, radius=5000)
            road_loss_info = road_loss_result.get("data", "") if road_loss_result.get("success") else ""

            # 3. 灾害演化模拟（使用专用工具）
            evolution_info = risk_data.get("evolution_info", "")
            if not evolution_info:
                evolution_result = self.call_tool("evolution_simulation", disaster_type="general", location=coordinates or location, intensity=5.0, duration_hours=12)
                evolution_info = evolution_result.get("data", "") if evolution_result.get("success") else ""

            # 4. 设施搜索（使用专用工具）
            facility_shelter_result = self.call_tool("facility_search", facility_type="shelter", location=coordinates or location, radius=5000)
            facility_shelter_info = facility_shelter_result.get("data", "") if facility_shelter_result.get("success") else ""
            
            facility_hospital_result = self.call_tool("facility_search", facility_type="hospital", location=coordinates or location, radius=5000)
            facility_hospital_info = facility_hospital_result.get("data", "") if facility_hospital_result.get("success") else ""

            # 5. 搜索附近避难场所（复用已有数据）
            shelter_info = personnel_data.get("shelters", "") or facility_shelter_info or path_data.get("shelters", "")
            if not shelter_info:
                shelter_result = self.call_tool("poi_search", keywords="避难所", location=coordinates or location, radius=5000)
                shelter_info = shelter_result.get("data", "") if shelter_result.get("success") else ""

            # 6. 搜索医院（作为伤员疏散目的地）
            hospital_info = personnel_data.get("hospitals", "") or facility_hospital_info
            if not hospital_info:
                hospital_result = self.call_tool("poi_search", keywords="医院", location=coordinates or location, radius=5000)
                hospital_info = hospital_result.get("data", "") if hospital_result.get("success") else ""

            # 7. 通知发布（模拟疏散通知）
            notification_result = self.call_tool(
                "notification_publish", 
                content=f"紧急疏散通知：{location}发生{disaster_type}，请周边居民立即按照指定路线疏散至最近的避难场所",
                target_area=location,
                notification_type="emergency",
                channels="sms,broadcast,app"
            )
            notification_info = notification_result.get("data") or ""

            # 8. 路径规划（用于疏散路线）
            route_info = ""
            if coordinates:
                route_result = self.call_tool("route_planning", origin=coordinates, destination=coordinates)
                if route_result.get("success"):
                    route_info = route_result.get("data", "")

            task = f"""
请制定群众疏散引导方案：

【灾情信息】
- 灾害类型：{disaster_type}
- 发生地点：{location}

【人员情况（来自人员定位Agent）】
{personnel_output[:800] if personnel_output else '暂无人员定位信息'}

【风险评估（来自风险评估Agent）- 需要规避的危险区域】
{risk_output[:800] if risk_output else '暂无风险评估结果'}

【路径规划方案（来自路径规划Agent）- 关键：疏散路线数据】
{path_output[:1000] if path_output else '暂无路径规划结果'}

请使用路径规划Agent提供的群众疏散路线，作为疏散引导的核心依据。

【路损分析】
{road_loss_info}

【灾害演化模拟】
{evolution_info}

【疏散引导知识】
{knowledge_info}

【周边避难场所】
{shelter_info}

【周边医院】
{hospital_info}

【疏散通知参考】
{notification_info}

【疏散路线参考】
{route_info if route_info else '暂无'}

请综合以上信息，制定完整的疏散引导方案，包括：
1. 疏散范围和对象确定（基于风险评估确定疏散区域，基于人员定位确定疏散人数）
2. 疏散路线安排（使用路径规划Agent的疏散路线，标注各路线容量）
3. 集合点设置（利用避难场所作为疏散集合点）
4. 疏散组织方案（疏散分组、引导人员配置、疏散时序）
5. 特殊人群照顾方案（老人、儿童、孕妇、残疾人、病人的专项疏散方案）
6. 防踩踏措施（人流控制、通道管理、应急预案）
7. 疏散广播话术（分阶段疏散通知的具体话术）
8. 安全提示和注意事项

注意：此方案将纳入总指挥最终救援指令中，请确保疏散路线与路径规划方案一致。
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
                    "shelters": shelter_info,
                    "road_loss_info": road_loss_info,
                    "notification_info": notification_info,
                },
                next_agents=[]
            )

        except Exception as e:
            logger.error(f"[EvacuationGuidanceAgent] 处理失败: {str(e)}", exc_info=True)
            return self.format_error(f"处理失败: {str(e)}")
