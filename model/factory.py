from abc import ABC, abstractmethod
from functools import lru_cache
from typing import Optional
from pathlib import Path

from langchain_community.chat_models import ChatTongyi
from langchain_community.embeddings import DashScopeEmbeddings
from langchain_core.language_models import BaseChatModel
from langchain_core.embeddings import Embeddings
from utils.config_handler import rag_conf, agent_conf, load_rag_config
from utils.model_profiles import CLOUD_PROVIDERS, cloud_key
from utils.logger_handler import logger

# 默认模型名称
CHAT_PROVIDER = rag_conf.get("chat_provider", "dashscope")
DEFAULT_CHAT_MODEL = (rag_conf["ollama"]["model"] if CHAT_PROVIDER == "ollama"
                      else rag_conf.get("chat_model_name", "qwen3-max"))
DEFAULT_EMBEDDING_MODEL = rag_conf.get("embedding_model_name", "text-embedding-v4")


def build_chat(cfg, name=None, secret=None, timeout=600):
    provider=cfg.get("chat_provider","dashscope")
    if provider=="ollama":
        from langchain_ollama import ChatOllama
        o=cfg["ollama"]
        return ChatOllama(model=name or o["model"],base_url=o["base_url"],num_ctx=o["num_ctx"],
                          num_predict=o["num_predict"],temperature=0.2,reasoning=False,
                          client_kwargs={"timeout":timeout,"trust_env":False})
    if provider=="dashscope":
        return ChatTongyi(model=name or cfg["chat_model_name"],api_key=secret or cloud_key(cfg))
    if provider in CLOUD_PROVIDERS:
        from langchain_openai import ChatOpenAI
        key = secret or cloud_key(cfg)
        if not key:
            raise ValueError(f"请配置 {CLOUD_PROVIDERS[provider].label} API Key")
        return ChatOpenAI(model=name or cfg["chat_model_name"], base_url=CLOUD_PROVIDERS[provider].base_url,
                          api_key=key, timeout=timeout, use_responses_api=False)
    raise ValueError("不支持的聊天模型提供方")


def build_embedding(cfg,secret=None):
    provider=cfg.get("embedding_provider","dashscope")
    if provider=="local_bge":
        from model.local_bge import LocalBGE
        return LocalBGE(Path(__file__).resolve().parents[1]/"models"/"bge-small-zh-v1.5")
    if provider=="ollama":
        from langchain_ollama import OllamaEmbeddings
        return OllamaEmbeddings(model=cfg["embedding_model_name"],base_url=cfg["embedding_base_url"],
                                client_kwargs={"timeout":120,"trust_env":False})
    if provider=="dashscope":
        return DashScopeEmbeddings(model=cfg["embedding_model_name"],dashscope_api_key=secret or cloud_key(cfg,"embedding"))
    service = CLOUD_PROVIDERS.get(provider)
    if service and service.embedding_examples:
        from langchain_openai import OpenAIEmbeddings
        key = secret or cloud_key(cfg, "embedding")
        if not key:
            raise ValueError(f"请配置 {service.label} API Key")
        return OpenAIEmbeddings(model=cfg["embedding_model_name"], base_url=service.base_url, api_key=key,
                                check_embedding_ctx_length=False, chunk_size=16, timeout=120,
                                model_kwargs={"encoding_format": "float"})
    raise ValueError("不支持的向量模型提供方")


def create_chat_model(model_name=None):
    return build_chat(rag_conf,model_name)


def refresh_models():
    """Adopt a committed profile at the beginning of a new workflow or worker job."""
    global CHAT_PROVIDER,DEFAULT_CHAT_MODEL,DEFAULT_EMBEDDING_MODEL
    cfg=load_rag_config()
    if cfg==rag_conf:
        return
    tuning={"knowledge","agent_instructions"}
    model_changed=any(rag_conf.get(k)!=cfg.get(k) for k in (cfg.keys()|rag_conf.keys())-tuning)
    obsolete=set(rag_conf)-set(cfg)
    rag_conf.update(cfg)
    for key in obsolete:rag_conf.pop(key,None)
    if not model_changed:return
    CHAT_PROVIDER=cfg.get("chat_provider","dashscope")
    DEFAULT_CHAT_MODEL=cfg["ollama"]["model"] if CHAT_PROVIDER=="ollama" else cfg["chat_model_name"]
    DEFAULT_EMBEDDING_MODEL=cfg["embedding_model_name"]
    get_chat_model.cache_clear()
    get_embed_model.cache_clear()
    from graph.nodes import _agent_instances
    _agent_instances.clear()


def get_model_for_agent(agent_name: str) -> Optional[BaseChatModel]:
    """
    根据Agent名称获取对应的模型
    
    Args:
        agent_name: Agent名称，如 disaster_perception, supervisor 等
    
    Returns:
        该Agent对应的聊天模型实例
    """
    # 从配置中获取模型映射
    if CHAT_PROVIDER != "dashscope" or rag_conf.get("unified_chat"):
        return get_chat_model()
    model_mapping = agent_conf.get("model_mapping", {})
    model_name = model_mapping.get(agent_name)
    
    if model_name:
        logger.info(f"[ModelFactory] Agent '{agent_name}' 使用自定义模型: {model_name}")
        return create_chat_model(model_name)
    
    # 使用默认模型
    return create_chat_model(DEFAULT_CHAT_MODEL)


class BaseModelFactory(ABC):
    @abstractmethod
    def generator(self)->Optional[Embeddings | BaseChatModel]:
        pass


class ChatModelFactory(BaseModelFactory):
    def generator(self)->Optional[Embeddings | BaseChatModel]:
        return create_chat_model(DEFAULT_CHAT_MODEL)


class EmbeddingsFactory(BaseModelFactory):
    def generator(self) ->Optional[Embeddings | BaseChatModel]:
        return build_embedding(rag_conf)


# Delay credential validation until an online feature actually needs its client.
@lru_cache(maxsize=1)
def get_chat_model():
    return ChatModelFactory().generator()


@lru_cache(maxsize=1)
def get_embed_model():
    return EmbeddingsFactory().generator()


def __getattr__(name):
    if name == "chat_model":
        return get_chat_model()
    if name == "embed_model":
        return get_embed_model()
    raise AttributeError(name)
