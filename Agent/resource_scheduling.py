"""
资源调度Agent (Resource Scheduling Agent)
负责应急救援资源的统筹管理与精准调度

工作流阶段3-行动层2（与疏散引导并行执行）
前置依赖：灾情感知Agent（基础数据）、风险评估Agent（风险等级）、路径规划Agent（路径可行性数据）、人员定位Agent（资源需求）
后续消费者：总指挥Agent
"""
from typing import Any, Dict, List

from langchain_core.prompts import ChatPromptTemplate
from langchain_core.messages import HumanMessage, SystemMessage

from Agent.evidence_report import track_evidence
from Agent.base_agent import BaseAgent, AgentResult, AgentType
from utils.prompt_loader import load_resource_scheduling_prompts
from utils.logger_handler import logger


class ResourceSchedulingAgent(BaseAgent):
    """资源调度Agent"""

    agent_type = AgentType.RESOURCE_SCHEDULING
    agent_name = "resource_scheduling"
    description = "资源调度Agent，负责应急救援资源的统筹管理与精准调度"

    def _load_prompt(self):
        try:
            self.prompt_text = load_resource_scheduling_prompts()
        except Exception as e:
            logger.warning(f"[ResourceSchedulingAgent] 加载提示词失败: {str(e)}")
            self.prompt_text = "你是资源调度Agent，负责应急救援资源的统筹管理与精准调度。"

    def _init_chain(self):
        self.prompt_template = ChatPromptTemplate.from_messages([
            ("system", self.prompt_text),
            ("human", "{input}")
        ])

    @track_evidence
    def process(self, state: Dict[str, Any]) -> AgentResult:
        """
        处理资源调度逻辑 - 工作流阶段3-2（与疏散引导并行）
        依赖：路径规划（路径可行性）+ 风险评估 + 人员定位 + 灾情感知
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

            coordinates = perception_data.get("coordinates", "") or path_data.get("coordinates", "")

            # 1. 获取地点坐标
            if not coordinates:
                geo_result = self.call_tool("geocoding", address=location)
                coordinates = geo_result.get("data", "") if geo_result.get("success") else ""

            # 2. 物资库存查询（使用专用工具）
            material_result = self.call_tool("material_inventory", material_type="all", location=location)
            material_info = material_result.get("data", "") if material_result.get("success") else ""

            # 3. 车辆调度（使用专用工具）
            if disaster_type == "地震":
                vehicle_info = "待医护回报转运需求及车组核定能力；待审批，未派车。"
                fire_vehicle_info = "待消防负责人核定任务和车型；待审批，未派车。"
            else:
                vehicle_result = self.call_tool("vehicle_dispatch", vehicle_type="ambulance", location=coordinates or location, count=3)
                vehicle_info = vehicle_result.get("data") or ""
            
                # 调度消防车
                fire_vehicle_result = self.call_tool("vehicle_dispatch", vehicle_type="fire_truck", location=coordinates or location, count=2)
                fire_vehicle_info = fire_vehicle_result.get("data") or ""

            # 4. 电力设施查询（使用专用工具）
            power_info = risk_data.get("power_info", "")
            if not power_info:
                power_result = self.call_tool("power_facility_query", location=coordinates or location, radius=5000)
                power_info = power_result.get("data", "") if power_result.get("success") else ""

            # 5. 设施搜索（使用专用工具）
            facility_hospital_result = self.call_tool("facility_search", facility_type="hospital", location=coordinates or location, radius=5000)
            facility_hospital_info = facility_hospital_result.get("data", "") if facility_hospital_result.get("success") else ""
            
            facility_fire_result = self.call_tool("facility_search", facility_type="fire_station", location=coordinates or location, radius=5000)
            facility_fire_info = facility_fire_result.get("data", "") if facility_fire_result.get("success") else ""

            # 6. 搜索附近医院（复用已有数据）
            hospital_info = personnel_data.get("hospitals", "") or facility_hospital_info
            if not hospital_info:
                hospital_result = self.call_tool("poi_search", keywords="医院", location=coordinates or location, radius=5000)
                hospital_info = hospital_result.get("data", "") if hospital_result.get("success") else ""

            # 7. 搜索附近消防站
            fire_info = facility_fire_info
            if not fire_info:
                fire_result = self.call_tool("poi_search", keywords="消防站", location=coordinates or location, radius=5000)
                fire_info = fire_result.get("data", "") if fire_result.get("success") else ""

            # 8. 搜索附近派出所
            police_result = self.call_tool("poi_search", keywords="派出所", location=coordinates or location, radius=5000)
            police_info = police_result.get("data", "") if police_result.get("success") else ""

            # 9. 检索资源调度知识
            knowledge_result = self.call_tool("knowledge_search", query="应急救援资源调度", k=3)
            knowledge_info = knowledge_result.get("data", "") if knowledge_result.get("success") else ""

            # 10. 路径规划（用于物资运输路线）
            route_info = ""
            if coordinates:
                route_result = self.call_tool("route_planning", origin=coordinates, destination=coordinates)
                if route_result.get("success"):
                    route_info = route_result.get("data", "")

            task = f"""
请制定应急救援资源调度方案：

【灾情信息】
- 灾害类型：{disaster_type}
- 发生地点：{location}
- 坐标信息：{coordinates}

【人员定位分析（来自人员定位Agent）】
{personnel_output[:500] if personnel_output else '暂无'}

【风险评估（来自风险评估Agent）】
{risk_output[:500] if risk_output else '暂无'}

【路径规划方案（来自路径规划Agent）- 关键：路径可行性数据】
{path_output[:800] if path_output else '暂无路径规划结果'}

请特别注意路径规划Agent提供的路径可行性结论，据此判断资源能否通过相应路线送达。

【物资库存情况】
{material_info}

【车辆调度情况】
{vehicle_info}

{fire_vehicle_info}

【周边电力设施】
{power_info}

【周边医院资源】
{hospital_info}

【周边消防站】
{fire_info}

【周边派出所】
{police_info}

【运输路线参考】
{route_info if route_info else '暂无'}

【资源调度知识】
{knowledge_info}

请综合以上信息，制定完整的资源调度方案，包括：
1. 资源需求评估（基于人员定位和风险评估的人员、物资、设备需求清单）
2. 路径可行性分析（基于路径规划结论，判断哪些路线可调度资源、哪些路线受限）
3. 可用资源清单（周边可调用的资源总量）
4. 资源调配计划（按优先级分配，明确资源来源、运输路线、到达时间）
5. 资源协调机制（跨部门协调、资源动态调配方案）
6. 后勤保障安排（物资储备、补给线路、中转点设置）
7. 调度风险预案（路径中断时的备用调度方案）

注意：此方案将纳入总指挥最终救援指令中，请确保调度计划基于路径可行性结论。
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
                    "coordinates": coordinates,
                    "hospitals": hospital_info,
                    "fire_stations": fire_info,
                    "material_info": material_info,
                    "vehicle_info": vehicle_info,
                },
                next_agents=[]
            )

        except Exception as e:
            logger.error(f"[ResourceSchedulingAgent] 处理失败: {str(e)}", exc_info=True)
            return self.format_error(f"处理失败: {str(e)}")
