"""
高德地图API工具
提供路径规划、POI搜索、地理编码等功能
API文档: https://lbs.amap.com/api/
"""
import random
import time
import requests
from typing import Any, Dict, List, Optional

from tools.base import BaseTool
from tools.observations import coordinate, route_evidence
from utils.logger_handler import logger
from utils.model_profiles import service_secret


def amap_json(url, *, params, timeout):
    """Retry transient per-second limits on read-only Amap requests."""
    for attempt in range(3):
        try:
            response = requests.get(url, params=params, timeout=timeout)
            if response.status_code == 429:
                result = {"status": "0", "info": "HTTP 429"}
            else:
                response.raise_for_status()
                result = response.json()
        except requests.RequestException as exc:
            # Provider exception strings can contain the request URL and key.
            raise ValueError(f"高德接口请求失败（{type(exc).__name__}）") from None
        limit = result.get("info", "")
        if limit not in {"HTTP 429", "CUQPS_HAS_EXCEEDED_THE_LIMIT", "CKQPS_HAS_EXCEEDED_THE_LIMIT"} or attempt == 2:
            return result
        delay = 2 ** attempt + random.uniform(0, 0.25)
        retry_after = response.headers.get("Retry-After")
        if retry_after:
            if not retry_after.isdigit() or int(retry_after) > 5:
                return result
            delay = max(delay, int(retry_after))
        logger.warning("[Amap] %s 限流，%.2f 秒后重试 (%d/2)", url.rsplit("/", 1)[-1], delay, attempt + 1)
        time.sleep(delay)


class AmapTool(BaseTool):
    """高德地图API工具"""
    
    name = "amap_tool"
    description = """
    高德地图工具，提供以下功能：
    1. 路径规划：计算两点之间的最优路线
    2. POI搜索：搜索附近的医院、消防站、避难所等
    3. 地理编码：地址转坐标、坐标转地址
    4. 距离测量：计算多点之间的距离
    
    输入格式:
    {
        "action": "route" | "poi" | "geo" | "distance",
        "params": {...}
    }
    """
    
    def __init__(self):
        self.api_key = service_secret("AMAP_API_KEY")
        if not self.api_key:
            logger.warning("[AmapTool] 未配置AMAP_API_KEY环境变量，部分功能可能受限")
        
        self.base_url = "https://restapi.amap.com/v3"
    
    def run(self, action: str, **kwargs) -> Dict[str, Any]:
        """
        执行高德地图API调用
        
        Args:
            action: 操作类型 (route/poi/geo/distance)
            **kwargs: 操作参数
        
        Returns:
            执行结果
        """
        if not self.api_key:
            return self._error("未配置高德地图API密钥，请设置AMAP_API_KEY环境变量")
        
        try:
            if action == "route":
                return self._route_planning(**kwargs)
            elif action == "poi":
                return self._poi_search(**kwargs)
            elif action == "geo":
                return self._geocoding(**kwargs)
            elif action == "distance":
                return self._distance(**kwargs)
            else:
                return self._error(f"不支持的操作类型: {action}")
        except Exception as e:
            logger.error(f"[AmapTool] 执行失败: {str(e)}", exc_info=True)
            return self._error(f"执行失败: {str(e)}")
    
    def _route_planning(
        self,
        origin: str,
        destination: str,
        strategy: int = 0,
        mode: str = "driving",
        **kwargs
    ) -> Dict[str, Any]:
        """
        路径规划
        
        Args:
            origin: 起点坐标 (经度,纬度)
            destination: 终点坐标 (经度,纬度)
            strategy: 路径策略 0-推荐 1-最快 2-最短 3-不走高速 4-躲避拥堵
        
        Returns:
            路径规划结果
        """
        if not coordinate(origin) or not coordinate(destination) or coordinate(origin) == coordinate(destination):
            return self._error("起终点必须是不同的有效坐标")
        if mode!="driving" or not strategy:
            from tools.amap_services import routes
            candidates=routes(origin,destination,mode)
            candidates=[p for p in candidates if route_evidence(origin,{"location":destination},
                        {"success":True,"data":p})["status"]=="map_candidate"]
            if candidates:
                return self._success({**candidates[0],"alternatives":candidates[1:]})
            return self._error("地图没有返回有效候选路线")
        url = f"{self.base_url}/direction/driving"
        params = {
            "key": self.api_key,
            "origin": origin,
            "destination": destination,
            "strategy": strategy,
            "extensions": "all"
        }
        
        result = amap_json(url, params=params, timeout=10)
        
        if result.get("status") != "1":
            return self._error(result.get("info", "路径规划失败"))
        
        route = result.get("route", {})
        paths = route.get("paths") or []
        if not paths:
            return self._error("地图没有返回候选路线")
        path = paths[0]
        evidence = route_evidence(origin, {"location":destination}, {"success":True, "data":path})
        if evidence["status"] != "map_candidate":
            return self._error(evidence["reason"])
        
        return self._success({
            "distance": path.get("distance"),  # 距离（米）
            "duration": path.get("duration"),  # 时间（秒）
            "strategy": path.get("strategy"),
            "tolls": path.get("tolls"),  # 过路费
            "steps": [
                {
                    "instruction": step.get("instruction"),
                    "road": step.get("road"),
                    "distance": step.get("distance"),
                    "duration": step.get("duration")
                }
                for step in path.get("steps", [])
            ]
        })
    
    def _poi_search(
        self,
        keywords: str,
        location: str,
        radius: int = 3000,
        poi_type: str = "",
        **kwargs
    ) -> Dict[str, Any]:
        """
        POI搜索
        
        Args:
            keywords: 搜索关键词
            location: 中心点坐标 (经度,纬度)
            radius: 搜索半径（米）
            poi_type: POI类型编码
        
        Returns:
            POI搜索结果
        """
        if not coordinate(location):
            return self._error("缺少有效的周边检索坐标")
        url = f"{self.base_url}/place/around"
        params = {
            "key": self.api_key,
            "keywords": keywords,
            "location": location,
            "radius": radius,
            "extensions": "all"
        }
        
        if poi_type:
            params["types"] = poi_type
        
        result = amap_json(url, params=params, timeout=10)
        
        if result.get("status") != "1":
            return self._error(result.get("info", "POI搜索失败"))
        
        pois = result.get("pois", [])
        
        return self._success({
            "count": len(pois),
            "pois": [
                {
                    "id": poi.get("id"),
                    "name": poi.get("name"),
                    "address": poi.get("address"),
                    "location": poi.get("location"),
                    "distance": poi.get("distance"),
                    "type": poi.get("type"),
                    "tel": poi.get("tel")
                }
                for poi in pois[:10]  # 最多返回10个结果
            ]
        })
    
    def geocode_candidates(self, address, city=None):
        params = {"key": self.api_key, "address": address}
        if city:
            params["city"] = city
        return amap_json(f"{self.base_url}/geocode/geo", params=params, timeout=8)

    def _geocoding(
        self,
        address: Optional[str] = None,
        location: Optional[str] = None,
        **kwargs
    ) -> Dict[str, Any]:
        """
        地理编码/逆地理编码
        
        Args:
            address: 地址字符串（地理编码）
            location: 坐标（逆地理编码）
        
        Returns:
            编码结果
        """
        if address:
            # 地理编码：地址 -> 坐标
            result = self.geocode_candidates(address)
            
            if result.get("status") != "1":
                return self._error(result.get("info", "地理编码失败"))
            
            geocodes = result.get("geocodes", [])
            return self._success({
                "address": address,
                "location": geocodes[0].get("location") if geocodes else None,
                "province": geocodes[0].get("province") if geocodes else None,
                "city": geocodes[0].get("city") if geocodes else None,
                "district": geocodes[0].get("district") if geocodes else None
            })
        
        elif location:
            # 逆地理编码：坐标 -> 地址
            url = f"{self.base_url}/geocode/regeo"
            params = {
                "key": self.api_key,
                "location": location
            }
            result = amap_json(url, params=params, timeout=10)
            
            if result.get("status") != "1":
                return self._error(result.get("info", "逆地理编码失败"))
            
            regeocode = result.get("regeocode", {})
            return self._success({
                "location": location,
                "formatted_address": regeocode.get("formatted_address"),
                "province": regeocode.get("addressComponent", {}).get("province"),
                "city": regeocode.get("addressComponent", {}).get("city"),
                "district": regeocode.get("addressComponent", {}).get("district")
            })
        
        else:
            return self._error("请提供address或location参数")
    
    def _distance(
        self,
        origins: str,
        destination: str,
        type: str = "0",
        **kwargs
    ) -> Dict[str, Any]:
        """
        距离测量
        
        Args:
            origins: 起点坐标（多个用|分隔）
            destination: 终点坐标
            type: 距离类型 0-直线距离 1-驾车距离 3-步行距离
        
        Returns:
            距离测量结果
        """
        url = f"{self.base_url}/distance"
        params = {
            "key": self.api_key,
            "origins": origins,
            "destination": destination,
            "type": type
        }
        
        result = amap_json(url, params=params, timeout=10)
        
        if result.get("status") != "1":
            return self._error(result.get("info", "距离测量失败"))
        
        results = result.get("results", [])
        return self._success({
            "results": [
                {
                    "origin": r.get("origin"),
                    "distance": r.get("distance"),
                    "duration": r.get("duration")
                }
                for r in results
            ]
        })


# 常用POI类型编码
POI_TYPES = {
    "医院": "090100",
    "急救中心": "090101",
    "消防局": "130100",
    "消防站": "130101",
    "避难场所": "190300",
    "应急避难场所": "190301",
    "公安局": "130200",
    "派出所": "130201",
    "地铁站": "150500",
    "公交站": "150700",
    "停车场": "150900",
}
