"""
路径规划Agent (Path Planning Agent)
负责救援路线和疏散路线的科学规划

工作流阶段3-行动层1（单独执行，医疗救援、资源调度、疏散引导依赖此结果）
前置依赖：人员定位Agent（人员分布+坐标）、风险评估Agent（风险区域）、灾情感知Agent（基础数据）
后续消费者：医疗救援Agent（转运路线）、资源调度Agent（路径可行性）、疏散引导Agent（疏散路线）、总指挥Agent
"""
from typing import Any, Dict, List

from langchain_core.prompts import ChatPromptTemplate
from langchain_core.messages import HumanMessage, SystemMessage

from tools.observations import describe_route
from tools.assessment_routes import hazard_markers, plan_routes, route_conflicts
from incidents.response_points import map_priorities
from Agent.evidence_report import track_evidence
from Agent.base_agent import BaseAgent, AgentResult, AgentType
from utils.prompt_loader import load_path_planning_prompts
from utils.logger_handler import logger


class PathPlanningAgent(BaseAgent):
    """路径规划Agent"""

    agent_type = AgentType.PATH_PLANNING
    agent_name = "path_planning"
    description = "路径规划Agent，负责救援路线和疏散路线的科学规划"

    def _load_prompt(self):
        try:
            self.prompt_text = load_path_planning_prompts()
        except Exception as e:
            logger.warning(f"[PathPlanningAgent] 加载提示词失败: {str(e)}")
            self.prompt_text = "你是路径规划Agent，负责救援路线和疏散路线的科学规划。"

    def _init_chain(self):
        self.prompt_template = ChatPromptTemplate.from_messages([
            ("system", self.prompt_text),
            ("human", "{input}")
        ])

    @track_evidence
    def process(self, state: Dict[str, Any]) -> AgentResult:
        """
        处理路径规划逻辑 - 工作流阶段3-1（单独执行，医疗救援等依赖此结果）
        依赖：人员定位 + 风险评估 + 灾情感知
        """
        try:
            user_input = state.get("user_input", "")
            disaster_info = state.get("disaster_info", {})
            agent_results = state.get("agent_results", {})

            location = disaster_info.get("location", "未知地点")
            disaster_type = disaster_info.get("type", "未知灾害")

            # 获取前置Agent结果
            perception_data = agent_results.get("disaster_perception", {}).get("data", {})
            perception_output = agent_results.get("disaster_perception", {}).get("output", "")
            personnel_output = agent_results.get("personnel_location", {}).get("output", "")
            personnel_data = agent_results.get("personnel_location", {}).get("data", {})
            risk_output = agent_results.get("risk_assessment", {}).get("output", "")

            # 使用已有的坐标数据
            coordinates = perception_data.get("coordinates", "") or personnel_data.get("coordinates", "")

            # 1. 获取灾害地点坐标（如果前面未获取到）
            site = disaster_info.get("report_site", {})
            if not coordinates and not site:
                geo_result = self.call_tool("geocoding", address=location)
                coordinates = geo_result.get("data", "") if geo_result.get("success") else ""

            # 2. 搜索附近避难场所
            shelter_info = personnel_data.get("shelters", "")
            if not shelter_info:
                shelter_result = self.call_tool("poi_search", keywords="避难所", location=coordinates or location, radius=5000)
                shelter_info = shelter_result.get("data", "") if shelter_result.get("success") else ""

            # 3. 检索路径规划知识
            knowledge_result = self.call_tool("knowledge_search", query=f"{disaster_type}疏散路线规划", k=3)
            knowledge_info = knowledge_result.get("data", "") if knowledge_result.get("success") else ""

            road = self.call_tool("road_loss_analysis", location=coordinates or location, radius=5000)
            road_loss_info = road["data"] if road["success"] else ""
            routes, facilities = plan_routes(self.call_tool, disaster_info, coordinates,trace=self._report_run["search_trace"])
            hazards = hazard_markers(perception_data.get("hazard_areas",{}), disaster_info.get("situation",{}),
                                     perception_data.get("coordinates"))
            conflicts = route_conflicts(routes,hazards)
            self._report_run["routes"] = routes
            self._report_run["map_data"] = dict(routes=routes,facilities=facilities,route_conflicts=conflicts,
                                                map_focus=map_priorities(disaster_info))
            from exercises.round_revision import map_publisher
            publish_map=map_publisher.get()
            if publish_map:
                publish_map(self._report_run["map_data"])
            route_info = "\n".join(describe_route(k, v) for k, v in routes.items())
            route_info += "\n" + "\n".join("、".join(n["routes"])+"："+n["text"] for n in conflicts)
            hospital_info = routes["伤员转运"].get("facility") or "医院位置未知"

            distance_info = route_info
            navigation_info = describe_route("救援进场", routes.get("救援进场", {}))

            task = f"""
请规划应急救援和疏散路线：

【灾情信息】
- 灾害类型：{disaster_type}
- 发生地点：{location}
- 坐标信息：{coordinates}

【灾情感知报告摘要】
{perception_output[:500] if perception_output else '暂无'}

【人员定位分析（来自人员定位Agent）】
{personnel_output[:800] if personnel_output else '暂无人员定位信息'}

【风险评估（来自风险评估Agent）- 影响路线安全性】
{risk_output[:800] if risk_output else '暂无风险评估结果'}

【周边避难场所】
{shelter_info}

【周边医院】
{hospital_info}

【距离测量参考】
{distance_info if distance_info else '暂无'}

【路损分析】
{road_loss_info}

【导航路线参考】
{navigation_info if navigation_info else '暂无'}

【路径规划知识】
{knowledge_info}

【示例路线数据】
{route_info if route_info else '暂无路线信息'}

请综合以上信息，制定完整的路径规划方案，包括：
1. 路线可行性评估（基于风险评估和路损分析的危险区域规避）
2. 救援队伍进场条件及已取得的地图候选；缺少集结点或回执则待核
3. 伤员转运路线（从灾害点到最近医院的路线）
4. 群众疏散路线和备选安排；仅可引用本轮对应终点的有效高德回执
5. 各路线的距离和时间估算
6. 路线安全评估（标注各路段的风险等级）
7. 路径可行性结论（哪些路线可通行、哪些需要清理或管制）

重要：路径可行性结论将供资源调度Agent和疏散引导Agent使用。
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
                    "shelters": shelter_info,
                    "routes": routes,
                    "facilities": facilities,
                    "route_conflicts": conflicts,
                    "road_loss_info": road_loss_info,
                    "hospitals": hospital_info,
                },
                next_agents=[]
            )

        except Exception as e:
            logger.error(f"[PathPlanningAgent] 处理失败: {str(e)}", exc_info=True)
            return self.format_error(f"处理失败: {str(e)}")
