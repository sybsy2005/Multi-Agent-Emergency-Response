"""
工具模块 - 提供各种API工具
"""
# 原始工具类（内部使用，被 langchain_tools.py 调用）
from tools.amap_tool import AmapTool
from tools.search_tool import DuckDuckGoSearchTool
from tools.weather_tool import WeatherTool
from tools.rag_tool import RAGTool

# LangChain格式工具（供LLM自动调用）
from tools.langchain_tools import (
    TimeQueryTool,
    WeatherQueryTool,
    RoutePlanningTool,
    POISearchTool,
    GeocodingTool,
    WebSearchTool,
    KnowledgeSearchTool,
    get_all_tools,
    get_tools_by_category,
    get_tools_for_agent,
    clear_tool_cache,
)

# 应急救援专用工具
from tools.emergency_tools import (
    # 工具缓存
    ToolCache,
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
    get_emergency_tools,
)

__all__ = [
    # LangChain工具类（推荐使用）
    "TimeQueryTool",
    "WeatherQueryTool",
    "RoutePlanningTool",
    "POISearchTool",
    "GeocodingTool",
    "WebSearchTool",
    "KnowledgeSearchTool",
    # 工具获取函数
    "get_all_tools",
    "get_tools_by_category",
    "get_tools_for_agent",
    "clear_tool_cache",
    # 原始工具类（内部使用）
    "AmapTool",
    "DuckDuckGoSearchTool",
    "WeatherTool",
    "RAGTool",
    # 工具缓存
    "ToolCache",
    # 应急救援专用工具
    "PublicOpinionAnalysisTool",
    "VideoAnalysisTool",
    "DangerZoneSearchTool",
    "SignalLocationTool",
    "EvolutionSimulationTool",
    "PowerFacilityQueryTool",
    "BaseStationStatusTool",
    "DistanceMeasurementTool",
    "RoadLossAnalysisTool",
    "MapNavigationTool",
    "MaterialInventoryTool",
    "VehicleDispatchTool",
    "MedicalResourceQueryTool",
    "VitalSignsMonitorTool",
    "NotificationPublishTool",
    "RumorRefutationTool",
    "FacilitySearchTool",
    "get_emergency_tools",
]
