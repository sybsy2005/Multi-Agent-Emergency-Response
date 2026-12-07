"""
统一缓存管理模块
支持 Redis 和内存双模式缓存
"""
import os
import json
import hashlib
import time
from contextvars import ContextVar
from typing import Any, Dict, Optional
from functools import wraps

from utils.logger_handler import logger

tool_cache_trace=ContextVar("tool_cache_trace",default=None)


class CacheBackend:
    """缓存后端抽象基类"""
    def get(self, key: str) -> Optional[Any]:
        raise NotImplementedError
    
    def set(self, key: str, value: Any, ttl: int = 300) -> bool:
        raise NotImplementedError
    
    def delete(self, key: str) -> bool:
        raise NotImplementedError
    
    def clear(self) -> bool:
        raise NotImplementedError


class MemoryCacheBackend(CacheBackend):
    """内存缓存后端（默认）"""
    
    def __init__(self, default_ttl: int = 300):
        self._cache: Dict[str, Dict[str, Any]] = {}
        self._default_ttl = default_ttl
    
    def get(self, key: str) -> Optional[Any]:
        cached = self._cache.get(key)
        if cached:
            if time.time() - cached["timestamp"] < cached["ttl"]:
                return cached["data"]
            else:
                del self._cache[key]
        return None
    
    def set(self, key: str, value: Any, ttl: int = None) -> bool:
        self._cache[key] = {
            "data": value,
            "timestamp": time.time(),
            "ttl": ttl or self._default_ttl
        }
        return True
    
    def delete(self, key: str) -> bool:
        if key in self._cache:
            del self._cache[key]
        return True
    
    def clear(self) -> bool:
        self._cache.clear()
        return True


class RedisCacheBackend(CacheBackend):
    """Redis缓存后端"""
    
    def __init__(self, redis_url: str = None, default_ttl: int = 300, key_prefix: str = "tool_cache:"):
        self._redis = None
        self._default_ttl = default_ttl
        self._key_prefix = key_prefix
        self._connected = False
        
        # 尝试连接Redis
        try:
            import redis
            redis_url = redis_url or os.getenv("REDIS_URL", "redis://localhost:6379/0")
            self._redis = redis.from_url(redis_url, decode_responses=True)
            # 测试连接
            self._redis.ping()
            self._connected = True
            logger.info(f"[RedisCache] Redis连接成功: {redis_url}")
        except ImportError:
            logger.warning("[RedisCache] redis模块未安装，将使用内存缓存。请运行: pip install redis")
        except Exception as e:
            logger.warning(f"[RedisCache] Redis连接失败: {e}，将使用内存缓存")
    
    @property
    def available(self) -> bool:
        return self._connected and self._redis is not None
    
    def _make_key(self, key: str) -> str:
        return f"{self._key_prefix}{key}"
    
    def get(self, key: str) -> Optional[Any]:
        if not self.available:
            return None
        try:
            data = self._redis.get(self._make_key(key))
            if data:
                return json.loads(data)
        except Exception as e:
            logger.warning(f"[RedisCache] 获取缓存失败: {e}")
        return None
    
    def set(self, key: str, value: Any, ttl: int = None) -> bool:
        if not self.available:
            return False
        try:
            self._redis.setex(
                self._make_key(key),
                ttl or self._default_ttl,
                json.dumps(value, ensure_ascii=False)
            )
            return True
        except Exception as e:
            logger.warning(f"[RedisCache] 设置缓存失败: {e}")
            return False
    
    def delete(self, key: str) -> bool:
        if not self.available:
            return False
        try:
            self._redis.delete(self._make_key(key))
            return True
        except Exception as e:
            logger.warning(f"[RedisCache] 删除缓存失败: {e}")
            return False
    
    def clear(self) -> bool:
        if not self.available:
            return False
        try:
            # 删除所有以 prefix 开头的键
            keys = self._redis.keys(f"{self._key_prefix}*")
            if keys:
                self._redis.delete(*keys)
            return True
        except Exception as e:
            logger.warning(f"[RedisCache] 清空缓存失败: {e}")
            return False


class UnifiedCache:
    """
    统一缓存管理器
    支持自动降级：Redis不可用时自动使用内存缓存
    """
    _instance = None
    
    def __new__(cls, *args, **kwargs):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
    
    def __init__(self, use_redis: bool = True, default_ttl: int = 300):
        if hasattr(self, '_initialized') and self._initialized:
            return
        
        self._default_ttl = default_ttl
        self._memory_backend = MemoryCacheBackend(default_ttl)
        
        # 尝试使用Redis
        if use_redis:
            self._redis_backend = RedisCacheBackend(default_ttl=default_ttl)
            if self._redis_backend.available:
                self._primary_backend = self._redis_backend
                logger.info("[UnifiedCache] 使用Redis作为主缓存后端")
            else:
                self._primary_backend = self._memory_backend
                logger.info("[UnifiedCache] Redis不可用，使用内存缓存作为主缓存后端")
        else:
            self._redis_backend = None
            self._primary_backend = self._memory_backend
            logger.info("[UnifiedCache] 使用内存缓存作为主缓存后端")
        
        self._initialized = True
    
    @staticmethod
    def make_key(prefix: str, **kwargs) -> str:
        """生成缓存键"""
        sorted_params = json.dumps(kwargs, sort_keys=True, ensure_ascii=False, default=str)
        param_hash = hashlib.md5(sorted_params.encode()).hexdigest()
        return f"{prefix}:{param_hash}"
    
    def get(self, key: str) -> Optional[Any]:
        """获取缓存"""
        result = self._primary_backend.get(key)
        if result is not None:
            trace=tool_cache_trace.get()
            if trace is not None:trace["hit"]=True
            logger.debug(f"[UnifiedCache] 缓存命中: {key[:50]}...")
        return result
    
    def set(self, key: str, value: Any, ttl: int = None) -> bool:
        """设置缓存"""
        success = self._primary_backend.set(key, value, ttl or self._default_ttl)
        if success:
            logger.debug(f"[UnifiedCache] 缓存已设置: {key[:50]}... (TTL: {ttl or self._default_ttl}s)")
        return success
    
    def delete(self, key: str) -> bool:
        """删除缓存"""
        return self._primary_backend.delete(key)
    
    def clear(self) -> bool:
        """清空缓存"""
        success = self._primary_backend.clear()
        if self._redis_backend and self._redis_backend.available:
            self._redis_backend.clear()
        logger.info("[UnifiedCache] 缓存已清空")
        return success
    
    def get_stats(self) -> Dict[str, Any]:
        """获取缓存统计信息"""
        stats = {
            "backend": "redis" if self._redis_backend and self._redis_backend.available else "memory",
            "default_ttl": self._default_ttl
        }
        
        if isinstance(self._primary_backend, MemoryCacheBackend):
            stats["memory_cache_size"] = len(self._primary_backend._cache)
        
        return stats


# 全局缓存实例
_cache_instance: Optional[UnifiedCache] = None


def get_cache() -> UnifiedCache:
    """获取全局缓存实例"""
    global _cache_instance
    if _cache_instance is None:
        use_redis = os.getenv("USE_REDIS_CACHE", "false").lower() == "true"
        _cache_instance = UnifiedCache(use_redis=use_redis)
    return _cache_instance


def init_cache(use_redis: bool = None, redis_url: str = None, default_ttl: int = 300) -> UnifiedCache:
    """
    初始化全局缓存
    
    Args:
        use_redis: 是否使用Redis，None时自动检测
        redis_url: Redis连接URL
        default_ttl: 默认缓存时间（秒）
    """
    global _cache_instance
    
    if use_redis is None:
        use_redis = os.getenv("USE_REDIS_CACHE", "false").lower() == "true"
    
    if redis_url:
        os.environ["REDIS_URL"] = redis_url
    
    _cache_instance = UnifiedCache(use_redis=use_redis, default_ttl=default_ttl)
    return _cache_instance


# ==================== 工具缓存装饰器 ====================

def tool_cached(tool_name: str, ttl: int = 300):
    """
    工具调用缓存装饰器
    
    用法:
        @tool_cached("weather_query", ttl=600)
        def query_weather(location: str) -> dict:
            # 实际查询逻辑
            pass
    """
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            cache = get_cache()
            cache_key = cache.make_key(tool_name, args=args, kwargs=kwargs)
            
            # 尝试从缓存获取
            cached_result = cache.get(cache_key)
            if cached_result is not None:
                logger.info(f"[ToolCache] 工具缓存命中: {tool_name}")
                return cached_result
            
            # 执行实际调用
            result = func(*args, **kwargs)
            
            # 缓存结果
            cache.set(cache_key, result, ttl=ttl)
            
            return result
        return wrapper
    return decorator


# ==================== 兼容旧接口 ====================

class ToolCache:
    """
    兼容旧版本的ToolCache类
    内部使用UnifiedCache实现
    """
    _instance = None
    _cache: Dict = {}  # 兼容旧代码的类变量
    _ttl: int = 300
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
    
    @classmethod
    def _make_key(cls, tool_name: str, **kwargs) -> str:
        return get_cache().make_key(tool_name, **kwargs)
    
    @classmethod
    def get(cls, tool_name: str, **kwargs) -> Optional[Dict[str, Any]]:
        key = cls._make_key(tool_name, **kwargs)
        return get_cache().get(key)
    
    @classmethod
    def set(cls, tool_name: str, data: Dict[str, Any], **kwargs):
        key = cls._make_key(tool_name, **kwargs)
        get_cache().set(key, data, cls._ttl)
    
    @classmethod
    def clear(cls):
        get_cache().clear()
