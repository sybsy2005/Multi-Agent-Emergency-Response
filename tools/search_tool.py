"""
DuckDuckGo搜索工具
提供网络搜索功能
"""
from typing import Any, Dict

from tools.base import BaseTool
from utils.logger_handler import logger


class DuckDuckGoSearchTool(BaseTool):
    """DuckDuckGo搜索工具"""
    
    name = "duckduckgo_search"
    description = """
    DuckDuckGo网络搜索工具，用于搜索互联网上的信息。
    
    适用场景：
    - 查询最新新闻资讯
    - 搜索灾害相关信息
    - 查询应急资源信息
    - 获取实时动态
    """
    
    def __init__(self, timeout: int = 10):
        self.timeout = timeout
        self._search_tool = None
    
    def _get_search_tool(self):
        """延迟初始化搜索工具"""
        if self._search_tool is None:
            try:
                from langchain_community.tools import DuckDuckGoSearchRun
                self._search_tool = DuckDuckGoSearchRun()
            except Exception as e:
                logger.warning(f"[DuckDuckGo] 初始化失败: {str(e)}")
        return self._search_tool
    
    def run(self, query: str, **kwargs) -> Dict[str, Any]:
        """
        执行搜索
        
        Args:
            query: 搜索关键词
        
        Returns:
            搜索结果
        """
        try:
            logger.info(f"[DuckDuckGo] 执行搜索: {query}")
            
            search_tool = self._get_search_tool()
            if search_tool is None:
                return self._error("搜索工具初始化失败，请检查网络连接")
            
            # 设置超时
            import socket
            old_timeout = socket.getdefaulttimeout()
            socket.setdefaulttimeout(self.timeout)
            
            try:
                result = search_tool.invoke(query)
            finally:
                socket.setdefaulttimeout(old_timeout)
            
            return self._success({
                "query": query,
                "result": result,
                "source": "DuckDuckGo"
            })
            
        except Exception as e:
            error_msg = str(e)
            logger.warning(f"[DuckDuckGo] 搜索失败: {error_msg}")
            
            # 友好的错误提示
            if "timeout" in error_msg.lower() or "timed out" in error_msg.lower():
                return self._error("网络连接超时，请检查网络或稍后重试")
            elif "connection" in error_msg.lower():
                return self._error("网络连接失败，请检查网络设置")
            else:
                return self._error(f"搜索失败: {error_msg}")
