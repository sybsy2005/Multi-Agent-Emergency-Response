"""
通信保障Agent (Communication Support Agent)
负责应急通信网络的建立与维护

工作流阶段2（情报层，并行执行）
前置依赖：灾情感知Agent的基础灾情数据
后续消费者：总指挥Agent（通信方案纳入最终指令）
"""
from typing import Any, Dict, List

from langchain_core.prompts import ChatPromptTemplate
from langchain_core.messages import HumanMessage, SystemMessage

from Agent.evidence_report import track_evidence
from Agent.base_agent import BaseAgent, AgentResult, AgentType
from utils.prompt_loader import load_communication_support_prompts
from utils.logger_handler import logger


class CommunicationSupportAgent(BaseAgent):
    """通信保障Agent"""

    agent_type = AgentType.COMMUNICATION_SUPPORT
    agent_name = "communication_support"
    description = "通信保障Agent，负责应急通信网络的建立与维护"

    def _load_prompt(self):
        try:
            self.prompt_text = load_communication_support_prompts()
        except Exception as e:
            logger.warning(f"[CommunicationSupportAgent] 加载提示词失败: {str(e)}")
            self.prompt_text = "你是通信保障Agent，负责应急通信网络的建立与维护。"

    def _init_chain(self):
        self.prompt_template = ChatPromptTemplate.from_messages([
            ("system", self.prompt_text),
            ("human", "{input}")
        ])

    @track_evidence
    def process(self, state: Dict[str, Any]) -> AgentResult:
        """
        处理通信保障逻辑 - 工作流阶段2（并行）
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

            # 1. 检索通信保障知识
            knowledge_result = self.call_tool("knowledge_search", query="应急通信 广播通知", k=3)
            knowledge_info = knowledge_result.get("data", "") if knowledge_result.get("success") else ""

            # 2. 检索通信中断应急预案
            comm_plan_result = self.call_tool("knowledge_search", query=f"{disaster_type}通信中断应急预案", k=2)
            comm_plan_info = comm_plan_result.get("data", "") if comm_plan_result.get("success") else ""

            # 3. 搜索相关案例
            search_result = self.call_tool("web_search", query=f"{disaster_type}通信中断 应急措施")
            search_info = search_result.get("data", "") if search_result.get("success") else ""

            # 4. 检索应急广播模板
            broadcast_result = self.call_tool("knowledge_search", query="应急广播模板 疏散", k=2)
            broadcast_info = broadcast_result.get("data", "") if broadcast_result.get("success") else ""

            # 5. 基站状态检测（使用专用工具）
            base_station_result = self.call_tool("base_station_status", location=coordinates or location, radius=10000)
            base_station_info = base_station_result.get("data", "") if base_station_result.get("success") else ""

            # 6. 路损分析（使用专用工具）
            road_loss_result = self.call_tool("road_loss_analysis", location=coordinates or location, radius=5000)
            road_loss_info = road_loss_result.get("data", "") if road_loss_result.get("success") else ""

            # 7. 距离测量（测量灾害中心到最近基站的距离）
            distance_info = ""
            if coordinates:
                # 模拟测量到最近通信设施的距离
                distance_result = self.call_tool("distance_measurement", origins=coordinates, destination=coordinates, distance_type="0")
                distance_info = distance_result.get("data", "") if distance_result.get("success") else ""

            # 8. 地图导航（通信车辆导航路线）
            navigation_info = ""
            if coordinates:
                # 模拟通信车辆的导航路线
                nav_result = self.call_tool("map_navigation", origin="通信中心", destination=coordinates, navigation_type="driving")
                navigation_info = nav_result.get("data", "") if nav_result.get("success") else ""

            task = f"""
请制定通信保障方案：

【灾情信息（来自灾情感知Agent）】
- 灾害类型：{disaster_type}
- 发生地点：{location}
- 现场描述：{user_input}

【灾情感知报告摘要】
{perception_output[:800] if perception_output else '暂无'}

【通信保障知识】
{knowledge_info}

【通信中断应急预案】
{comm_plan_info}

【相关案例参考】
{search_info}

【应急广播模板】
{broadcast_info}

【基站状态检测】
{base_station_info}

【路损分析】
{road_loss_info}

【距离测量参考】
{distance_info if distance_info else '暂无'}

【通信车辆导航参考】
{navigation_info if navigation_info else '暂无'}

请综合以上信息，制定完整的通信保障方案，包括：
1. 通信现状评估（基于灾情感知的现场环境分析通信影响）
2. 基站状态分析（根据基站检测结果制定恢复方案）
3. 通信保障措施（网络恢复方案、应急通信手段部署）
4. 通信频率分配（各救援单位的通信频道规划）
5. 应急预案（备用通信方案、断网断电场景应对）
6. 设备维护要求（通信设备配置清单）
7. 应急广播内容（灾情通报、疏散引导、安全提示的广播话术）
8. 信息发布策略（对外信息发布、媒体沟通方案）

注意：此报告将纳入总指挥最终救援指令中，请提供具体可执行的通信保障命令。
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
                    "base_station_info": base_station_info,
                    "road_loss_info": road_loss_info,
                },
                next_agents=[]
            )

        except Exception as e:
            logger.error(f"[CommunicationSupportAgent] 处理失败: {str(e)}", exc_info=True)
            return self.format_error(f"处理失败: {str(e)}")
