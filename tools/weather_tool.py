"""
天气查询工具
使用wttr.in API查询天气信息
API文档: https://github.com/chubin/wttr.in
"""
import requests
from typing import Any, Dict, Optional

from tools.base import BaseTool
from utils.logger_handler import logger


class WeatherTool(BaseTool):
    """天气查询工具"""
    
    name = "weather_tool"
    description = """
    天气查询工具，使用wttr.in API获取天气信息。
    
    功能：
    - 当前天气
    - 天气预报
    - 灾害天气预警
    
    输入格式:
    {
        "location": "城市名称或坐标",
        "format": "json" | "text",  # 可选，默认json
        "forecast": False  # 是否获取预报，可选
    }
    """
    
    def __init__(self):
        self.base_url = "https://wttr.in"
    
    def run(
        self,
        location: str,
        format: str = "json",
        forecast: bool = False,
        **kwargs
    ) -> Dict[str, Any]:
        """
        查询天气
        
        Args:
            location: 城市名称或坐标 (如: Beijing, 116.40,39.90)
            format: 返回格式 (json/text)
            forecast: 是否获取预报
        
        Returns:
            天气信息
        """
        try:
            logger.info(f"[WeatherTool] 查询天气: {location}")
            
            if format == "json":
                return self._get_json_weather(location, forecast)
            else:
                return self._get_text_weather(location, forecast)
                
        except Exception as e:
            logger.error(f"[WeatherTool] 查询失败: {str(e)}", exc_info=True)
            return self._error(f"查询失败: {str(e)}")
    
    def _get_json_weather(self, location: str, forecast: bool = False) -> Dict[str, Any]:
        """
        获取JSON格式天气
        """
        url = f"{self.base_url}/{location}"
        params = {
            "format": "j1",  # JSON格式
            "lang": "zh"
        }
        
        if forecast:
            params["forecast"] = ""
        
        response = requests.get(url, params=params, timeout=10)
        
        if response.status_code != 200:
            return self._error(f"API请求失败: {response.status_code}")
        
        data = response.json()
        
        # 解析当前天气
        current = data.get("current_condition", [{}])[0]
        
        # 解析天气预警
        alerts = data.get("weather", [{}])[0].get("hourly", [])
        alert_info = []
        for hour in alerts:
            if hour.get("chanceofrain", "0") != "0" and int(hour.get("chanceofrain", 0)) > 50:
                alert_info.append({
                    "time": hour.get("time"),
                    "type": "rain",
                    "chance": hour.get("chanceofrain")
                })
        
        result = {
            "location": location,
            "current": {
                "temp_C": current.get("temp_C"),
                "temp_F": current.get("temp_F"),
                "feels_like_C": current.get("FeelsLikeC"),
                "humidity": current.get("humidity"),
                "weather": current.get("weatherDesc", [{}])[0].get("value"),
                "wind_speed": current.get("windspeedKmph"),
                "wind_dir": current.get("winddir16Point"),
                "visibility": current.get("visibility"),
                "pressure": current.get("pressure"),
                "cloud_cover": current.get("cloudcover"),
                "uv_index": current.get("uvIndex"),
            },
            "alerts": alert_info if alert_info else None,
            "forecast": None
        }
        
        # 添加预报信息
        if forecast and "weather" in data:
            result["forecast"] = [
                {
                    "date": day.get("date"),
                    "max_temp_C": day.get("maxtempC"),
                    "min_temp_C": day.get("mintempC"),
                    "avg_temp_C": day.get("avgtempC"),
                    "weather": day.get("hourly", [{}])[0].get("weatherDesc", [{}])[0].get("value")
                }
                for day in data.get("weather", [])[:3]  # 最多3天预报
            ]
        
        return self._success(result)
    
    def _get_text_weather(self, location: str, forecast: bool = False) -> Dict[str, Any]:
        """
        获取文本格式天气
        """
        url = f"{self.base_url}/{location}"
        params = {
            "lang": "zh"
        }
        
        if forecast:
            params["forecast"] = ""
        else:
            params["format"] = "3"  # 简洁格式
        
        response = requests.get(url, params=params, timeout=10)
        
        if response.status_code != 200:
            return self._error(f"API请求失败: {response.status_code}")
        
        return self._success({
            "location": location,
            "text": response.text.strip(),
            "format": "text"
        })
    
    def check_hazardous_weather(self, location: str) -> Dict[str, Any]:
        """
        检查是否有灾害性天气
        
        Args:
            location: 城市名称
        
        Returns:
            灾害天气检测结果
        """
        result = self.run(location, format="json")
        
        if not result.get("success"):
            return result
        
        weather_data = result.get("data", {})
        current = weather_data.get("current", {})
        
        hazards = []
        
        # 检查高温
        temp_c = int(current.get("temp_C", 0))
        if temp_c >= 35:
            hazards.append({
                "type": "高温",
                "level": "严重" if temp_c >= 40 else "较重",
                "value": f"{temp_c}°C",
                "advice": "注意防暑降温，避免户外作业"
            })
        elif temp_c >= 30:
            hazards.append({
                "type": "高温",
                "level": "一般",
                "value": f"{temp_c}°C",
                "advice": "注意防暑"
            })
        
        # 检查低温
        if temp_c <= -10:
            hazards.append({
                "type": "低温",
                "level": "严重" if temp_c <= -20 else "较重",
                "value": f"{temp_c}°C",
                "advice": "注意防寒保暖，防止冻伤"
            })
        
        # 检查风力
        wind_speed = int(current.get("wind_speed", 0))
        if wind_speed >= 50:
            hazards.append({
                "type": "大风",
                "level": "严重" if wind_speed >= 80 else "较重",
                "value": f"{wind_speed}km/h",
                "advice": "注意防风，避免户外活动"
            })
        
        # 检查能见度
        visibility = int(current.get("visibility", 100))
        if visibility <= 1:
            hazards.append({
                "type": "低能见度",
                "level": "严重",
                "value": f"{visibility}km",
                "advice": "注意交通安全，谨慎驾驶"
            })
        
        # 检查天气状况
        weather = current.get("weather", "").lower()
        if any(w in weather for w in ["暴", "大雨", "大雪", "雷"]):
            hazards.append({
                "type": "恶劣天气",
                "level": "严重",
                "value": weather,
                "advice": "注意防范，减少外出"
            })
        
        return self._success({
            "location": location,
            "current_weather": current.get("weather"),
            "has_hazard": len(hazards) > 0,
            "hazards": hazards
        })
