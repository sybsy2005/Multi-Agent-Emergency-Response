"""
基础工具类定义
"""
from abc import ABC, abstractmethod
from typing import Any, Dict, Optional


class BaseTool(ABC):
    """所有工具的基类"""
    
    name: str = "base_tool"
    description: str = "基础工具"
    
    @abstractmethod
    def run(self, *args, **kwargs) -> Dict[str, Any]:
        """
        执行工具
        Returns:
            执行结果字典，包含 success, data, error 等字段
        """
        pass
    
    def _success(self, data: Any) -> Dict[str, Any]:
        """返回成功结果"""
        return {
            "success": True,
            "data": data,
            "error": None
        }
    
    def _error(self, error_msg: str) -> Dict[str, Any]:
        """返回失败结果"""
        return {
            "success": False,
            "data": None,
            "error": error_msg
        }
