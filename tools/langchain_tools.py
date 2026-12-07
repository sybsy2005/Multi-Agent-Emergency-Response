"""
LangChain工具包装器
将自定义工具转换为LangChain可识别的工具格式，供LLM自动调用
支持统一缓存机制
"""
import json
import os
from datetime import datetime
from typing import Optional, Type, Dict, Any

import requests
from pydantic import BaseModel, Field

from langchain_core.tools import BaseTool

from tools.amap_tool import AmapTool as _AmapTool, amap_json
from tools.rag_tool import RAGTool as _RAGTool
from utils.logger_handler import logger
from utils.cache import get_cache
from utils.config_handler import rag_conf
from utils.model_profiles import service_secret


# ==================== 缓存辅助函数 ====================

def _cache_get(tool_name: str, **kwargs) -> Optional[Any]:
    """从缓存获取工具结果"""
    cache = get_cache()
    cache_key = cache.make_key(tool_name, **kwargs)
    return cache.get(cache_key)


def _cache_set(tool_name: str, result: Any, ttl: int = 300, **kwargs):
    """设置工具结果缓存"""
    cache = get_cache()
    cache_key = cache.make_key(tool_name, **kwargs)
    cache.set(cache_key, result, ttl=ttl)


# ==================== 输入模型定义 ====================

class TimeInput(BaseModel):
    """时间查询工具输入"""
    timezone: str = Field(default="Asia/Shanghai", description="时区，默认 Asia/Shanghai（北京时间）")


class WeatherInput(BaseModel):
    """天气查询工具输入"""
    location: str = Field(description="城市名称或地点，如：北京、上海、南昌，支持精确到区县级")


class RoutePlanningInput(BaseModel):
    mode: str = "driving"
    raw: bool = False
    refresh: bool = False
    """路径规划工具输入"""
    origin: str = Field(description="起点坐标或地址，格式：经度,纬度 或 地址文本")
    destination: str = Field(description="终点坐标或地址，格式：经度,纬度 或 地址文本")


class POISearchInput(BaseModel):
    raw: bool = False
    """POI搜索工具输入"""
    keywords: str = Field(description="搜索关键词，如：医院、消防站、避难所")
    location: str = Field(description="中心点位置，城市名称或坐标")
    radius: int = Field(default=3000, description="搜索半径，单位米，默认3000米")


class GeocodingInput(BaseModel):
    """地理编码工具输入"""
    address: str = Field(description="需要转换为坐标的地址文本")


class SearchInput(BaseModel):
    """搜索工具输入"""
    query: str = Field(description="搜索关键词")


class PolicyScope(BaseModel):
    catalog: str
    jurisdiction: str
    hazard: str
    exercise: bool
    on_date: str
    topic: str = Field(pattern="^(route|capacity|shortfall)$")


class RAGInput(BaseModel):
    """RAG检索工具输入"""
    query: str = Field(description="检索查询内容")
    k: int = Field(default_factory=lambda: rag_conf["knowledge"]["top_k"], description="返回结果数量")
    event_id: str = Field(default="",description="查询现场简报时须给出对应事件编号，留空查通用知识")
    cutoff: str = Field(default="",description="事件简报截止时点（带时区的 ISO 时间）")
    relation: str = Field(default="",description="现场简报关系筛选：在场作业、已调派、报告被困、报告房损")
    policy_scope: Optional[PolicyScope] = Field(default=None,description="属地预案适用范围；指定时只返回有效条款")


# ==================== LangChain工具包装 ====================

class TimeQueryTool(BaseTool):
    """时间查询工具 - LangChain格式"""
    name: str = "time_query"
    description: str = """
    时间查询工具。获取当前日期和时间。
    
    适用场景：
    - 获取当前时间用于应急记录
    - 计算救援时间窗口
    - 记录灾害发生时间
    
    输入：时区（可选，默认北京时间）
    输出：当前日期时间信息
    """
    args_schema: Type[BaseModel] = TimeInput
    
    def _run(self, timezone: str = "Asia/Shanghai") -> str:
        """执行时间查询"""
        try:
            from zoneinfo import ZoneInfo
            
            # 获取指定时区的当前时间
            tz = ZoneInfo(timezone)
            now = datetime.now(tz)
            
            # 格式化输出
            weekday_names = ["星期一", "星期二", "星期三", "星期四", "星期五", "星期六", "星期日"]
            weekday = weekday_names[now.weekday()]
            
            output = f"【当前时间】\n"
            output += f"日期：{now.strftime('%Y年%m月%d日')} {weekday}\n"
            output += f"时间：{now.strftime('%H:%M:%S')}\n"
            output += f"时区：{timezone}\n"
            output += f"ISO格式：{now.isoformat()}\n"
            
            return output
        except ImportError:
            # 如果没有 zoneinfo，使用简单方式
            now = datetime.now()
            weekday_names = ["星期一", "星期二", "星期三", "星期四", "星期五", "星期六", "星期日"]
            weekday = weekday_names[now.weekday()]
            
            output = f"【当前时间】\n"
            output += f"日期：{now.strftime('%Y年%m月%d日')} {weekday}\n"
            output += f"时间：{now.strftime('%H:%M:%S')}\n"
            output += f"ISO格式：{now.isoformat()}\n"
            
            return output
        except Exception as e:
            logger.error(f"[TimeQueryTool] 执行失败: {str(e)}")
            return f"时间查询失败：{str(e)}"


class WeatherQueryTool(BaseTool):
    """高德天气查询工具 - LangChain格式"""
    name: str = "weather_query"
    description: str = """
    天气查询工具。使用高德地图API获取指定地点的实时天气信息和天气预报。
    支持精确到区县级天气查询。
    
    适用场景：
    - 查询灾害现场的天气情况
    - 评估天气对救援的影响
    - 检测灾害性天气预警
    
    输入：地点名称（支持精确到区县，如：南昌新建区、北京海淀区）
    输出：温度、湿度、风力、天气状况、天气预报等
    
    注意：需要配置高德地图API密钥(AMAP_API_KEY)
    """
    args_schema: Type[BaseModel] = WeatherInput
    cache_ttl: int = 600  # 天气缓存10分钟
    
    # 声明为类属性
    api_key: str = ""
    base_url: str = "https://restapi.amap.com/v3"
    
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        # 在初始化后设置值
        object.__setattr__(self, 'api_key', service_secret("AMAP_API_KEY"))
    
    def _get_district_adcode(self, location: str) -> tuple:
        address = "".join(location.split())
        if address.isascii() and address.isdigit() and len(address) == 6:
            return address, address, ""
        result = amap_json(f"{self.base_url}/geocode/geo",
                           params={"key": self.api_key, "address": address}, timeout=10)
        if result.get("status") != "1":
            raise ValueError(result.get("info") or "行政区划查询失败")
        matches = {str(row["adcode"]): row for row in result.get("geocodes", []) if row.get("adcode")}
        if len(matches) > 1:
            raise ValueError("地点对应多个行政区，请补充省市或区县")
        if not matches:
            return None, location, None
        code, row = next(iter(matches.items()))
        level = {"省": "province", "市": "city", "区县": "district"}.get(row.get("level"), "")
        return code, row.get("formatted_address") or address, level

    def _run(self, location: str) -> str:
        """执行天气查询（带缓存）"""
        try:
            # 检查缓存
            cached = _cache_get(self.name, location=location, resolution="geocode")
            if cached is not None:
                logger.info(f"[WeatherQueryTool] 缓存命中: {location}")
                return cached
            
            if not self.api_key:
                return "未配置高德地图API密钥(AMAP_API_KEY)，无法使用天气查询功能。请在环境变量中设置AMAP_API_KEY。"
            
            logger.info(f"[AmapWeather] 查询天气: {location}")
            
            # 获取精确的行政区划代码
            adcode, full_name, level = self._get_district_adcode(location)
            
            if not adcode:
                return f"未找到地点: {location}"

            # 查询天气
            weather_url = f"{self.base_url}/weather/weatherInfo"
            weather_params = {
                "key": self.api_key,
                "city": adcode,
                "extensions": "all"  # all表示获取预报天气
            }
            weather_result = amap_json(weather_url, params=weather_params, timeout=10)
            
            if weather_result.get("status") != "1":
                return f"天气查询失败: {weather_result.get('info', '未知错误')}"
            
            # 解析天气数据
            forecasts = weather_result.get("forecasts", [])
            if not forecasts:
                return f"天气查询失败: {location}暂无预报"
            
            casts = forecasts[0].get("casts", [])
            if not casts:
                return f"天气查询失败: {location}暂无预报明细"
            
            # 显示查询的行政级别
            level_desc = {"province": "省级", "city": "市级", "district": "区县级", "street": "街道级"}.get(level, "")
            output = f"【{full_name}天气信息】" + (f"(精度: {level_desc})" if level_desc else "") + "\n\n"
            
            if casts:
                # 今天天气
                today = casts[0]
                output += f"📅 今日天气 ({today.get('date', '')})\n"
                output += f"白天：{today.get('dayweather', '')} {today.get('daytemp', '')}°C\n"
                output += f"夜间：{today.get('nightweather', '')} {today.get('nighttemp', '')}°C\n"
                output += f"风向：{today.get('daywind', '')} {today.get('daypower', '')}级\n"
                
                # 未来几天预报
                if len(casts) > 1:
                    output += f"\n📅 未来天气预报\n"
                    for i, day in enumerate(casts[1:4], 1):
                        output += f"{i}天后({day.get('date', '')}): "
                        output += f"{day.get('dayweather', '')}/{day.get('nightweather', '')} "
                        output += f"{day.get('daytemp', '')}~{day.get('nighttemp', '')}°C\n"
                
                # 检查灾害天气
                hazard_keywords = ["暴雨", "大雪", "大风", "雷电", "冰雹", "台风", "高温", "寒潮", "雾霾", "沙尘"]
                today_weather = today.get('dayweather', '') + today.get('nightweather', '')
                hazards = [kw for kw in hazard_keywords if kw in today_weather]
                if hazards:
                    output += f"\n⚠️ 天气预警：检测到{', '.join(hazards)}天气，请注意防范！"
                
                # 风力影响提示
                wind_power = today.get('daypower', '0')
                try:
                    wind_level = int(wind_power)
                    if wind_level >= 6:
                        output += f"\n💨 风力提示：当前风力{wind_level}级，户外作业需注意安全"
                except:
                    pass
            
            # 设置缓存
            _cache_set(self.name, output, ttl=self.cache_ttl, location=location, resolution="geocode")
            
            return output
            
        except Exception as e:
            logger.error(f"[AmapWeather] 查询失败: {str(e)}", exc_info=True)
            return f"天气查询失败：{str(e)}"


class RoutePlanningTool(BaseTool):
    """路径规划工具 - LangChain格式"""
    name: str = "route_planning"
    description: str = """
    路径规划工具。计算两点之间的最优驾驶路线。
    
    适用场景：
    - 规划救援队伍的行进路线
    - 规划伤员转运路线
    - 规划物资运输路线
    
    输入：起点和终点（坐标格式：经度,纬度）
    输出：距离、预计时间、详细导航步骤
    """
    args_schema: Type[BaseModel] = RoutePlanningInput
    cache_ttl: int = 300  # 路径缓存5分钟
    
    def __init__(self):
        super().__init__()
        self._tool = _AmapTool()
    
    def _run(self, origin: str, destination: str, raw: bool = False, mode: str = "driving", refresh: bool = False):
        """执行路径规划（带缓存）"""
        from tools.observations import coordinate, route_evidence
        if not coordinate(origin) or not coordinate(destination) or coordinate(origin) == coordinate(destination):
            return "路径规划失败：起终点必须是不同的有效坐标"
        try:
            # 检查缓存
            cached = None if refresh else _cache_get(self.name, raw=raw, origin=origin, destination=destination, mode=mode)
            if cached is not None:
                logger.info(f"[RoutePlanningTool] 缓存命中: {origin} -> {destination}")
                return cached
            
            if not self._tool.api_key:
                return "未配置高德地图API密钥，无法使用路径规划功能"
            
            result = self._tool.run(action="route", origin=origin, destination=destination, mode=mode)
            if result.get("success"):
                data = result["data"]
                checked = route_evidence(origin, {"location":destination}, result)
                if checked["status"] != "map_candidate":
                    return f"路径规划失败：{checked['reason']}"
                if raw:
                    _cache_set(self.name,data,ttl=self.cache_ttl,raw=True,origin=origin,destination=destination,mode=mode)
                    return data
                output = f"【地图候选路线｜现场通行待核实】\n"
                output += f"总距离：{data.get('distance')}米 ({int(data.get('distance', 0))/1000:.1f}公里)\n"
                output += f"预计时间：{data.get('duration')}秒 ({int(data.get('duration', 0))/60:.0f}分钟)\n"
                output += f"\n导航步骤：\n"
                for i, step in enumerate(data.get("steps", [])[:5], 1):
                    output += f"{i}. {step.get('instruction')}\n"
                
                # 设置缓存
                _cache_set(self.name, output, ttl=self.cache_ttl, raw=raw, origin=origin, destination=destination,mode=mode)
                
                return output
            return f"路径规划失败：{result.get('error')}"
        except Exception as e:
            logger.error(f"[RoutePlanningTool] 执行失败: {str(e)}")
            return f"路径规划失败：{str(e)}"


class POISearchTool(BaseTool):
    """POI搜索工具 - LangChain格式"""
    name: str = "poi_search"
    description: str = """
    周边设施搜索工具。搜索指定位置附近的各类设施，如医院、消防站、避难所等。
    
    适用场景：
    - 搜索附近的医院、急救中心
    - 搜索附近的消防站、派出所
    - 搜索附近的避难场所
    
    输入：搜索关键词、中心位置、搜索半径
    输出：匹配的设施列表（名称、地址、距离、联系方式）
    """
    args_schema: Type[BaseModel] = POISearchInput
    cache_ttl: int = 300  # POI缓存5分钟
    
    # 返回格式控制：raw返回原始数据字典，text返回格式化文本
    return_format: str = "text"
    
    def __init__(self, return_format: str = "text"):
        super().__init__()
        self._tool = _AmapTool()
        self.return_format = return_format
    
    def _run(self, keywords: str, location: str, radius: int = 3000, raw: bool = False):
        """执行POI搜索（带缓存）"""
        raw = raw or self.return_format == "raw"
        try:
            # 检查缓存
            cached = _cache_get(self.name, raw=raw, keywords=keywords, location=location, radius=radius)
            if cached is not None:
                logger.info(f"[POISearchTool] 缓存命中: {keywords} @ {location}")
                return cached
            
            if not self._tool.api_key:
                error_msg = "未配置高德地图API密钥，无法使用POI搜索功能"
                if raw:
                    return {"success": False, "error": error_msg, "pois": []}
                return error_msg
            
            # 如果location是地址，先转换为坐标
            if "," not in location:
                geo_result = self._tool.run(action="geo", address=location)
                if geo_result.get("success"):
                    location = geo_result["data"].get("location", location)
            
            result = self._tool.run(action="poi", keywords=keywords, location=location, radius=radius)
            if result.get("success"):
                data = result["data"]
                pois = data.get("pois", [])
                
                # 返回原始数据格式（供其他代码直接使用）
                if raw:
                    output = {
                        "success": True,
                        "count": len(pois),
                        "pois": pois
                    }
                    _cache_set(self.name, output, ttl=self.cache_ttl, raw=raw, keywords=keywords, location=location, radius=radius)
                    return output
                
                # 返回格式化文本
                if not pois:
                    output = f"未找到附近的{keywords}"
                    return output
                
                output = f"【{keywords}搜索结果】共{data.get('count')}个\n\n"
                for i, poi in enumerate(pois[:5], 1):
                    output += f"{i}. {poi.get('name')}\n"
                    output += f"   地址：{poi.get('address')}\n"
                    output += f"   距离：{poi.get('distance')}米\n"
                    if poi.get('tel'):
                        output += f"   电话：{poi.get('tel')}\n"
                    output += "\n"
                
                # 设置缓存
                _cache_set(self.name, output, ttl=self.cache_ttl, raw=raw, keywords=keywords, location=location, radius=radius)
                
                return output
            error_msg = f"POI搜索失败：{result.get('error')}"
            if raw:
                return {"success": False, "error": error_msg, "pois": []}
            return error_msg
        except Exception as e:
            logger.error(f"[POISearchTool] 执行失败: {str(e)}")
            error_msg = f"POI搜索失败：{str(e)}"
            if raw:
                return {"success": False, "error": error_msg, "pois": []}
            return error_msg


class GeocodingTool(BaseTool):
    """地理编码工具 - LangChain格式"""
    name: str = "geocoding"
    description: str = """
    地理编码工具。将地址转换为经纬度坐标。
    
    适用场景：
    - 将灾害地点地址转换为坐标
    - 用于路径规划的坐标获取
    
    输入：地址文本
    输出：经纬度坐标
    """
    args_schema: Type[BaseModel] = GeocodingInput
    cache_ttl: int = 3600  # 地理编码缓存1小时（地址不变）
    
    def __init__(self):
        super().__init__()
        self._tool = _AmapTool()
    
    def _run(self, address: str) -> str:
        """执行地理编码（带缓存）"""
        try:
            # 检查缓存
            cached = _cache_get(self.name, address=address)
            if cached is not None:
                logger.info(f"[GeocodingTool] 缓存命中: {address}")
                return cached
            
            if not self._tool.api_key:
                return "未配置高德地图API密钥，无法使用地理编码功能"
            
            result = self._tool.run(action="geo", address=address)
            if result.get("success"):
                data = result["data"]
                output = f"地址：{address}\n坐标：{data.get('location')}\n行政区划：{data.get('province')}{data.get('city')}{data.get('district')}"
                
                # 设置缓存
                _cache_set(self.name, output, ttl=self.cache_ttl, address=address)
                
                return output
            return f"地理编码失败：{result.get('error')}"
        except Exception as e:
            logger.error(f"[GeocodingTool] 执行失败: {str(e)}")
            return f"地理编码失败：{str(e)}"


class WebSearchTool(BaseTool):
    """百度网络搜索工具 - LangChain格式"""
    name: str = "web_search"
    description: str = """
    网络搜索工具。使用百度搜索互联网上的最新信息和新闻。
    
    适用场景：
    - 查询灾害相关的最新新闻
    - 搜索应急救援知识和案例
    - 获取实时动态信息
    
    输入：搜索关键词
    输出：相关搜索结果
    """
    args_schema: Type[BaseModel] = SearchInput
    cache_ttl: int = 180  # 搜索结果缓存3分钟
    
    # 声明为类属性
    timeout: int = 15
    max_results: int = 5
    headers: dict = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        'Connection': 'keep-alive',
    }
    
    def _run(self, query: str) -> str:
        """执行网络搜索（带缓存）"""
        import re
        from urllib.parse import quote
        
        # 检查缓存
        cached = _cache_get(self.name, query=query)
        if cached is not None:
            logger.info(f"[WebSearchTool] 缓存命中: {query}")
            return cached
        
        try:
            logger.info(f"[BaiduSearch] 执行搜索: {query}")
            
            # 构建百度搜索URL
            url = f"https://www.baidu.com/s?wd={quote(query)}&rn=20"
            
            response = requests.get(url, headers=self.headers, timeout=self.timeout)
            
            if response.status_code != 200:
                return f"搜索请求失败: HTTP {response.status_code}"
            
            html = response.text
            
            # 解析搜索结果 - 百度搜索结果在 class="result c-container" 或 class="c-container" 中
            results = []
            
            # 方法1: 提取标题和链接
            # 匹配 <h3 class="t"> 或 <h3 class="c-title"> 中的链接
            title_pattern = r'<h3[^>]*class="[^"]*(?:t|c-title)[^"]*"[^>]*>.*?<a[^>]*href="([^"]*)"[^>]*target="_blank"[^>]*>(.*?)</a>'
            title_matches = re.findall(title_pattern, html, re.DOTALL | re.IGNORECASE)
            
            # 方法2: 提取摘要
            # 匹配 class="c-abstract" 或 class="c-span9" 或 class="c-color-text"
            snippet_pattern = r'<div[^>]*class="[^"]*c-abstract[^"]*"[^>]*>(.*?)</div>'
            snippet_matches = re.findall(snippet_pattern, html, re.DOTALL | re.IGNORECASE)
            
            # 处理标题和链接
            for link, title in title_matches[:self.max_results]:
                # 清理HTML标签
                title = re.sub(r'<[^>]+>', '', title)
                title = re.sub(r'&[a-z]+;', ' ', title).strip()
                title = title.replace('&amp;', '&').replace('&lt;', '<').replace('&gt;', '>')
                
                if title and link:
                    results.append({
                        "title": title,
                        "link": link,
                        "snippet": ""
                    })
            
            # 处理摘要
            for i, snippet in enumerate(snippet_matches[:len(results)]):
                # 清理HTML标签
                snippet = re.sub(r'<[^>]+>', '', snippet)
                snippet = re.sub(r'&[a-z]+;', ' ', snippet).strip()
                snippet = snippet.replace('&amp;', '&').replace('&lt;', '<').replace('&gt;', '>')
                snippet = snippet[:200]  # 截断
                
                if i < len(results):
                    results[i]["snippet"] = snippet
            
            if not results:
                # 备用解析方法
                # 尝试匹配更通用的模式
                alt_pattern = r'<a[^>]*data-click[^>]*href="([^"]*)"[^>]*>(.*?)</a>.*?<div[^>]*class="[^"]*c-abstract[^"]*"[^>]*>(.*?)</div>'
                alt_matches = re.findall(alt_pattern, html, re.DOTALL | re.IGNORECASE)
                
                for link, title, snippet in alt_matches[:self.max_results]:
                    title = re.sub(r'<[^>]+>', '', title).strip()
                    snippet = re.sub(r'<[^>]+>', '', snippet).strip()[:200]
                    
                    if title and link:
                        results.append({
                            "title": title,
                            "link": link,
                            "snippet": snippet
                        })
            
            if not results:
                # A search engine may return a verification page or change its HTML.
                # Read the alternate public feed and keep the original destination links.
                from defusedxml.ElementTree import fromstring
                feed=requests.get("https://cn.bing.com/search",params={"q":query,"format":"rss","setlang":"zh-cn"},
                                  timeout=(3,6))
                feed.raise_for_status()
                for item in fromstring(feed.content).findall("./channel/item")[:self.max_results]:
                    title=item.findtext("title","").strip();url=item.findtext("link","").strip()
                    if title and url.startswith(("https://","http://")):
                        snippet=re.sub(r"<[^>]+>"," ",item.findtext("description",""))
                        results.append({"title":title,"link":url,"snippet":snippet[:200]})
                if not results:return f"未找到与'{query}'相关的搜索结果，请尝试更换关键词"
            
            # 格式化输出
            output = f"【搜索结果：{query}】\n共找到 {len(results)} 条结果\n\n"
            
            for i, result in enumerate(results, 1):
                output += f"━━━ 结果 {i} ━━━\n"
                output += f"标题：{result['title']}\n"
                output += f"链接：{result['link']}\n"
                if result['snippet']:
                    output += f"摘要：{result['snippet']}...\n"
                output += "\n"
            
            # 设置缓存
            _cache_set(self.name, output, ttl=self.cache_ttl, query=query)
            
            return output
            
        except requests.exceptions.Timeout:
            logger.warning(f"[BaiduSearch] 搜索超时")
            return f"搜索超时，请稍后重试。\n\n建议：请使用知识库检索工具获取相关信息。"
        except requests.exceptions.ConnectionError:
            logger.warning(f"[BaiduSearch] 网络连接失败")
            return f"网络连接失败，请检查网络设置。\n\n建议：请使用知识库检索工具获取相关信息。"
        except Exception as e:
            logger.error(f"[BaiduSearch] 搜索失败: {str(e)}", exc_info=True)
            return f"网络搜索失败：{str(e)}\n\n建议：请使用知识库检索工具获取相关信息。"


class KnowledgeSearchTool(BaseTool):
    """知识库检索工具 - LangChain格式"""
    name: str = "knowledge_search"
    description: str = """
    应急知识库检索工具。从本地知识库中检索应急救援相关知识。
    
    知识库内容包括：
    - 危险化学品处置手册
    - 应急预案和处置流程
    - 灾害应对知识
    - 安全管理规范
    
    适用场景：
    - 查询特定灾害的处置方法
    - 获取应急预案内容
    - 检索危险化学品处置知识
    
    输入：检索查询内容
    输出：相关的知识库内容
    """
    args_schema: Type[BaseModel] = RAGInput
    cache_ttl: int = 600  # 知识检索缓存10分钟
    
    def __init__(self):
        super().__init__()
        self._tool = _RAGTool()
    
    def _run(self, query: str, k: int | None = None, policy_scope=None,event_id="",relation="",cutoff="") -> str:
        """执行知识库检索（带缓存）"""
        try:
            if policy_scope is not None:
                if event_id or relation or cutoff:raise ValueError("属地条款和事件简报请分别查询")
                from datetime import date
                from incidents import store
                from rag.territorial import retrieve
                scope=PolicyScope.model_validate(policy_scope)
                with store.connect() as db:
                    clause=retrieve(db,scope.catalog,scope.jurisdiction,scope.hazard,scope.exercise,
                                    date.fromisoformat(scope.on_date),queries={scope.topic:query})[scope.topic]
                return (f"【{'演练' if clause['exercise'] else '属地'}预案条款】《{clause['title']}》"
                        f"{clause['edition']} 第 {clause['clause']} 条\n来源：{clause['source']} 第 "
                        f"{clause['line_no']} 行\n内容：{clause['quote']}")
            # 检查缓存
            from utils.model_profiles import encoder
            from rag.knowledge_graph import version
            from rag import neo4j_store
            from rag import milvus_store
            if k is None:
                k=rag_conf["knowledge"]["top_k"]
            store_key=(neo4j_store.uri(),neo4j_store.database_name(),neo4j_store.space()) if neo4j_store.enabled() else "sqlite"
            vector_key=(milvus_store.uri(),milvus_store.collection(encoder(rag_conf))) if neo4j_store.enabled() else None
            from rag.editions import today
            from utils.knowledge_options import options
            search_cfg=options(rag_conf)
            provider = ("edition-v1",today(),store_key,vector_key,encoder(rag_conf),version(),event_id,relation,cutoff,
                        search_cfg["vector_min_score"],search_cfg["max_paths"])
            from rag.retrieval_trace import active
            cached = None if active.get() is not None else _cache_get(self.name, query=query, k=k, provider=provider)
            if cached is not None:
                logger.info(f"[KnowledgeSearchTool] 缓存命中: {query}")
                return cached
            
            result = self._tool.run(query=query, k=k,event_id=event_id,relation=relation,cutoff=cutoff)
            if result.get("success"):
                docs = result["data"].get("documents", [])
                conflicts=result["data"].get("conflicts",[])
                if conflicts:
                    return "【条款冲突，提交人工核定】\n"+"\n".join(
                        f"{side['document_id']} / {side['edition']} / {side['locator']}：{side['quote']}"
                        for group in conflicts for side in group["sources"])
                if result["data"].get("adoptions"):
                    return "【人工核定依据】\n"+"\n".join(f"{r['selected']['document_id']} / {r['selected']['edition']}："
                        f"{r['selected']['quote']}（核定记录 {r['id']}）" for r in result["data"]["adoptions"])
                if not docs:
                    return (f"事件 {event_id} 没有匹配的简报陈述，现场状态待核。" if event_id else
                            f"未找到与'{query}'相关的知识库内容")
                
                output = f"【知识库检索结果：{query}】\n\n"
                for doc in docs:
                    output += f"━━━ 参考资料 {doc['index']} ━━━\n"
                    if event_id:
                        meta=doc["metadata"]
                        output+=f"事件：{event_id} · 简报时点 {meta['brief_as_of']} · {meta['relation']}\n"
                    output += f"来源：{doc['source']} · {doc['locator']} · 证据 {doc['id']}\n"
                    output += f"内容：{doc['content']}\n\n"
                
                paths = docs[0].get("paths", [])
                if paths:
                    output += "【图谱关联】\n" + "\n".join(f"{x['source']} → {x['relation']} → {x['target']}（证据 {x['proof']}）" for x in paths)
                warning = result["data"].get("warning")
                if warning:
                    return output + "\n" + warning
                _cache_set(self.name, output, ttl=self.cache_ttl, query=query, k=k, provider=provider)
                
                return output
            return f"知识库检索失败：{result.get('error')}"
        except Exception as e:
            logger.error(f"[KnowledgeSearchTool] 执行失败: {str(e)}")
            return f"知识库检索失败：{str(e)}"


# ==================== 导入应急救援专用工具 ====================
from tools.emergency_tools import (
    # 专用工具
    PublicOpinionAnalysisTool,
    VideoAnalysisTool,
    DangerZoneSearchTool,
    SignalLocationTool,
    EvolutionSimulationTool,
    PowerFacilityQueryTool,
    BaseStationStatusTool,
    DistanceMeasurementTool,
    RoadLossAnalysisTool,
    MapNavigationTool,
    MaterialInventoryTool,
    VehicleDispatchTool,
    MedicalResourceQueryTool,
    VitalSignsMonitorTool,
    NotificationPublishTool,
    RumorRefutationTool,
    FacilitySearchTool,
    EpicenterLocationTool,  # 新增：震源定位工具
    get_emergency_tools,
)


# ==================== 工具注册 ====================

def get_all_tools() -> list:
    """获取所有可用工具"""
    basic_tools = [
        TimeQueryTool(),
        WeatherQueryTool(),
        RoutePlanningTool(),
        POISearchTool(),
        GeocodingTool(),
        WebSearchTool(),
        KnowledgeSearchTool(),
        SituationReviewTool(),
    ]
    return basic_tools + get_emergency_tools()


def get_tools_by_category(category: str) -> list:
    """
    按类别获取工具
    
    Args:
        category: 工具类别
            - "time": 时间相关
            - "location": 位置相关（路径规划、POI搜索、地理编码）
            - "search": 搜索相关（网络搜索、知识库搜索）
            - "weather": 天气相关
            - "emergency": 应急救援专用工具
            - "all": 所有工具
    """
    all_tools = {
        "time": [TimeQueryTool()],
        "weather": [WeatherQueryTool()],
        "location": [RoutePlanningTool(), POISearchTool(), GeocodingTool(), DistanceMeasurementTool(), MapNavigationTool()],
        "search": [WebSearchTool(), KnowledgeSearchTool()],
        "emergency": get_emergency_tools(),
    }
    
    if category == "all":
        return get_all_tools()
    
    return all_tools.get(category, [])


def clear_tool_cache():
    """清空工具调用缓存"""
    from utils.cache import get_cache
    get_cache().clear()


class SituationReviewTool(BaseTool):
    name: str = "situation_review"
    description: str = "读取本轮现场回报、数量区间计算及变化；数值保留来源和统计口径。"

    def _run(self, topic: str = "") -> dict:
        from rag.retrieval_trace import active
        run=active.get() or {}
        situation=run.get("situation",{})
        return {"topic":topic,"facts":situation.get("facts",{}),
                "estimates":situation.get("estimates",[]),"changes":situation.get("changes",[])}


def get_tools_for_agent(agent_type: str) -> list:
    """
    根据Agent类型获取推荐工具
    
    更新后的工具配置（每个Agent都包含knowledge_search以支持知识检索）：
    
    1. 灾情感知Agent: 舆情分析、视频分析、获取地源位置坐标、搜索周边危险区域、POI搜索
    2. 人员定位Agent: 信号定位、地理位置查询、POI搜索、搜索附近医院/避难所
    3. 风险评估Agent: 演化模拟、电力设施查询、天气查询、POI搜索
    4. 通信保障Agent: 基站状态检测、距离测量、实时路损分析、地图导航
    5. 资源调度Agent: 物资库存、车辆调度、电力设施查询、位置、搜索附近医院/消防站
    6. 医疗救援Agent: 医疗资源查询、生命体征检测、搜索附近医院
    7. 疏散引导Agent: 实时路损分析、紧急通知发布、演化模拟、搜索附近避难所/医院
    8. 路径规划Agent: 路径规划、距离测量、实时路损分析、地图导航
    9. 总指挥Agent: 通知发布、获取时间、辟谣工具
    
    Args:
        agent_type: Agent类型
    """
    # 工具映射表 - 每个Agent的专属工具配置
    tool_mapping = {
        # 1. 灾情感知Agent：舆情分析、视频分析、震源定位、地理编码、危险区域搜索、POI搜索 + 基础工具
        "disaster_perception": [
            "time_query",           # 获取时间
            "weather_query",        # 天气查询
            "knowledge_search",     # 知识检索（必须）
            "web_search",           # 网络搜索
            "public_opinion_analysis",  # 舆情分析
            "video_analysis",       # 视频分析
            "epicenter_location",   # 震源定位（新增）
            "geocoding",            # 获取地源位置坐标
            "danger_zone_search",   # 搜索周边危险区域
            "poi_search",           # POI搜索
        ],
        
        # 2. 人员定位Agent：信号定位、地理位置查询、POI搜索、设施搜索
        "personnel_location": [
            "time_query",           # 获取时间
            "knowledge_search",     # 知识检索（必须）
            "signal_location",      # 信号定位
            "geocoding",            # 地理位置查询
            "poi_search",           # POI搜索
            "facility_search",      # 搜索附近医院/避难所
        ],
        
        # 3. 风险评估Agent：演化模拟、电力设施查询、天气查询、POI搜索
        "risk_assessment": [
            "time_query",           # 获取时间
            "knowledge_search",     # 知识检索（必须）
            "web_search",           # 网络搜索
            "evolution_simulation", # 演化模拟
            "power_facility_query", # 电力设施查询
            "weather_query",        # 天气查询
            "poi_search",           # POI搜索
        ],
        
        # 4. 通信保障Agent：基站状态检测、距离测量、实时路损分析、地图导航
        "communication_support": [
            "time_query",           # 获取时间
            "knowledge_search",     # 知识检索（必须）
            "web_search",           # 网络搜索
            "base_station_status",  # 基站状态检测
            "distance_measurement", # 距离测量
            "road_loss_analysis",   # 实时路损分析
            "map_navigation",       # 地图导航
        ],
        
        # 5. 资源调度Agent：物资库存、车辆调度、电力设施查询、位置、搜索附近医院/消防站
        "resource_scheduling": [
            "time_query",           # 获取时间
            "knowledge_search",     # 知识检索（必须）
            "material_inventory",   # 物资库存
            "vehicle_dispatch",     # 车辆调度
            "power_facility_query", # 电力设施查询
            "geocoding",            # 位置（地理编码）
            "facility_search",      # 搜索附近医院/消防站
            "poi_search",           # POI搜索
            "route_planning",       # 路径规划
        ],
        
        # 6. 医疗救援Agent：医疗资源查询、生命体征检测、搜索附近医院
        "medical_rescue": [
            "time_query",           # 获取时间
            "knowledge_search",     # 知识检索（必须）
            "medical_resource_query",  # 医疗资源查询
            "vital_signs_monitor",  # 生命体征检测
            "facility_search",      # 搜索附近医院
            "poi_search",           # POI搜索
            "route_planning",       # 路径规划
        ],
        
        # 7. 疏散引导Agent：实时路损分析、紧急通知发布、演化模拟、搜索附近避难所/医院
        "evacuation_guidance": [
            "time_query",           # 获取时间
            "knowledge_search",     # 知识检索（必须）
            "road_loss_analysis",   # 实时路损分析
            "notification_publish", # 紧急通知发布
            "evolution_simulation", # 演化模拟
            "facility_search",      # 搜索附近避难所/医院
            "poi_search",           # POI搜索
            "route_planning",       # 路径规划
        ],
        
        # 8. 路径规划Agent：路径规划、距离测量、实时路损分析、地图导航
        "path_planning": [
            "time_query",           # 获取时间
            "knowledge_search",     # 知识检索（必须）
            "route_planning",       # 路径规划
            "distance_measurement", # 距离测量
            "road_loss_analysis",   # 实时路损分析
            "map_navigation",       # 地图导航
            "poi_search",           # POI搜索
            "geocoding",            # 地理编码
        ],
        
        # 9. 总指挥Agent：通知发布、获取时间、辟谣工具
        "supervisor": [
            "time_query",           # 获取时间
            "knowledge_search",     # 知识检索（必须）
            "notification_publish", # 通知发布
            "rumor_refutation",     # 辟谣工具
            "web_search",           # 网络搜索
        ],
    }
    
    # 工具类映射表
    tool_classes = {
        # 基础工具
        "time_query": TimeQueryTool,
        "weather_query": WeatherQueryTool,
        "route_planning": RoutePlanningTool,
        "poi_search": POISearchTool,
        "geocoding": GeocodingTool,
        "web_search": WebSearchTool,
        "knowledge_search": KnowledgeSearchTool,
        # 应急救援专用工具
        "public_opinion_analysis": PublicOpinionAnalysisTool,
        "video_analysis": VideoAnalysisTool,
        "danger_zone_search": DangerZoneSearchTool,
        "signal_location": SignalLocationTool,
        "evolution_simulation": EvolutionSimulationTool,
        "power_facility_query": PowerFacilityQueryTool,
        "base_station_status": BaseStationStatusTool,
        "distance_measurement": DistanceMeasurementTool,
        "road_loss_analysis": RoadLossAnalysisTool,
        "map_navigation": MapNavigationTool,
        "material_inventory": MaterialInventoryTool,
        "vehicle_dispatch": VehicleDispatchTool,
        "medical_resource_query": MedicalResourceQueryTool,
        "vital_signs_monitor": VitalSignsMonitorTool,
        "notification_publish": NotificationPublishTool,
        "rumor_refutation": RumorRefutationTool,
        "facility_search": FacilitySearchTool,
        "epicenter_location": EpicenterLocationTool,  # 新增：震源定位工具
    }
    
    tool_names = tool_mapping.get(agent_type, ["time_query", "knowledge_search"])
    return [tool_classes[name]() for name in tool_names]
