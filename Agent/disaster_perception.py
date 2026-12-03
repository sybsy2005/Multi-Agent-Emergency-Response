"""
灾情感知Agent (Disaster Perception Agent)
负责实时监测、分析和反馈灾害现场核心信息

工作流阶段1：采集基础灾情数据
前置依赖：无（首个执行的Agent）
后续消费者：人员定位Agent、风险评估Agent、通信保障Agent
"""
from typing import Any, Dict, List

from langchain_core.prompts import ChatPromptTemplate
from langchain_core.messages import HumanMessage, SystemMessage

from Agent.evidence_report import track_evidence
from Agent.base_agent import BaseAgent, AgentResult, AgentType
from model.factory import get_model_for_agent
from utils.prompt_loader import load_disaster_perception_prompts
from utils.logger_handler import logger
from tools.amap_tool import AmapTool as _AmapTool
from tools.observations import coordinate, nearby_facilities


# 危险区域搜索关键词配置
HAZARD_KEYWORDS = {
    "化工厂": ["化工厂", "化工企业", "危化品", "化纤厂", "化肥厂"],
    "油气设施": ["加油站", "加气站", "油库", "燃气站", "液化气站"],
    "工业设施": ["电厂", "钢厂", "冶炼厂", "电镀厂", "印染厂", "造纸厂"],
    "仓储设施": ["危险品仓库", "化学品仓库", "储罐区"],
    "老旧建筑": ["老旧小区", "危房", "棚户区", "城中村", "老旧厂房"],
    "人员密集场所": ["学校", "医院", "养老院", "商场", "市场", "体育馆"],
    "交通枢纽": ["火车站", "汽车站", "地铁站", "机场", "港口"],
    "其他危险源": ["矿山", "尾矿库", "垃圾处理厂", "污水处理厂"],
}


class DisasterPerceptionAgent(BaseAgent):
    """灾情感知 Agent，使用当前提供方配置的模型。"""

    agent_type = AgentType.DISASTER_PERCEPTION
    agent_name = "disaster_perception"
    description = "灾情感知Agent，负责实时监测、分析和反馈灾害现场核心信息"

    def __init__(self, tools=None, prompt=None):
        """
        初始化灾情感知Agent
        使用配置中的本地模型或云端角色模型
        """
        # 获取为该Agent配置的专用模型
        custom_model = get_model_for_agent("disaster_perception")
        super().__init__(model=custom_model, tools=tools, prompt=prompt)
        logger.info("[DisasterPerceptionAgent] 初始化完成，使用配置的灾情感知模型")

    def _load_prompt(self):
        try:
            self.prompt_text = load_disaster_perception_prompts()
        except Exception as e:
            logger.warning(f"[DisasterPerceptionAgent] 加载提示词失败: {str(e)}")
            self.prompt_text = "你是灾情感知Agent，负责实时监测、分析和反馈灾害现场核心信息。"

    def _init_chain(self):
        self.prompt_template = ChatPromptTemplate.from_messages([
            ("system", self.prompt_text),
            ("human", "{input}")
        ])
        # 初始化高德地图工具（用于获取原始数据）
        self._amap_tool = _AmapTool()

    def _search_hazardous_areas(self, location: str, coordinates: str, disaster_type: str, radius: int = 5000, groups=None) -> Dict[str, Any]:
        """
        搜索灾害周边的危险区域
        
        Args:
            location: 灾害地点名称
            coordinates: 灾害地点坐标
            disaster_type: 灾害类型
            radius: 搜索半径（米），默认5000米（5公里）
            
        Returns:
            危险区域搜索结果（仅包含指定半径内的设施）
        """
        hazard_results = {}
        search_radius = radius  # 使用传入的半径，确保一致性
        
        # 根据灾害类型调整搜索优先级（不再调整半径，统一使用传入的radius）
        if "火灾" in disaster_type or "爆炸" in disaster_type:
            priority_hazards = ["化工厂", "油气设施", "仓储设施", "工业设施"]
        elif "地震" in disaster_type:
            priority_hazards = ["化工厂", "油气设施"]
            if not coordinate(coordinates):
                return {}
        elif "洪水" in disaster_type or "内涝" in disaster_type:
            priority_hazards = ["化工厂", "仓储设施", "油气设施", "老旧建筑"]
        else:
            priority_hazards = ["化工厂", "油气设施", "老旧建筑", "人员密集场所"]
        
        # 获取搜索中心坐标
        center = coordinates if coordinates else location
        
        # 如果中心点不是坐标格式，先转换为坐标
        if center and "," not in center:
            try:
                geo_result = self._amap_tool.run(action="geo", address=center)
                if geo_result.get("success") and geo_result.get("data", {}).get("location"):
                    center = geo_result["data"]["location"]
                    logger.info(f"[DisasterPerception] 地址转换为坐标: {location} -> {center}")
            except Exception as e:
                logger.warning(f"[DisasterPerception] 地址转换失败: {str(e)}")
        
        # 搜索各类危险区域
        for hazard_type in (groups if groups is not None else priority_hazards):
            keywords_list = (groups or HAZARD_KEYWORDS).get(hazard_type, [])
            found_pois = []
            
            for keyword in keywords_list[:2]:  # 每类只搜索前2个关键词
                try:
                    # 直接使用高德地图API获取原始数据
                    poi_result = self.call_tool("poi_search", keywords=keyword, location=center,
                                                radius=search_radius, raw=True)
                    
                    if poi_result.get("success"):
                        pois = poi_result.get("data", {}).get("pois", [])
                        found_pois.extend(pois)
                        if len(nearby_facilities(hazard_type, found_pois, search_radius)) >= 5:  # 每类最多5个结果
                            break
                except Exception as e:
                    logger.warning(f"[DisasterPerception] POI搜索失败({keyword}): {str(e)}")
                    continue
            
            verified = nearby_facilities(hazard_type, found_pois, search_radius)
            if verified:
                hazard_results[hazard_type] = verified

        return hazard_results

    @track_evidence
    def process(self, state: Dict[str, Any]) -> AgentResult:
        """
        处理灾情感知逻辑 - 工作流阶段1
        采集基础灾情数据，供后续三个情报层Agent使用
        """
        try:
            user_input = state.get("user_input", "")
            disaster_info = state.get("disaster_info", {})

            location = disaster_info.get("location", "未知地点")
            disaster_type = disaster_info.get("type", "未知灾害")
            
            # 获取震源相关信息（如果有）
            epicenter_address = disaster_info.get("epicenter_address")
            epicenter_coordinates = disaster_info.get("epicenter_coordinates")
            admin_district = disaster_info.get("admin_district")
            admin_province = disaster_info.get("admin_province")
            admin_city = disaster_info.get("admin_city")
            admin_adcode = disaster_info.get("admin_adcode")
            
            # 确定搜索中心点：优先使用震源坐标
            site = disaster_info.get("report_site", {})
            coordinates = epicenter_coordinates or site.get("coordinates", "")
            search_center = coordinates or location

            # 1. 查询天气（使用行政区域或震源位置）
            weather_location = admin_district or location
            weather_result = self.call_tool("weather_query", location=weather_location)
            weather_info = weather_result.get("data", "") if weather_result.get("success") else f"天气查询失败: {weather_result.get('error', '未知错误')}"

            # 2. 检索应急知识
            knowledge_result = self.call_tool("knowledge_search", query=f"{disaster_type}应急处置流程", k=3)
            knowledge_info = knowledge_result.get("data", "") if knowledge_result.get("success") else f"知识检索失败: {knowledge_result.get('error', '未知错误')}"

            # 3. 获取当前时间（提前获取，用于搜索和报告）
            time_result = self.call_tool("time_query", timezone="Asia/Shanghai")
            current_time = time_result.get("data", "") if time_result.get("success") else ""

            # 4. 搜索最新动态（包含当前日期以提高搜索相关性）
            current_date_str = ""
            if current_time:
                try:
                    # current_time 格式如 "2026-04-04 15:30:00 (Asia/Shanghai)"
                    current_date_str = current_time.split(" ")[0] if current_time else ""
                except:
                    pass
            date_suffix = f" {current_date_str}" if current_date_str else ""
            search_result = self.call_tool("web_search", query=f"{location} {disaster_type} 最新消息{date_suffix}")
            search_info = search_result.get("data", "") if search_result.get("success") else f"搜索失败: {search_result.get('error', '未知错误')}"

            # 5. 如果没有震源坐标，获取灾害地点坐标
            if not coordinates and not site:
                geo_result = self.call_tool("geocoding", address=location)
                if geo_result.get("success"):
                    coordinates = geo_result["data"]

            # 如果有震源坐标，优先使用震源坐标进行周边搜索
            if epicenter_coordinates:
                search_center = epicenter_coordinates

            # 6. 搜索周边危险区域（使用专用工具，统一5公里半径）
            danger_zone_info = ""
            if disaster_type != "地震":
                danger_zone_result = self.call_tool("danger_zone_search", location=search_center, radius=5000, danger_type="all")
                danger_zone_info = danger_zone_result.get("data", "") if danger_zone_result.get("success") else ""
            
            # 7. 舆情分析（使用专用工具）
            opinion_result = self.call_tool("public_opinion_analysis", keywords=f"{location} {disaster_type}", time_range="24h")
            opinion_info = opinion_result.get("data", "") if opinion_result.get("success") else ""
            
            # 8. 如果有震源地址，调用震源定位工具获取详细信息（用于报告）
            epicenter_info = ""
            if epicenter_address:
                epicenter_result = self.call_tool("epicenter_location", address=epicenter_address)
                epicenter_info = epicenter_result.get("data", "") if epicenter_result.get("success") else ""
            
            # 9. 同时使用内部方法获取更详细的危险区域信息（统一5公里半径）
            scope=disaster_info.get("search_scope",{})
            hazard_areas={}
            if scope:
                groups={}
                for lead in scope["leads"]:
                    if lead["category"]!="待辨明设施" and not lead["named"]:
                        groups.setdefault(lead["category"],[]).append(lead["keyword"])
                if scope["quake_catalog"]:
                    for group in ("化工厂","油气设施"):
                        groups.setdefault(group,HAZARD_KEYWORDS[group][:2])
                trace=self._report_run["search_trace"]
                if not groups or not coordinate(coordinates):
                    why=("具名设施交风险席定向定位" if any(l["named"] for l in scope["leads"]) else
                         "现场设施类型及名称待核" if scope["leads"] else "本轮没有需在周边普查的暴露线索")
                    trace.append(dict(purpose="周边危险设施",reason=why if not groups else "事发点坐标待核",
                                      outcome="不发起周边设施检索"))
                for category,words in groups.items() if coordinate(coordinates) else ():
                    for radius in scope["hazard_rings"]:
                        start=len(self._report_run["calls"])
                        hits=self._search_hazardous_areas(location,coordinates,disaster_type,radius,{category:words}).get(category,[])
                        api_ok=any(obs.get("success") for tool,_,obs in self._report_run["calls"][start:] if tool=="poi_search")
                        trace.append(dict(purpose=category,keywords=words,centers=[coordinates],radius_m=radius,
                                          reason="；".join(l["quote"] for l in scope["leads"] if l["category"]==category) or "震后关键设施排查目录",
                                          outcome="取得目录候选，现场状态待核" if hits else "目录接口未取得有效回执，停止扩查" if not api_ok else
                                          "未匹配，扩大目录范围" if radius!=scope["hazard_rings"][-1] else "未匹配；向现场索取准确名称及位置"))
                        if hits:
                            hazard_areas[category]=hits
                            break
                        if not api_ok:break
            elif coordinates or not site:
                hazard_areas=self._search_hazardous_areas(location,search_center,disaster_type)
            self._report_run["map_data"] = {"hazard_areas":hazard_areas,"coordinates":coordinates}
            
            # 格式化危险区域信息
            hazard_info = self._format_hazard_areas(hazard_areas)
            
            # 构建震源信息部分
            epicenter_section = ""
            if epicenter_address:
                epicenter_section = f"""
【震源位置信息】
- 震源地址：{epicenter_address}
- 精确坐标：{epicenter_coordinates or '未知'}
- 所属省份：{admin_province or '未知'}
- 所属城市：{admin_city or '未知'}
- 所属区县：{admin_district or '未知'}
- 行政区划代码：{admin_adcode or '未知'}

{epicenter_info}
"""

            task = f"""
请基于以下信息，生成灾情感知报告：

【基本灾情】
- 灾害类型：{disaster_type}
- 发生地点：{location}
- 坐标信息：{coordinates}
- 用户描述：{user_input}
- 当前时间：{current_time}
{epicenter_section}
【现场天气情况】
{weather_info}

【周边危险区域排查】（重点关注）
{hazard_info}

{danger_zone_info}

【应急处置知识】
{knowledge_info}

【网络最新动态】
{search_info}

【舆情分析】
{opinion_info}

请综合以上信息，生成完整的灾情感知报告，包括：
1. 灾害基本信息确认（类型、地点、规模、时间）
2. 现场环境分析（天气影响、地理环境、交通状况）
3. 只分析会改变当前行动的周边风险；常规地图目录留作参考
4. 应急处置要点（针对该灾害类型的关键处置措施）
5. 舆情与动态监测（最新消息、舆论趋势）
6. 综合研判与预警建议（初步判断和建议）

【重要提示】：
- 设施位置必须来自本轮实际搜索范围内的回执；缺少关联证据时不布置外围处置任务
- 没有满足类别、位置和距离条件的回执时，说明本轮缺少可列出的记录；搜索范围不能推定为受灾范围。
- 所有距离数据必须来自高德地图API返回的distance字段，不要自行估算
- 【关键】当前时间是：{current_time}。网络搜索结果中的新闻/事件必须与当前时间对比，只采用与当前时间接近（同一天或近几天内）的信息。如果搜索结果中的事件时间明显早于当前时间（例如数月前的旧闻），必须明确标注为"历史事件，与本次灾害无关"，不得将其作为本次灾害的灾情信息使用。用户报告的灾害是当前正在发生的事件，不能与网络上搜到的历史灾害混淆。
- 【关键】灾害基本信息确认时，必须以用户描述和当前时间作为首要依据，不能因为网上搜索到类似的历史灾害就错误地将其作为本次灾害的信息。如果搜索结果中没有与当前时间匹配的信息，应如实说明"未检索到与当前时间匹配的灾情报道"，并主要依据用户描述和知识库信息进行分析。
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
                    "disaster_type": disaster_type,
                    "location": location,
                    "coordinates": coordinates,
                    "epicenter_coordinates": epicenter_coordinates,
                    "epicenter_source": disaster_info.get("epicenter_source"),
                    "weather": weather_info,
                    "weather_receipt": weather_info if weather_result.get("source")=="api" and weather_result.get("success") else "",
                    "knowledge": knowledge_info,
                    "current_time": current_time,
                    "hazard_areas": hazard_areas,
                    "opinion_info": opinion_info,
                },
                next_agents=[]
            )

        except Exception as e:
            logger.error(f"[DisasterPerceptionAgent] 处理失败: {str(e)}", exc_info=True)
            return self.format_error(f"处理失败: {str(e)}")

    def _format_hazard_areas(self, hazard_areas: Dict[str, Any]) -> str:
        """格式化危险区域信息"""
        if not hazard_areas:
            return "本轮高德检索没有可列出的设施记录，现场设施与状态待核。"
        return "\n".join(
            f"{poi['name']}（高德分类：{poi['type']}，距查询中心 {poi['distance']:g} 米，POI目录距离）。状态待现场核查。"
            for pois in hazard_areas.values() for poi in pois
        )
