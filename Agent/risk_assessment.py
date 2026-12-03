"""
风险评估Agent (Risk Assessment Agent)
负责识别、分析灾害风险并生成风险评估报告

工作流阶段2（情报层，并行执行）
前置依赖：灾情感知Agent的基础灾情数据
后续消费者：资源调度Agent、疏散引导Agent、总指挥Agent
"""
from typing import Any, Dict, List

from langchain_core.prompts import ChatPromptTemplate
from langchain_core.messages import HumanMessage, SystemMessage

from Agent.evidence_report import track_evidence
from Agent.base_agent import BaseAgent, AgentResult, AgentType
from utils.prompt_loader import load_risk_assessment_prompts
from utils.logger_handler import logger


class RiskAssessmentAgent(BaseAgent):
    """风险评估Agent"""

    agent_type = AgentType.RISK_ASSESSMENT
    agent_name = "risk_assessment"
    description = "风险评估Agent，负责识别、分析灾害风险并生成风险评估报告"

    def _load_prompt(self):
        try:
            self.prompt_text = load_risk_assessment_prompts()
        except Exception as e:
            logger.warning(f"[RiskAssessmentAgent] 加载提示词失败: {str(e)}")
            self.prompt_text = "你是风险评估Agent，负责识别、分析灾害风险并生成风险评估报告。"

    def _init_chain(self):
        self.prompt_template = ChatPromptTemplate.from_messages([
            ("system", self.prompt_text),
            ("human", "{input}")
        ])

    @track_evidence
    def process(self, state: Dict[str, Any]) -> AgentResult:
        """
        处理风险评估逻辑 - 工作流阶段2（并行）
        依赖：灾情感知Agent的基础灾情数据
        """
        try:
            user_input = state.get("user_input", "")
            disaster_info = state.get("disaster_info", {})
            agent_results = state.get("agent_results", {})

            location = disaster_info.get("location", "未知地点")
            disaster_type = disaster_info.get("type", "未知灾害")
            severity = disaster_info.get("severity", "未知")
            from incidents.search_scope import locate_damage_areas,locate_targets
            scope=disaster_info.get("search_scope",{})
            areas=locate_damage_areas(scope,disaster_info,self._report_run["search_trace"]) if scope else []
            named={l["keyword"]:l for l in scope.get("leads",[]) if l["named"]}
            facilities=locate_targets(named,disaster_info,self._report_run["search_trace"],"具名设施定向核查")
            self._report_run["map_data"]={"damage_areas":areas,"facility_leads":facilities}
            targeted_knowledge=[]
            if scope.get("mode")=="building_fire" and scope["leads"]:
                for lead in scope["leads"]:
                    theme="建筑火灾 相邻"+lead["keyword"]+"受影响的现场核验、联络及重新评估条件"
                    evidence=self.call_tool("knowledge_search",query=theme,k=3)
                    if evidence.get("success"):
                        targeted_knowledge.append(str(evidence["data"]))
                    self._report_run["search_trace"].append(dict(purpose="相邻设施风险核验",target=lead["keyword"],
                        reason=lead["quote"],outcome="取得参考资料，具体暴露状态待现场复核" if evidence.get("success") else "资料未取得，请现场联络核验"))

            # 获取灾情感知结果（前置依赖）
            perception_result = agent_results.get("disaster_perception", {})
            perception_output = perception_result.get("output", "") if perception_result else ""
            perception_data = perception_result.get("data", {}) if perception_result else {}
            coordinates = perception_data.get("coordinates", "")

            # 1. 检索次生灾害风险知识
            knowledge_result = self.call_tool("knowledge_search", query=f"{disaster_type}次生灾害风险防范", k=3)
            knowledge_info = knowledge_result.get("data", "") if knowledge_result.get("success") else ""
            knowledge_info="\n".join([knowledge_info,*targeted_knowledge])

            # 2. 检索风险评估标准
            risk_standard_result = self.call_tool("knowledge_search", query=f"{disaster_type}风险评估标准", k=2)
            risk_standard = risk_standard_result.get("data", "") if risk_standard_result.get("success") else ""

            # 3. 查询天气（天气会影响风险）
            weather_info = perception_data.get("weather", "")
            if not weather_info:
                weather_result = self.call_tool("weather_query", location=location)
                weather_info = weather_result.get("data", "") if weather_result.get("success") else ""

            # 4. 搜索相关案例
            search_result = self.call_tool("web_search", query=f"{disaster_type}次生灾害 防范措施")
            search_info = search_result.get("data", "") if search_result.get("success") else ""

            # 5. 灾害演化模拟（使用专用工具）
            # 根据灾害类型设置强度参数
            intensity_map = {"重大": 9.0, "较大": 6.0, "一般": 3.0}
            intensity = intensity_map.get(severity, 5.0)
            
            # 映射灾害类型
            disaster_type_map = {
                "火灾": "fire", "爆炸": "fire",
                "洪水": "flood", "内涝": "flood",
                "危险化学品泄漏": "chemical", "危化品泄漏": "chemical", "泄漏": "chemical"
            }
            sim_disaster_type = disaster_type_map.get(disaster_type, "general")
            
            evolution_result = self.call_tool(
                "evolution_simulation", 
                disaster_type=sim_disaster_type, 
                location=coordinates or location, 
                intensity=intensity, 
                duration_hours=24
            )
            evolution_info = evolution_result.get("data", "") if evolution_result.get("success") else ""

            # 6. 电力设施查询（使用专用工具）
            power_result = self.call_tool("power_facility_query", location=coordinates or location, radius=5000)
            power_info = power_result.get("data", "") if power_result.get("success") else ""

            # 7. 搜索周边POI（用于风险评估）
            poi_result = self.call_tool("poi_search", keywords="危险品", location=coordinates or location, radius=3000)
            poi_info = poi_result.get("data", "") if poi_result.get("success") else ""

            task = f"""
请对以下灾害进行风险评估：

【灾情信息（来自灾情感知Agent）】
- 灾害类型：{disaster_type}
- 发生地点：{location}
- 严重程度：{severity}

【灾情感知报告摘要】
{perception_output[:1000] if perception_output else '暂无'}

【天气情况（影响风险评估）】
{weather_info}

【次生灾害风险知识】
{knowledge_info}

【风险评估标准】
{risk_standard}

【相关案例参考】
{search_info}

【灾害演化模拟】
{evolution_info}

【周边电力设施】
{power_info}

【周边危险品设施】
{poi_info}

请综合以上信息，生成完整的风险评估报告，包括：
1. 风险概述（主要风险类型列表）
2. 各类风险详细分析（发生概率、影响范围、危害程度、紧迫程度）
3. 次生灾害预警（具体列出可能的次生灾害及触发条件）
4. 演化趋势分析（根据模拟结果预测灾害发展趋势）
5. 防范建议（按优先级排列，需具体可执行）
6. 预警提示（按红/橙/黄等级分类）
7. 对后续行动层Agent的建议（路径规划、资源调度需注意的风险）

注意：此报告将供资源调度、疏散引导Agent使用，请提供具体的行动建议。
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
                    "risk_level": "已评估",
                    "secondary_risks": [],
                    "evolution_info": evolution_info,
                    "power_info": power_info,
                },
                next_agents=[]
            )

        except Exception as e:
            logger.error(f"[RiskAssessmentAgent] 处理失败: {str(e)}", exc_info=True)
            return self.format_error(f"处理失败: {str(e)}")
