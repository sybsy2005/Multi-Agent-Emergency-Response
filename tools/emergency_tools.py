"""
应急救援专用工具集
包含舆情分析、视频分析、信号定位、演化模拟等专用工具
"""
import os
import json
import hashlib
import time
from datetime import datetime
from typing import Any, Dict, List, Optional, Type
from functools import lru_cache

from pydantic import BaseModel, Field
from langchain_core.tools import BaseTool

from tools.amap_tool import AmapTool as _AmapTool, amap_json
from utils.config_handler import rag_conf
from utils.model_profiles import service_secret
from utils.logger_handler import logger
from utils.cache import get_cache, ToolCache  # 使用统一缓存


# ==================== 工具调用缓存 ====================
# 注：ToolCache 现在从 utils.cache 导入，保持向后兼容

def cached_tool_call(tool_name: str, func, **kwargs):
    """带缓存的工具调用装饰器"""
    # 检查缓存
    cached_result = ToolCache.get(tool_name, **kwargs)
    if cached_result is not None:
        return cached_result
    
    # 执行调用
    result = func(**kwargs)
    
    # 缓存结果
    ToolCache.set(tool_name, result, **kwargs)
    
    return result


# ==================== 输入模型定义 ====================

class PublicOpinionInput(BaseModel):
    """舆情分析输入"""
    keywords: str = Field(description="搜索关键词，如灾害类型、地点名称")
    time_range: str = Field(default="24h", description="时间范围：1h/24h/7d")


class VideoAnalysisInput(BaseModel):
    """视频分析输入"""
    video_path: str = Field(description="视频文件路径或URL")
    analysis_type: str = Field(default="disaster", description="分析类型：disaster/safety/crowd")


class DangerZoneInput(BaseModel):
    """危险区域搜索输入"""
    location: str = Field(description="中心位置，坐标或地址")
    radius: int = Field(default=5000, description="搜索半径，单位米")
    danger_type: str = Field(default="all", description="危险类型：chemical/fire/flood/structure/all")


class SignalLocationInput(BaseModel):
    """信号定位输入"""
    phone_number: str = Field(description="手机号码（脱敏处理）")
    last_known_location: str = Field(default="", description="最后已知位置")


class EvolutionSimulationInput(BaseModel):
    """演化模拟输入"""
    disaster_type: str = Field(description="灾害类型：fire/flood/earthquake/chemical/typhoon")
    location: str = Field(description="灾害位置")
    intensity: float = Field(default=1.0, description="灾害强度等级（1-10）")
    duration_hours: int = Field(default=24, description="模拟时长（小时）")


class PowerFacilityInput(BaseModel):
    """电力设施查询输入"""
    location: str = Field(description="查询位置，坐标或地址")
    radius: int = Field(default=5000, description="搜索半径，单位米")


class BaseStationInput(BaseModel):
    """基站状态检测输入"""
    location: str = Field(description="查询位置，坐标或地址")
    radius: int = Field(default=10000, description="搜索半径，单位米")


class DistanceMeasurementInput(BaseModel):
    """距离测量输入"""
    origins: str = Field(description="起点坐标，多个用|分隔，格式：经度,纬度")
    destination: str = Field(description="终点坐标，格式：经度,纬度")
    distance_type: str = Field(default="0", description="距离类型：0-直线/1-驾车/3-步行")


class RoadLossAnalysisInput(BaseModel):
    """实时路损分析输入"""
    location: str = Field(description="分析区域中心位置")
    radius: int = Field(default=5000, description="分析半径，单位米")


class NavigationInput(BaseModel):
    """地图导航输入"""
    origin: str = Field(description="起点地址或坐标")
    destination: str = Field(description="终点地址或坐标")
    navigation_type: str = Field(default="driving", description="导航类型：driving/walking/transit")


class MaterialInventoryInput(BaseModel):
    """物资库存查询输入"""
    material_type: str = Field(default="all", description="物资类型：medical/rescue/food/water/all")
    location: str = Field(default="", description="仓库位置筛选")


class VehicleDispatchInput(BaseModel):
    """车辆调度输入"""
    vehicle_type: str = Field(default="ambulance", description="车辆类型：ambulance/fire_truck/police/rescue")
    location: str = Field(description="调度目标位置")
    count: int = Field(default=1, description="调度数量")


class MedicalResourceInput(BaseModel):
    """医疗资源查询输入"""
    location: str = Field(description="查询位置")
    resource_type: str = Field(default="hospital", description="资源类型：hospital/ambulance/blood/medicine")


class VitalSignsInput(BaseModel):
    """生命体征检测输入"""
    patient_id: str = Field(description="患者标识")
    vital_type: str = Field(default="all", description="检测类型：heart_rate/blood_pressure/temperature/all")


class NotificationInput(BaseModel):
    """通知发布输入"""
    content: str = Field(description="通知内容")
    target_area: str = Field(description="目标区域")
    notification_type: str = Field(default="emergency", description="通知类型：emergency/warning/info")
    channels: str = Field(default="sms,broadcast,app", description="发布渠道：sms/broadcast/app/social_media")


class RumorRefutationInput(BaseModel):
    """辟谣输入"""
    rumor_content: str = Field(description="谣言内容")
    evidence: str = Field(default="", description="辟谣证据或说明")


class FacilitySearchInput(BaseModel):
    """设施搜索输入（医院、避难所等）"""
    facility_type: str = Field(description="设施类型：hospital/shelter/fire_station/police_station")
    location: str = Field(description="中心位置，坐标或地址")
    radius: int = Field(default=5000, description="搜索半径，单位米")


class EpicenterLocationInput(BaseModel):
    """震源定位输入"""
    address: str = Field(description="震源详细地址，如：江西理工大学南昌校区、某某小区等")


# ==================== 工具实现 ====================

class PublicOpinionAnalysisTool(BaseTool):
    """舆情分析工具"""
    name: str = "public_opinion_analysis"
    description: str = """
    舆情分析工具。分析网络上关于特定事件的舆论动态。
    
    适用场景：
    - 监测灾害相关舆情
    - 分析公众关注焦点
    - 识别谣言传播
    
    输入：关键词、时间范围
    输出：舆情摘要、情感倾向、热点话题
    """
    args_schema: Type[BaseModel] = PublicOpinionInput
    
    def _run(self, keywords: str, time_range: str = "24h") -> str:
        """执行舆情分析"""
        # 检查缓存
        cached = ToolCache.get(self.name, keywords=keywords, time_range=time_range)
        if cached:
            return cached["output"]
        
        try:
            logger.info(f"[PublicOpinion] 分析舆情: {keywords}")
            
            # 模拟舆情分析（实际应用中可对接舆情API）
            output = f"【模拟数据｜舆情分析报告】\n"
            output += f"关键词：{keywords}\n"
            output += f"时间范围：{time_range}\n\n"
            
            # 模拟数据
            output += f"📊 数据概览\n"
            output += f"  相关信息量：1,234条\n"
            output += f"  传播速度：中等\n"
            output += f"  情感倾向：中性偏正面 (正面62%, 中性28%, 负面10%)\n\n"
            
            output += f"🔥 热点话题\n"
            output += f"  1. 灾害救援进展 (热度: ★★★★★)\n"
            output += f"  2. 人员伤亡情况 (热度: ★★★★☆)\n"
            output += f"  3. 政府应急响应 (热度: ★★★☆☆)\n\n"
            
            output += f"⚠️ 风险提示\n"
            output += f"  - 未发现大规模谣言传播\n"
            output += f"  - 公众情绪整体稳定\n"
            output += f"  - 建议持续关注舆论动态\n"
            
            # 缓存结果
            ToolCache.set(self.name, {"output": output}, keywords=keywords, time_range=time_range)
            
            return output
            
        except Exception as e:
            logger.error(f"[PublicOpinion] 分析失败: {str(e)}")
            return f"舆情分析失败：{str(e)}"


class VideoAnalysisTool(BaseTool):
    """视频分析工具"""
    name: str = "video_analysis"
    description: str = """
    视频分析工具。使用AI分析视频内容，识别灾害场景。
    
    适用场景：
    - 分析现场视频画面
    - 识别灾害类型和程度
    - 检测人群密度和流动
    
    输入：视频路径或URL、分析类型
    输出：视频内容分析报告
    """
    args_schema: Type[BaseModel] = VideoAnalysisInput
    
    def _run(self, video_path: str, analysis_type: str = "disaster") -> str:
        """执行视频分析"""
        if rag_conf.get("chat_provider") == "ollama" and os.path.isfile(video_path):
            return "本地模式尚未接入视频抽帧分析，此视频未分析。"
        try:
            logger.info(f"[VideoAnalysis] 分析视频: {video_path}")
            
            # 检查是否为本地文件
            if os.path.exists(video_path):
                # 本地视频文件
                import base64
                with open(video_path, "rb") as f:
                    video_base64 = base64.b64encode(f.read()).decode("utf-8")
                
                # 使用 qwen-vl-max 模型分析
                try:
                    from dashscope import MultiModalConversation
                    import dashscope
                    
                    api_key = service_secret("DASHSCOPE_API_KEY")
                    if api_key:
                        dashscope.api_key = api_key
                        
                        video_url = f"data:video/mp4;base64,{video_base64}"
                        
                        # 根据分析类型设置提示词
                        if analysis_type == "disaster":
                            prompt = "请详细分析这个视频中的灾害场景，包括灾害类型、严重程度、影响范围、人员伤亡风险等。"
                        elif analysis_type == "safety":
                            prompt = "请分析视频中的安全隐患，包括危险源、潜在风险点、需要关注的区域等。"
                        elif analysis_type == "crowd":
                            prompt = "请分析视频中的人群情况，包括人群密度、流动方向、潜在的安全风险等。"
                        else:
                            prompt = "请详细分析这个视频的内容，包括场景描述、关键事件、重要细节等。"
                        
                        messages = [
                            {
                                "role": "user",
                                "content": [
                                    {"video": video_url},
                                    {"text": prompt}
                                ]
                            }
                        ]
                        
                        response = MultiModalConversation.call(
                            model='qwen-vl-max',
                            messages=messages
                        )
                        
                        result_text = response.output.choices[0].message.content[0]['text']
                        
                        output = f"【视频分析报告】\n"
                        output += f"视频路径：{video_path}\n"
                        output += f"分析类型：{analysis_type}\n\n"
                        output += f"📋 分析结果\n"
                        output += result_text
                        
                        return output
                        
                except Exception as api_error:
                    logger.warning(f"[VideoAnalysis] API调用失败: {str(api_error)}，使用模拟数据")
            
            # 模拟分析结果
            output = f"【模拟数据｜视频分析报告】\n"
            output += f"视频路径：{video_path}\n"
            output += f"分析类型：{analysis_type}\n\n"
            
            if analysis_type == "disaster":
                output += f"📋 灾害场景分析\n"
                output += f"  灾害类型：火灾（疑似）\n"
                output += f"  严重程度：中等\n"
                output += f"  影响范围：约500平方米\n"
                output += f"  人员风险：存在被困人员风险\n"
                output += f"  建议措施：立即疏散周边人员，调动消防力量\n"
            elif analysis_type == "safety":
                output += f"📋 安全隐患分析\n"
                output += f"  发现风险点：3处\n"
                output += f"  风险等级：中高\n"
                output += f"  建议处理：立即整改\n"
            else:
                output += f"📋 内容分析\n"
                output += f"  场景描述：室外场景\n"
                output += f"  关键元素：建筑、车辆、人员\n"
                output += f"  备注：需要进一步人工确认\n"
            
            return output
            
        except Exception as e:
            logger.error(f"[VideoAnalysis] 分析失败: {str(e)}")
            return f"视频分析失败：{str(e)}"


class DangerZoneSearchTool(BaseTool):
    """周边危险区域搜索工具"""
    name: str = "danger_zone_search"
    description: str = """
    周边危险区域搜索工具。搜索指定位置周围的潜在危险区域。
    
    适用场景：
    - 查找化学品存储点
    - 识别地质灾害隐患点
    - 定位危险建筑和设施
    
    输入：中心位置、搜索半径、危险类型
    输出：危险区域列表及详细信息
    """
    args_schema: Type[BaseModel] = DangerZoneInput
    
    def __init__(self):
        super().__init__()
        self._amap = _AmapTool()
    
    def _run(self, location: str, radius: int = 5000, danger_type: str = "all") -> str:
        """执行危险区域搜索"""
        # 检查缓存
        cached = ToolCache.get(self.name, location=location, radius=radius, danger_type=danger_type)
        if cached:
            return cached["output"]
        
        try:
            logger.info(f"[DangerZone] 搜索危险区域: {location}, 半径={radius}m")
            
            # 转换地址为坐标
            original_location = location  # 保存原始地址用于显示
            if "," not in location:
                geo_result = self._amap.run(action="geo", address=location)
                if geo_result.get("success"):
                    location = geo_result["data"].get("location", location)
            
            # 危险设施关键词映射
            danger_keywords = {
                "chemical": ["化工厂", "加油站", "燃气站", "化学品仓库", "危险品运输"],
                "fire": ["加油站", "烟花爆竹", "易燃易爆"],
                "flood": ["水库", "河流", "低洼地带", "地下空间"],
                "structure": ["老旧建筑", "危房", "在建工程", "高空作业"]
            }
            
            all_keywords = []
            if danger_type == "all":
                for keywords in danger_keywords.values():
                    all_keywords.extend(keywords)
            else:
                all_keywords = danger_keywords.get(danger_type, [])
            
            danger_zones = []
            completed_searches = 0
            for keyword in all_keywords[:3]:  # 限制搜索次数
                result = self._amap.run(
                    action="poi",
                    keywords=keyword,
                    location=location,
                    radius=radius
                )
                if result.get("success"):
                    completed_searches += 1
                    pois = result["data"].get("pois", [])
                    for poi in pois[:2]:
                        distance_str = poi.get("distance", "")
                        # 【关键修复】严格筛选距离在搜索半径内的POI
                        if distance_str:
                            try:
                                distance = int(distance_str)
                                if distance > radius:
                                    logger.debug(f"[DangerZone] 过滤超出范围的设施: {poi.get('name')}, 距离{distance}米 > 半径{radius}米")
                                    continue  # 跳过超出半径的结果
                            except (ValueError, TypeError):
                                pass
                        
                        danger_zones.append({
                            "name": poi.get("name"),
                            "type": keyword,
                            "address": poi.get("address"),
                            "distance": distance_str,
                            "tel": poi.get("tel")
                        })
            
            if not completed_searches:
                return "危险区域搜索失败：未取得有效周边数据"
            # 【关键修复】按距离排序
            danger_zones.sort(key=lambda x: int(x.get("distance", "999999")) if x.get("distance") else 999999)
            
            output = f"【危险区域搜索结果】\n"
            output += f"中心位置：{original_location}\n"
            output += f"搜索半径：{radius}米（{radius/1000:.1f}公里）\n"
            output += f"危险类型：{danger_type}\n\n"
            
            if danger_zones:
                output += f"⚠️ 在{radius/1000:.1f}公里范围内发现 {len(danger_zones)} 个潜在危险区域\n\n"
                for i, zone in enumerate(danger_zones, 1):
                    distance_m = zone.get("distance", "未知")
                    distance_km = ""
                    if distance_m and distance_m != "未知":
                        try:
                            d = int(distance_m)
                            distance_km = f"（{d/1000:.2f}公里）"
                        except:
                            pass
                    
                    output += f"{i}. {zone['name']}\n"
                    output += f"   类型：{zone['type']}\n"
                    output += f"   地址：{zone['address']}\n"
                    output += f"   距离震中：{distance_m}米{distance_km}\n"
                    if zone['tel']:
                        output += f"   联系电话：{zone['tel']}\n"
                    output += "\n"
            else:
                output += f"✅ 在{radius/1000:.1f}公里范围内未发现明显的危险区域\n"
            
            # 缓存结果
            ToolCache.set(self.name, {"output": output}, location=original_location, radius=radius, danger_type=danger_type)
            
            return output
            
        except Exception as e:
            logger.error(f"[DangerZone] 搜索失败: {str(e)}")
            return f"危险区域搜索失败：{str(e)}"


class SignalLocationTool(BaseTool):
    """信号定位工具"""
    name: str = "signal_location"
    description: str = """
    信号定位工具。通过手机信号定位人员位置。
    
    适用场景：
    - 定位失联人员
    - 追踪救援人员位置
    - 确认受困人员位置
    
    输入：手机号码（脱敏）、最后已知位置
    输出：定位结果和位置信息
    """
    args_schema: Type[BaseModel] = SignalLocationInput
    
    def _run(self, phone_number: str, last_known_location: str = "") -> str:
        """执行信号定位"""
        try:
            logger.info(f"[SignalLocation] 定位请求: {phone_number[:3]}****{phone_number[-4:] if len(phone_number) > 7 else '****'}")
            
            # 模拟定位结果（实际应用中需要对接运营商API）
            output = f"【模拟数据｜信号定位结果】\n"
            output += f"手机号码：{phone_number[:3]}****{phone_number[-4:] if len(phone_number) > 7 else '****'}\n\n"
            
            # 模拟定位数据
            output += f"📍 定位信息\n"
            output += f"  定位方式：基站定位\n"
            output += f"  定位精度：约500米\n"
            output += f"  更新时间：{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n\n"
            
            output += f"📌 位置详情\n"
            output += f"  大致位置：江西省南昌市新建区\n"
            output += f"  坐标：115.88,28.69\n"
            output += f"  周边参考：距长堎街道约1公里\n\n"
            
            if last_known_location:
                output += f"ℹ️ 最后已知位置：{last_known_location}\n\n"
            
            output += f"⚠️ 注意事项\n"
            output += f"  - 基站定位存在误差\n"
            output += f"  - 如需精确定位请结合GPS\n"
            output += f"  - 紧急情况请联系当地公安部门\n"
            
            return output
            
        except Exception as e:
            logger.error(f"[SignalLocation] 定位失败: {str(e)}")
            return f"信号定位失败：{str(e)}"


class EvolutionSimulationTool(BaseTool):
    """灾害演化模拟工具"""
    name: str = "evolution_simulation"
    description: str = """
    灾害演化模拟工具。模拟灾害随时间的扩散和演变过程。
    
    适用场景：
    - 预测火灾蔓延方向
    - 模拟洪水淹没范围
    - 评估灾害扩展风险
    
    输入：灾害类型、位置、强度、模拟时长
    输出：演化预测报告
    """
    args_schema: Type[BaseModel] = EvolutionSimulationInput
    
    def _run(self, disaster_type: str, location: str, intensity: float = 1.0, duration_hours: int = 24) -> str:
        """执行演化模拟"""
        # 检查缓存
        cached = ToolCache.get(self.name, disaster_type=disaster_type, location=location, 
                               intensity=intensity, duration_hours=duration_hours)
        if cached:
            return cached["output"]
        
        try:
            logger.info(f"[EvolutionSimulation] 模拟: {disaster_type}, 位置={location}")
            
            output = f"【模拟数据｜灾害演化模拟报告】\n"
            output += f"灾害类型：{disaster_type}\n"
            output += f"起始位置：{location}\n"
            output += f"初始强度：{intensity}/10\n"
            output += f"模拟时长：{duration_hours}小时\n\n"
            
            # 根据灾害类型模拟不同的演化过程
            if disaster_type == "fire":
                output += f"🔥 火灾演化预测\n"
                output += f"  T+2h：火势向东南方向蔓延，影响面积约增加30%\n"
                output += f"  T+4h：预计到达邻近建筑群，需紧急疏散\n"
                output += f"  T+8h：如不控制，影响范围可能扩大至2公里\n"
                output += f"  建议：优先保护下风向区域，调集消防力量\n\n"
            elif disaster_type == "flood":
                output += f"🌊 洪水演化预测\n"
                output += f"  T+6h：水位上涨约0.5米，低洼地区开始积水\n"
                output += f"  T+12h：淹没范围扩大至周边2公里\n"
                output += f"  T+24h：预计达到峰值水位\n"
                output += f"  建议：提前转移低洼地区群众，储备救灾物资\n\n"
            elif disaster_type == "chemical":
                output += f"☢️ 化学品泄漏演化预测\n"
                output += f"  T+1h：影响半径约1公里（取决于风向）\n"
                output += f"  T+3h：扩散范围扩大至3公里\n"
                output += f"  T+6h：浓度逐渐降低但仍需警戒\n"
                output += f"  建议：逆风向疏散，封锁下风向区域\n\n"
            else:
                output += f"📊 一般演化预测\n"
                output += f"  预计影响范围随时间逐步扩大\n"
                output += f"  建议持续监测并做好应对准备\n\n"
            
            output += f"📈 风险评估\n"
            output += f"  整体风险等级：{'高' if intensity > 7 else '中' if intensity > 4 else '低'}\n"
            output += f"  人员伤亡风险：{'严重' if intensity > 7 else '中等' if intensity > 4 else '较低'}\n"
            output += f"  财产损失风险：{'严重' if intensity > 7 else '中等' if intensity > 4 else '较低'}\n"
            
            # 缓存结果
            ToolCache.set(self.name, {"output": output}, disaster_type=disaster_type, location=location,
                          intensity=intensity, duration_hours=duration_hours)
            
            return output
            
        except Exception as e:
            logger.error(f"[EvolutionSimulation] 模拟失败: {str(e)}")
            return f"演化模拟失败：{str(e)}"


class PowerFacilityQueryTool(BaseTool):
    """电力设施查询工具"""
    name: str = "power_facility_query"
    description: str = """
    电力设施查询工具。查询指定区域内的电力设施信息。
    
    适用场景：
    - 查找变电站和配电设施
    - 评估电力供应状况
    - 规划电力恢复方案
    
    输入：位置、搜索半径
    输出：电力设施列表及状态
    """
    args_schema: Type[BaseModel] = PowerFacilityInput
    
    def __init__(self):
        super().__init__()
        self._amap = _AmapTool()
    
    def _run(self, location: str, radius: int = 5000) -> str:
        """执行电力设施查询"""
        # 检查缓存
        cached = ToolCache.get(self.name, location=location, radius=radius)
        if cached:
            return cached["output"]
        
        try:
            logger.info(f"[PowerFacility] 查询: {location}, 半径={radius}m")
            
            # 转换地址为坐标
            if "," not in location:
                geo_result = self._amap.run(action="geo", address=location)
                if geo_result.get("success"):
                    location = geo_result["data"].get("location", location)
            
            # 搜索电力相关设施
            power_keywords = ["变电站", "供电所", "配电房", "电力公司"]
            
            output = f"【电力设施查询结果】\n"
            output += f"查询位置：{location}\n"
            output += f"搜索半径：{radius}米\n\n"
            
            facilities = []
            completed_searches = 0
            for keyword in power_keywords:
                result = self._amap.run(
                    action="poi",
                    keywords=keyword,
                    location=location,
                    radius=radius
                )
                if result.get("success"):
                    completed_searches += 1
                    pois = result["data"].get("pois", [])
                    for poi in pois[:2]:
                        facilities.append({
                            "name": poi.get("name"),
                            "type": keyword,
                            "address": poi.get("address"),
                            "distance": poi.get("distance"),
                            "tel": poi.get("tel"),
                            "location": poi.get("location")
                        })
            
            if not completed_searches:
                return "电力设施查询失败：未取得有效周边数据"
            if facilities:
                output += f"⚡ 发现 {len(facilities)} 个电力设施\n\n"
                for i, fac in enumerate(facilities, 1):
                    output += f"{i}. {fac['name']}\n"
                    output += f"   类型：{fac['type']}\n"
                    output += f"   地址：{fac['address']}\n"
                    output += f"   距离：{fac['distance']}米\n"
                    if fac['tel']:
                        output += f"   电话：{fac['tel']}\n"
                    # 模拟状态
                    status = "正常" if i % 3 != 0 else "检修中"
                    output += f"   【模拟状态】{status}\n"
                    output += "\n"
            else:
                output += "未发现附近的电力设施\n"
            
            # 缓存结果
            ToolCache.set(self.name, {"output": output}, location=location, radius=radius)
            
            return output
            
        except Exception as e:
            logger.error(f"[PowerFacility] 查询失败: {str(e)}")
            return f"电力设施查询失败：{str(e)}"


class BaseStationStatusTool(BaseTool):
    """基站状态检测工具"""
    name: str = "base_station_status"
    description: str = """
    基站状态检测工具。检测指定区域内通信基站的工作状态。
    
    适用场景：
    - 评估通信保障能力
    - 识别通信盲区
    - 规划临时通信方案
    
    输入：位置、搜索半径
    输出：基站状态报告
    """
    args_schema: Type[BaseModel] = BaseStationInput
    
    def _run(self, location: str, radius: int = 10000) -> str:
        """执行基站状态检测"""
        # 检查缓存
        cached = ToolCache.get(self.name, location=location, radius=radius)
        if cached:
            return cached["output"]
        
        try:
            logger.info(f"[BaseStation] 检测: {location}, 半径={radius}m")
            
            output = f"【模拟数据｜基站状态检测报告】\n"
            output += f"检测位置：{location}\n"
            output += f"检测半径：{radius}米\n\n"
            
            # 模拟基站数据
            output += f"📡 基站状态概览\n"
            output += f"  检测到的基站数量：5个\n"
            output += f"  正常运行：4个 (80%)\n"
            output += f"  故障/降级：1个 (20%)\n\n"
            
            output += f"📋 详细状态\n"
            output += f"  1. 中国移动-新建区1号站\n"
            output += f"     状态：✅ 正常 | 信号强度：强 | 覆盖范围：2公里\n\n"
            output += f"  2. 中国联通-长堎街道站\n"
            output += f"     状态：✅ 正常 | 信号强度：中 | 覆盖范围：1.5公里\n\n"
            output += f"  3. 中国电信-新建区中心站\n"
            output += f"     状态：⚠️ 降级 | 信号强度：弱 | 覆盖范围：0.8公里\n"
            output += f"     备注：部分设备故障，正在维修\n\n"
            
            output += f"📶 通信质量评估\n"
            output += f"  整体信号覆盖：良好\n"
            output += f"  语音通话质量：稳定\n"
            output += f"  数据网络状态：4G可用，5G部分区域覆盖\n\n"
            
            output += f"💡 建议\n"
            output += f"  - 降级基站区域需注意通信保障\n"
            output += f"  - 建议调配应急通信车待命\n"
            
            # 缓存结果
            ToolCache.set(self.name, {"output": output}, location=location, radius=radius)
            
            return output
            
        except Exception as e:
            logger.error(f"[BaseStation] 检测失败: {str(e)}")
            return f"基站状态检测失败：{str(e)}"


class DistanceMeasurementTool(BaseTool):
    """距离测量工具"""
    name: str = "distance_measurement"
    description: str = """
    距离测量工具。计算两点或多点之间的距离。
    
    适用场景：
    - 计算救援距离
    - 评估覆盖范围
    - 规划最优路线
    
    输入：起点坐标、终点坐标、距离类型
    输出：距离和预估时间
    """
    args_schema: Type[BaseModel] = DistanceMeasurementInput
    
    def __init__(self):
        super().__init__()
        self._amap = _AmapTool()
    
    def _run(self, origins: str, destination: str, distance_type: str = "0") -> str:
        """执行距离测量"""
        # 检查缓存
        cached = ToolCache.get(self.name, origins=origins, destination=destination, distance_type=distance_type)
        if cached:
            return cached["output"]
        
        try:
            logger.info(f"[Distance] 测量: {origins} -> {destination}, 类型={distance_type}")
            
            result = self._amap.run(
                action="distance",
                origins=origins,
                destination=destination,
                type=distance_type
            )
            
            if result.get("success"):
                data = result["data"]
                results = data.get("results", [])
                
                type_names = {"0": "直线距离", "1": "驾车距离", "3": "步行距离"}
                
                output = f"【距离测量结果】\n"
                output += f"起点：{origins}\n"
                output += f"终点：{destination}\n"
                output += f"测量类型：{type_names.get(distance_type, distance_type)}\n\n"
                
                for r in results:
                    distance = int(r.get("distance", 0))
                    duration = int(r.get("duration", 0))
                    
                    output += f"📏 测量结果\n"
                    output += f"  距离：{distance}米 ({distance/1000:.2f}公里)\n"
                    if duration > 0:
                        output += f"  预估时间：{duration}秒 ({duration//60}分钟)\n"
                    output += "\n"
                
                # 缓存结果
                ToolCache.set(self.name, {"output": output}, origins=origins, 
                              destination=destination, distance_type=distance_type)
                
                return output
            
            return f"距离测量失败：{result.get('error')}"
            
        except Exception as e:
            logger.error(f"[Distance] 测量失败: {str(e)}")
            return f"距离测量失败：{str(e)}"


class RoadLossAnalysisTool(BaseTool):
    """实时路损分析工具"""
    name: str = "road_loss_analysis"
    description: str = """
    实时路损分析工具。分析道路受损情况和通行能力。
    
    适用场景：
    - 评估道路通行状况
    - 识别阻断路段
    - 规划绕行路线
    
    输入：分析区域、分析半径
    输出：道路损坏报告和通行建议
    """
    args_schema: Type[BaseModel] = RoadLossAnalysisInput
    
    def _run(self, location: str, radius: int = 5000) -> str:
        """执行路损分析"""
        # 检查缓存
        cached = ToolCache.get(self.name, location=location, radius=radius)
        if cached:
            return cached["output"]
        
        try:
            logger.info(f"[RoadLoss] 分析: {location}, 半径={radius}m")
            
            output = f"【模拟数据｜实时路损分析报告】\n"
            output += f"分析区域：{location}\n"
            output += f"分析半径：{radius}米\n\n"
            
            # 模拟路损数据
            output += f"🛣️ 道路状况概览\n"
            output += f"  主要道路数量：8条\n"
            output += f"  正常通行：5条 (62.5%)\n"
            output += f"  部分受限：2条 (25%)\n"
            output += f"  完全阻断：1条 (12.5%)\n\n"
            
            output += f"⚠️ 问题路段详情\n"
            output += f"  1. 新建大道（文化路口至长堎路口）\n"
            output += f"     状态：⚠️ 部分受限\n"
            output += f"     问题：积水严重，仅能单向通行\n"
            output += f"     建议：大型车辆绕行\n\n"
            output += f"  2. 长堎路（中心广场段）\n"
            output += f"     状态：🚫 完全阻断\n"
            output += f"     问题：路面塌陷\n"
            output += f"     建议：全部车辆绕行长征路\n\n"
            
            output += f"🚗 通行建议\n"
            output += f"  - 救援车辆建议走长征路、建设路\n"
            output += f"  - 避免进入新建大道积水路段\n"
            output += f"  - 持续关注路况变化\n"
            
            # 缓存结果
            ToolCache.set(self.name, {"output": output}, location=location, radius=radius)
            
            return output
            
        except Exception as e:
            logger.error(f"[RoadLoss] 分析失败: {str(e)}")
            return f"路损分析失败：{str(e)}"


class MapNavigationTool(BaseTool):
    """地图导航工具"""
    name: str = "map_navigation"
    description: str = """
    地图导航工具。提供详细的导航路线规划。
    
    适用场景：
    - 规划救援路线
    - 引导人员疏散
    - 物资运输导航
    
    输入：起点、终点、导航类型
    输出：详细导航指令
    """
    args_schema: Type[BaseModel] = NavigationInput
    
    def __init__(self):
        super().__init__()
        self._amap = _AmapTool()
    
    def _run(self, origin: str, destination: str, navigation_type: str = "driving") -> str:
        """执行导航规划"""
        # 检查缓存
        cached = ToolCache.get(self.name, origin=origin, destination=destination, navigation_type=navigation_type)
        if cached:
            return cached["output"]
        
        try:
            logger.info(f"[Navigation] 规划: {origin} -> {destination}, 类型={navigation_type}")
            
            # 转换地址为坐标
            def get_location(addr):
                if "," in addr:
                    return addr
                result = self._amap.run(action="geo", address=addr)
                if result.get("success"):
                    return result["data"].get("location", addr)
                return addr
            
            origin_loc = get_location(origin)
            dest_loc = get_location(destination)
            
            # 调用路径规划
            result = self._amap.run(
                action="route",
                origin=origin_loc,
                destination=dest_loc
            )
            
            if result.get("success"):
                data = result["data"]
                if navigation_type != "driving":
                    return "导航规划失败：当前接口仅提供驾车路线"
                type_names = {"driving": "驾车"}
                
                output = f"【地图候选路线｜现场通行待核实】\n"
                output += f"起点：{origin}\n"
                output += f"终点：{destination}\n"
                output += f"导航类型：{type_names.get(navigation_type, navigation_type)}\n\n"
                
                output += f"📏 路线概览\n"
                output += f"  总距离：{data.get('distance')}米 ({int(data.get('distance', 0))/1000:.1f}公里)\n"
                output += f"  预计时间：{data.get('duration')}秒 ({int(data.get('duration', 0))/60:.0f}分钟)\n"
                if data.get('tolls'):
                    output += f"  过路费：{data.get('tolls')}元\n"
                output += "\n"
                
                output += f"🚏 导航步骤\n"
                steps = data.get("steps", [])
                for i, step in enumerate(steps[:10], 1):  # 最多显示10步
                    output += f"  {i}. {step.get('instruction')}\n"
                if len(steps) > 10:
                    output += f"  ... 还有 {len(steps)-10} 个步骤\n"
                
                # 缓存结果
                ToolCache.set(self.name, {"output": output}, origin=origin, 
                              destination=destination, navigation_type=navigation_type)
                
                return output
            
            return f"导航规划失败：{result.get('error')}"
            
        except Exception as e:
            logger.error(f"[Navigation] 规划失败: {str(e)}")
            return f"导航规划失败：{str(e)}"


class MaterialInventoryTool(BaseTool):
    """物资库存查询工具"""
    name: str = "material_inventory"
    description: str = """
    物资库存查询工具。查询应急救援物资库存情况。
    
    适用场景：
    - 查询医疗物资储备
    - 查询救援设备数量
    - 评估物资调配能力
    
    输入：物资类型、仓库位置
    输出：物资库存清单
    """
    args_schema: Type[BaseModel] = MaterialInventoryInput
    
    def _run(self, material_type: str = "all", location: str = "") -> str:
        """执行物资库存查询"""
        # 检查缓存
        cached = ToolCache.get(self.name, material_type=material_type, location=location)
        if cached:
            return cached["output"]
        
        try:
            logger.info(f"[Material] 查询库存: 类型={material_type}, 位置={location}")
            
            output = f"【模拟数据｜物资库存查询结果】\n"
            output += f"物资类型：{material_type}\n"
            if location:
                output += f"筛选位置：{location}\n"
            output += "\n"
            
            # 模拟库存数据
            if material_type in ["all", "medical"]:
                output += f"🏥 医疗物资\n"
                output += f"  急救包：500套（充足）\n"
                output += f"  担架：120副（充足）\n"
                output += f"  AED设备：30台（紧张）\n"
                output += f"  输液套装：1000套（充足）\n\n"
            
            if material_type in ["all", "rescue"]:
                output += f"🚒 救援设备\n"
                output += f"  消防器材：200套（充足）\n"
                output += f"  救生艇：15艘（紧张）\n"
                output += f"  生命探测仪：8台（紧张）\n"
                output += f"  无人机：12架（充足）\n\n"
            
            if material_type in ["all", "food"]:
                output += f"🍱 食品物资\n"
                output += f"  方便食品：5000份（充足）\n"
                output += f"  饮用水：10000瓶（充足）\n"
                output += f"  压缩饼干：3000包（充足）\n\n"
            
            output += f"📋 库存状态\n"
            output += f"  整体评估：良好\n"
            output += f"  紧缺物资：AED设备、救生艇、生命探测仪\n"
            output += f"  建议：优先补充紧缺物资\n"
            
            # 缓存结果
            ToolCache.set(self.name, {"output": output}, material_type=material_type, location=location)
            
            return output
            
        except Exception as e:
            logger.error(f"[Material] 查询失败: {str(e)}")
            return f"物资库存查询失败：{str(e)}"


class VehicleDispatchTool(BaseTool):
    """车辆调度工具"""
    name: str = "vehicle_dispatch"
    description: str = """
    车辆调度工具。调度应急救援车辆前往指定位置。
    
    适用场景：
    - 调度救护车
    - 调度消防车
    - 调度警车和救援车辆
    
    输入：车辆类型、目标位置、调度数量
    输出：调度结果和预计到达时间
    """
    args_schema: Type[BaseModel] = VehicleDispatchInput
    
    def __init__(self):
        super().__init__()
        self._amap = _AmapTool()
    
    def _run(self, vehicle_type: str, location: str, count: int = 1) -> str:
        """执行车辆调度"""
        try:
            logger.info(f"[VehicleDispatch] 调度: {vehicle_type} x{count} -> {location}")
            
            # 获取目标位置坐标
            if "," not in location:
                geo_result = self._amap.run(action="geo", address=location)
                if geo_result.get("success"):
                    location = geo_result["data"].get("location", location)
            
            type_names = {
                "ambulance": "救护车",
                "fire_truck": "消防车",
                "police": "警车",
                "rescue": "救援车辆"
            }
            
            output = f"【模拟数据｜车辆调度结果】\n"
            output += f"车辆类型：{type_names.get(vehicle_type, vehicle_type)}\n"
            output += f"调度数量：{count}辆\n"
            output += f"目标位置：{location}\n\n"
            
            # 模拟调度结果
            output += f"🚗 调度详情\n"
            for i in range(count):
                output += f"\n  车辆 {i+1}：\n"
                output += f"    车牌号：赣A{10000+i}\n"
                output += f"    所属单位：南昌市应急救援中心\n"
                output += f"    当前状态：已出发\n"
                output += f"    预计到达：约{10+i*2}分钟\n"
            
            output += f"\n✅ 调度状态\n"
            output += f"  调度状态：成功\n"
            output += f"  总调度车辆：{count}辆\n"
            output += f"  最快到达：约10分钟\n"
            
            return output
            
        except Exception as e:
            logger.error(f"[VehicleDispatch] 调度失败: {str(e)}")
            return f"车辆调度失败：{str(e)}"


class MedicalResourceQueryTool(BaseTool):
    """医疗资源查询工具"""
    name: str = "medical_resource_query"
    description: str = """
    医疗资源查询工具。查询指定区域内的医疗资源。
    
    适用场景：
    - 查找医院和急救中心
    - 查询救护车分布
    - 查询血站和药品供应
    
    输入：位置、资源类型
    输出：医疗资源清单
    """
    args_schema: Type[BaseModel] = MedicalResourceInput
    
    def __init__(self):
        super().__init__()
        self._amap = _AmapTool()
    
    def _run(self, location: str, resource_type: str = "hospital") -> str:
        """执行医疗资源查询"""
        # 检查缓存
        cached = ToolCache.get(self.name, location=location, resource_type=resource_type)
        if cached:
            return cached["output"]
        
        try:
            logger.info(f"[MedicalResource] 查询: {location}, 类型={resource_type}")
            
            # 转换地址为坐标
            if "," not in location:
                geo_result = self._amap.run(action="geo", address=location)
                if geo_result.get("success"):
                    location = geo_result["data"].get("location", location)
            
            output = f"【医疗资源查询结果】\n"
            output += f"查询位置：{location}\n"
            output += f"资源类型：{resource_type}\n\n"
            
            if resource_type == "hospital":
                # 搜索医院
                result = self._amap.run(
                    action="poi",
                    keywords="医院",
                    location=location,
                    radius=5000
                )
                
                if not result.get("success"):
                    return f"医疗资源查询失败：{result.get('error')}"
                if result.get("success"):
                    pois = result["data"].get("pois", [])
                    output += f"🏥 附近医院 (共{len(pois)}家)\n\n"
                    for i, poi in enumerate(pois[:5], 1):
                        output += f"{i}. {poi.get('name')}\n"
                        output += f"   地址：{poi.get('address')}\n"
                        output += f"   距离：{poi.get('distance')}米\n"
                        if poi.get('tel'):
                            output += f"   电话：{poi.get('tel')}\n"
                        output += "\n"
            
            elif resource_type == "ambulance":
                output = "【模拟数据｜救护车资源，非实测】\n"
                output += f"🚑 救护车资源\n"
                output += f"  可用救护车：8辆\n"
                output += f"  已派出：3辆\n"
                output += f"  待命：5辆\n"
                output += f"  平均响应时间：8分钟\n"
            
            elif resource_type == "blood":
                output = "【模拟数据｜血站信息，非实测】\n"
                output += f"🩸 血站信息\n"
                output += f"  最近血站：南昌市中心血站\n"
                output += f"  距离：约3公里\n"
                output += f"  库存状态：A型充足，O型紧张\n"
                output += f"  联系电话：0791-88888888\n"
            
            else:
                output = "【模拟数据｜综合医疗资源，非实测】\n"
                output += f"📋 综合医疗资源\n"
                output += f"  三甲医院：2家\n"
                output += f"  二甲医院：5家\n"
                output += f"  急救中心：1家\n"
                output += f"  社区卫生中心：12家\n"
            
            # 缓存结果
            ToolCache.set(self.name, {"output": output}, location=location, resource_type=resource_type)
            
            return output
            
        except Exception as e:
            logger.error(f"[MedicalResource] 查询失败: {str(e)}")
            return f"医疗资源查询失败：{str(e)}"


class VitalSignsMonitorTool(BaseTool):
    """生命体征监测工具"""
    name: str = "vital_signs_monitor"
    description: str = """
    生命体征监测工具。监测患者生命体征数据。
    
    适用场景：
    - 监测伤员生命体征
    - 评估伤情严重程度
    - 远程医疗监护
    
    输入：患者ID、检测类型
    输出：生命体征数据报告
    """
    args_schema: Type[BaseModel] = VitalSignsInput
    
    def _run(self, patient_id: str, vital_type: str = "all") -> str:
        """执行生命体征监测"""
        try:
            logger.info(f"[VitalSigns] 监测: 患者={patient_id}, 类型={vital_type}")
            
            output = f"【模拟数据｜生命体征监测报告】\n"
            output += f"患者ID：{patient_id}\n"
            output += f"监测时间：{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n\n"
            
            # 模拟生命体征数据
            if vital_type in ["all", "heart_rate"]:
                output += f"💓 心率\n"
                output += f"  当前值：78 次/分钟\n"
                output += f"  正常范围：60-100 次/分钟\n"
                output += f"  状态：✅ 正常\n\n"
            
            if vital_type in ["all", "blood_pressure"]:
                output += f"🩺 血压\n"
                output += f"  收缩压：125 mmHg\n"
                output += f"  舒张压：82 mmHg\n"
                output += f"  正常范围：90-139/60-89 mmHg\n"
                output += f"  状态：✅ 正常\n\n"
            
            if vital_type in ["all", "temperature"]:
                output += f"🌡️ 体温\n"
                output += f"  当前值：36.8°C\n"
                output += f"  正常范围：36.0-37.3°C\n"
                output += f"  状态：✅ 正常\n\n"
            
            output += f"📊 综合评估\n"
            output += f"  生命体征状态：稳定\n"
            output += f"  伤情等级：轻伤\n"
            output += f"  建议：定期复查，注意休息\n"
            
            return output
            
        except Exception as e:
            logger.error(f"[VitalSigns] 监测失败: {str(e)}")
            return f"生命体征监测失败：{str(e)}"


class NotificationPublishTool(BaseTool):
    """通知发布工具"""
    name: str = "notification_publish"
    description: str = """
    通知发布工具。向公众发布紧急通知和预警信息。
    
    适用场景：
    - 发布紧急疏散通知
    - 发布灾害预警
    - 发布救援进展信息
    
    输入：通知内容、目标区域、通知类型、发布渠道
    输出：发布结果报告
    """
    args_schema: Type[BaseModel] = NotificationInput
    
    def _run(self, content: str, target_area: str, notification_type: str = "emergency", 
             channels: str = "sms,broadcast,app") -> str:
        """执行通知发布"""
        try:
            logger.info(f"[Notification] 发布: 类型={notification_type}, 区域={target_area}")
            
            type_names = {
                "emergency": "紧急通知",
                "warning": "预警信息",
                "info": "一般信息"
            }
            
            channel_names = {
                "sms": "短信",
                "broadcast": "广播",
                "app": "APP推送",
                "social_media": "社交媒体"
            }
            
            output = f"【模拟数据｜通知发布结果】\n"
            output += f"通知类型：{type_names.get(notification_type, notification_type)}\n"
            output += f"目标区域：{target_area}\n"
            output += f"发布时间：{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n\n"
            
            output += f"📢 通知内容\n"
            output += f"  {content}\n\n"
            
            output += f"📡 发布渠道\n"
            channel_list = channels.split(",")
            for ch in channel_list:
                ch_name = channel_names.get(ch.strip(), ch)
                output += f"  ✅ {ch_name}：模拟投递，未实际发送\n"
            
            output += f"\n📊 发送统计\n"
            output += f"  预计触达人数：约50,000人\n"
            output += f"  发送状态：仅生成演练回执，未实际发送\n"
            output += f"  任务ID：NTF{int(time.time())}\n"
            
            return output
            
        except Exception as e:
            logger.error(f"[Notification] 发布失败: {str(e)}")
            return f"通知发布失败：{str(e)}"


class RumorRefutationTool(BaseTool):
    """辟谣工具"""
    name: str = "rumor_refutation"
    description: str = """
    辟谣工具。发布辟谣信息，澄清不实传言。
    
    适用场景：
    - 澄清灾害相关谣言
    - 发布权威信息
    - 引导舆论走向
    
    输入：谣言内容、辟谣证据
    输出：辟谣公告
    """
    args_schema: Type[BaseModel] = RumorRefutationInput
    
    def _run(self, rumor_content: str, evidence: str = "") -> str:
        """执行辟谣"""
        try:
            logger.info(f"[RumorRefutation] 辟谣: {rumor_content[:50]}...")
            
            output = f"【模拟数据｜辟谣公告】\n"
            output += f"发布时间：{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n\n"
            
            output += f"❌ 谣言内容\n"
            output += f'  "{rumor_content}"\n\n'
            
            output += f"✅ 官方澄清\n"
            if evidence:
                output += f"  {evidence}\n\n"
            else:
                output += f"  经核实，上述信息为不实传言。\n"
                output += f"  请广大公众以官方发布信息为准，不信谣、不传谣。\n\n"
            
            output += f"📋 信息来源\n"
            output += f"  发布单位：应急救援指挥中心\n"
            output += f"  核实机构：应急管理办公室\n\n"
            
            output += f"📢 传播建议\n"
            output += f"  1. 请通过官方渠道获取信息\n"
            output += f"  2. 不转发未经证实的信息\n"
            output += f"  3. 发现谣言请及时举报\n"
            
            return output
            
        except Exception as e:
            logger.error(f"[RumorRefutation] 辟谣失败: {str(e)}")
            return f"辟谣失败：{str(e)}"


class FacilitySearchTool(BaseTool):
    """设施搜索工具（医院、避难所等）"""
    name: str = "facility_search"
    description: str = """
    设施搜索工具。搜索指定类型的应急设施。
    
    适用场景：
    - 搜索附近医院
    - 搜索附近避难所
    - 搜索消防站、派出所
    
    输入：设施类型、位置、搜索半径
    输出：设施列表及详情
    """
    args_schema: Type[BaseModel] = FacilitySearchInput
    
    def __init__(self):
        super().__init__()
        self._amap = _AmapTool()
    
    def _run(self, facility_type: str, location: str, radius: int = 5000) -> str:
        """执行设施搜索"""
        # 检查缓存
        cached = ToolCache.get(self.name, facility_type=facility_type, location=location, radius=radius)
        if cached:
            return cached["output"]
        
        try:
            logger.info(f"[FacilitySearch] 搜索: {facility_type}, 位置={location}")
            
            # 设施类型关键词映射
            type_mapping = {
                "hospital": ("医院", "🏥"),
                "shelter": ("避难所", "🏠"),
                "fire_station": ("消防站", "🚒"),
                "police_station": ("派出所", "👮")
            }
            
            keyword, emoji = type_mapping.get(facility_type, (facility_type, "📍"))
            
            # 转换地址为坐标
            if "," not in location:
                geo_result = self._amap.run(action="geo", address=location)
                if geo_result.get("success"):
                    location = geo_result["data"].get("location", location)
            
            # 搜索设施
            result = self._amap.run(
                action="poi",
                keywords=keyword,
                location=location,
                radius=radius
            )
            
            output = f"【{emoji} {keyword}搜索结果】\n"
            output += f"搜索位置：{location}\n"
            output += f"搜索半径：{radius}米\n\n"
            
            if result.get("success"):
                pois = result["data"].get("pois", [])
                
                if pois:
                    output += f"共找到 {len(pois)} 个{keyword}\n\n"
                    for i, poi in enumerate(pois[:5], 1):
                        output += f"{i}. {poi.get('name')}\n"
                        output += f"   地址：{poi.get('address')}\n"
                        output += f"   距离：{poi.get('distance')}米\n"
                        output += f"   坐标：{poi.get('location')}\n"
                        if poi.get('tel'):
                            output += f"   电话：{poi.get('tel')}\n"
                        output += "\n"
                else:
                    output += f"未找到附近的{keyword}\n"
                    output += f"建议：扩大搜索范围或更换位置\n"
            else:
                output += f"搜索失败：{result.get('error')}\n"
            
            # 缓存结果
            ToolCache.set(self.name, {"output": output}, facility_type=facility_type, 
                          location=location, radius=radius)
            
            return output
            
        except Exception as e:
            logger.error(f"[FacilitySearch] 搜索失败: {str(e)}")
            return f"设施搜索失败：{str(e)}"


class EpicenterLocationTool(BaseTool):
    """震源定位工具"""
    name: str = "epicenter_location"
    description: str = """
    震源定位工具。将详细地址（如学校、地标、小区等）转换为精确的坐标和行政区划信息。
    
    适用场景：
    - 输入震源详细地址（如：江西理工大学南昌校区）
    - 自动识别所属行政区域（省/市/区县）
    - 获取精确坐标用于后续分析
    
    输入：详细地址文本
    输出：坐标、行政区划（省/市/区县）、行政区划代码
    """
    args_schema: Type[BaseModel] = EpicenterLocationInput
    
    # 缓存TTL：1小时（地址不变）
    cache_ttl: int = 3600
    
    # 声明为类属性
    api_key: str = ""
    base_url: str = "https://restapi.amap.com/v3"
    
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        object.__setattr__(self, 'api_key', service_secret("AMAP_API_KEY"))
    
    def _run(self, address: str) -> str:
        """执行震源定位"""
        # 检查缓存
        cached = ToolCache.get(self.name, address=address)
        if cached:
            logger.info(f"[EpicenterLocation] 缓存命中: {address}")
            return cached["output"]
        
        try:
            if not self.api_key:
                return "未配置高德地图API密钥(AMAP_API_KEY)，无法使用震源定位功能"
            
            logger.info(f"[EpicenterLocation] 定位震源: {address}")
            
            # 第一步：地理编码 - 地址转坐标
            geo_url = f"{self.base_url}/geocode/geo"
            geo_params = {
                "key": self.api_key,
                "address": address
            }
            geo_result = amap_json(geo_url, params=geo_params, timeout=10)
            
            if geo_result.get("status") != "1" or not geo_result.get("geocodes"):
                return f"未找到地址：{address}"
            
            geocode = geo_result["geocodes"][0]
            location = geocode.get("location", "")
            province = geocode.get("province", "")
            city = geocode.get("city", "")
            district = geocode.get("district", "")
            adcode = geocode.get("adcode", "")
            level = geocode.get("level", "")
            
            # 第二步：查询行政区划详情（获取精确的区县信息）
            if district:
                district_url = f"{self.base_url}/config/district"
                district_params = {
                    "key": self.api_key,
                    "keywords": district,
                    "subdistrict": 0,
                    "extensions": "base"
                }
                district_result = amap_json(district_url, params=district_params, timeout=10)
                
                if district_result.get("status") == "1" and district_result.get("districts"):
                    # 获取精确的行政区划信息
                    for d in district_result["districts"]:
                        if d.get("name") == district or district in d.get("name", ""):
                            adcode = d.get("adcode", adcode)
                            level = d.get("level", level)
                            break
            
            # 构建输出
            level_names = {
                "country": "国家级",
                "province": "省级",
                "city": "市级",
                "district": "区县级",
                "street": "街道级"
            }
            
            output = f"【震源定位结果】\n"
            output += f"输入地址：{address}\n\n"
            
            output += f"【精确坐标】\n"
            output += f"  经纬度：{location}\n"
            lon, lat = location.split(",") if location else ("未知", "未知")
            output += f"  经度：{lon}\n"
            output += f"  纬度：{lat}\n\n"
            
            output += f"【行政区划】\n"
            output += f"  所属省份：{province}\n"
            output += f"  所属城市：{city}\n"
            output += f"  所属区县：{district}\n"
            output += f"  行政区划代码：{adcode}\n"
            output += f"  地址级别：{level_names.get(level, level)}\n\n"
            
            # 提供标准化的位置描述（供后续分析使用）
            output += f"【标准化位置信息】\n"
            output += f"  完整地址：{province}{city}{district}\n"
            output += f"  主要区域：{district}\n"
            output += f"  定位精度：精确到{level_names.get(level, level)}\n\n"
            
            output += f"【使用建议】\n"
            output += f"  - 该震源位于【{district}】\n"
            output += f"  - 后续分析将以【{district}】为主要区域\n"
            output += f"  - 坐标可用于路径规划、周边设施搜索等\n"
            
            # 缓存结果
            ToolCache.set(self.name, {"output": output}, address=address)
            
            return output
            
        except Exception as e:
            logger.error(f"[EpicenterLocation] 定位失败: {str(e)}", exc_info=True)
            return f"震源定位失败：{str(e)}"


# ==================== 工具注册 ====================

def get_emergency_tools() -> list:
    """获取所有应急救援专用工具"""
    return [
        PublicOpinionAnalysisTool(),
        VideoAnalysisTool(),
        DangerZoneSearchTool(),
        SignalLocationTool(),
        EvolutionSimulationTool(),
        PowerFacilityQueryTool(),
        BaseStationStatusTool(),
        DistanceMeasurementTool(),
        RoadLossAnalysisTool(),
        MapNavigationTool(),
        MaterialInventoryTool(),
        VehicleDispatchTool(),
        MedicalResourceQueryTool(),
        VitalSignsMonitorTool(),
        NotificationPublishTool(),
        RumorRefutationTool(),
        FacilitySearchTool(),
        EpicenterLocationTool(),  # 新增：震源定位工具
    ]
