"""
人员定位Agent (Personnel Location Agent)
负责被困人员、疏散人员的定位与信息管理

工作流阶段2（情报层，并行执行）
前置依赖：灾情感知Agent的基础灾情数据
后续消费者：路径规划Agent、医疗救援Agent、疏散引导Agent、总指挥Agent
"""
from typing import Any, Dict, List

from langchain_core.prompts import ChatPromptTemplate
from langchain_core.messages import HumanMessage, SystemMessage

from Agent.evidence_report import track_evidence
from Agent.base_agent import BaseAgent, AgentResult, AgentType
from utils.prompt_loader import load_personnel_location_prompts
from utils.logger_handler import logger


class PersonnelLocationAgent(BaseAgent):
    """人员定位Agent"""

    agent_type = AgentType.PERSONNEL_LOCATION
    agent_name = "personnel_location"
    description = "人员定位Agent，负责被困人员、疏散人员的定位与信息管理"

    def _load_prompt(self):
        try:
            self.prompt_text = load_personnel_location_prompts()
        except Exception as e:
            logger.warning(f"[PersonnelLocationAgent] 加载提示词失败: {str(e)}")
            self.prompt_text = "你是人员定位Agent，负责被困人员、疏散人员的定位与信息管理。"

    def _init_chain(self):
        self.prompt_template = ChatPromptTemplate.from_messages([
            ("system", self.prompt_text),
            ("human", "{input}")
        ])

    @track_evidence
    def process(self, state: Dict[str, Any]) -> AgentResult:
        """
        处理人员定位逻辑 - 工作流阶段2（并行）
        依赖：灾情感知Agent的基础灾情数据
        """
        try:
            user_input = state.get("user_input", "")
            disaster_info = state.get("disaster_info", {})
            agent_results = state.get("agent_results", {})

            location = disaster_info.get("location", "未知地点")
            disaster_type = disaster_info.get("type", "未知灾害")

            # 获取灾情感知结果（前置依赖）
            perception_result = agent_results.get("disaster_perception", {})
            perception_output = perception_result.get("output", "") if perception_result else ""
            perception_data = perception_result.get("data", {}) if perception_result else {}
            coordinates = perception_data.get("coordinates", "")

            # 1. 获取灾害地点坐标（如果灾情感知未获取到）
            if not coordinates:
                geo_result = self.call_tool("geocoding", address=location)
                coordinates = geo_result.get("data", "") if geo_result.get("success") else ""

            # 2. 搜索附近医院（使用 facility_search 专用工具）
            facility_hospital_result = self.call_tool("facility_search", facility_type="hospital", location=coordinates or location, radius=5000)
            facility_hospital_info = facility_hospital_result.get("data", "") if facility_hospital_result.get("success") else ""
            
            # 同时使用 poi_search 作为补充
            hospital_result = self.call_tool("poi_search", keywords="医院", location=coordinates or location, radius=5000)
            hospital_info = hospital_result.get("data", "") if hospital_result.get("success") else ""

            # 3. 搜索附近避难所（使用 facility_search 专用工具）
            facility_shelter_result = self.call_tool("facility_search", facility_type="shelter", location=coordinates or location, radius=5000)
            facility_shelter_info = facility_shelter_result.get("data", "") if facility_shelter_result.get("success") else ""
            
            # 同时使用 poi_search 作为补充
            shelter_result = self.call_tool("poi_search", keywords="避难所", location=coordinates or location, radius=5000)
            shelter_info = shelter_result.get("data", "") if shelter_result.get("success") else ""

            # 4. 检索人员搜救知识
            knowledge_result = self.call_tool("knowledge_search", query="人员搜救 被困人员定位", k=3)
            knowledge_info = knowledge_result.get("data", "") if knowledge_result.get("success") else ""

            # 5. 检索人员被困位置规律
            trapped_result = self.call_tool("knowledge_search", query=f"{disaster_type}人员被困位置分布规律", k=2)
            trapped_info = trapped_result.get("data", "") if trapped_result.get("success") else ""

            # 6. 信号定位演示（如果需要定位特定失联人员）
            signal_location_info = ""
            if "失联" in user_input or "被困" in user_input:
                # 模拟信号定位（实际应用中需要真实手机号）
                signal_result = self.call_tool("signal_location", phone_number="13800138000", last_known_location=location)
                signal_location_info = signal_result.get("data", "") if signal_result.get("success") else ""

            task = f"""
请基于以下信息，制定人员定位与搜救方案：

【灾情信息（来自灾情感知Agent）】
- 灾害类型：{disaster_type}
- 发生地点：{location}
- 坐标信息：{coordinates}
- 现场描述：{user_input}

【灾情感知报告摘要】
{perception_output[:800] if perception_output else '暂无'}

【周边医疗资源（专用工具查询）】
{facility_hospital_info}

【周边医疗资源（POI查询）】
{hospital_info}

【周边避难场所（专用工具查询）】
{facility_shelter_info}

【周边避难场所（POI查询）】
{shelter_info}

【人员搜救知识】
{knowledge_info}

【人员被困位置规律】
{trapped_info}

【信号定位参考】
{signal_location_info if signal_location_info else '暂无特定失联人员信息'}

请综合以上信息，生成人员定位分析报告，包括：
1. 被困人员分布预测（按区域划分、估计人数）
2. 周边应急资源情况（医疗点、避难所分布）
3. 搜救优先级排序（第一/第二/第三优先级及理由）
4. 定位技术方案建议（可用的定位手段）
5. 特殊注意事项（高危人群、危险区域）

注意：此报告将供路径规划、医疗救援、疏散引导Agent使用。
"""

            workday_reference = None
            if disaster_type == "地震" and not any(
                    e["code"] in ("workday","workday_shift") for e in disaster_info.get("situation",{}).get("estimates",[])):
                from Agent.quake_evidence import lookup_workday_reference
                workday_reference = lookup_workday_reference(self, disaster_info)
                if workday_reference:
                    task += "\n本园区历史台账（只用于可比工作日在场情景）：" + workday_reference["quote"]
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
                    "personnel_status": "已分析",
                    "workday_reference": workday_reference,
                    "coordinates": coordinates,
                    "hospitals": hospital_info,
                    "shelters": shelter_info,
                    "facility_hospitals": facility_hospital_info,
                    "facility_shelters": facility_shelter_info,
                },
                next_agents=[]
            )

        except Exception as e:
            logger.error(f"[PersonnelLocationAgent] 处理失败: {str(e)}", exc_info=True)
            return self.format_error(f"处理失败: {str(e)}")
