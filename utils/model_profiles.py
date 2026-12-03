"""Model providers, encoder identity and encrypted service credentials."""
import hashlib
import json
import os
from pathlib import Path
import re
from dataclasses import dataclass
from functools import lru_cache
from uuid import uuid4

ROOT=Path(__file__).resolve().parents[1]
BGE="bge-small-zh-v1.5-int8:15b717c3:cls-l2"


@dataclass(frozen=True)
class CloudProvider:
    label: str
    env_key: str
    base_url: str | None
    chat_examples: tuple[str, ...]
    embedding_examples: tuple[str, ...] = ()


CLOUD_PROVIDERS = {
    "dashscope": CloudProvider("阿里云百炼", "DASHSCOPE_API_KEY", None, ("qwen-plus",), ("text-embedding-v4",)),
    "deepseek": CloudProvider("DeepSeek 官方", "DEEPSEEK_API_KEY", "https://api.deepseek.com/v1", ("deepseek-flash",)),
    "moonshot": CloudProvider("月之暗面（Kimi）", "MOONSHOT_API_KEY", "https://api.moonshot.cn/v1", ("kimi-k2.6",)),
    "zhipu": CloudProvider("智谱开放平台（GLM）", "ZHIPU_API_KEY", "https://open.bigmodel.cn/api/paas/v4", ("glm-5.3-flash",), ("embedding-3",)),
    "ark": CloudProvider("火山方舟（豆包）", "ARK_API_KEY", "https://ark.cn-beijing.volces.com/api/v3", ("doubao-seed-2-1-pro-260915",)),
    "siliconflow": CloudProvider("硅基流动（SiliconFlow）", "SILICONFLOW_API_KEY", "https://api.siliconflow.cn/v1", ("Qwen/Qwen3-8B",), ("BAAI/bge-m3",)),
}


def home():
    return Path(os.environ.get("EMERGENCY_CONSOLE_HOME",ROOT/".incident-local"/"console"))


def merged(base,extra):
    return {**base,**extra,"ollama":{**base.get("ollama",{}),**extra.get("ollama",{})}}


def encoder(cfg):
    provider=cfg.get("embedding_provider","dashscope")
    if provider=="local_bge":return BGE
    details=[provider,cfg["embedding_model_name"]]
    if provider=="ollama":details.extend([cfg["embedding_base_url"],cfg.get("embedding_digest","")])
    return provider+":"+hashlib.sha256(json.dumps(details).encode()).hexdigest()


def _dpapi(data,protect):
    if os.name!="nt":raise ValueError("此平台请使用对应服务商的 API Key 环境变量")
    # User-scope DPAPI via the Windows system library. Only ciphertext is persisted.
    import ctypes as ct
    from ctypes import wintypes
    class Blob(ct.Structure):
        _fields_=[("cbData",wintypes.DWORD),("pbData",ct.POINTER(ct.c_ubyte))]
    buf=(ct.c_ubyte*len(data)).from_buffer_copy(data);src=Blob(len(data),buf);dst=Blob()
    func=ct.windll.crypt32.CryptProtectData if protect else ct.windll.crypt32.CryptUnprotectData
    if not func(ct.byref(src),None,None,None,None,1,ct.byref(dst)):
        raise ValueError("Windows 用户凭据保护不可用")
    try:return ct.string_at(dst.pbData,dst.cbData)
    finally:ct.windll.kernel32.LocalFree(dst.pbData)


def save_secret(secret):
    key=uuid4().hex;directory=home()/"secrets";directory.mkdir(exist_ok=True,parents=True)
    (directory/key).write_bytes(_dpapi(secret.encode(),True))
    return key


@lru_cache(maxsize=8)
def _read_secret(directory,key):
    if not re.fullmatch("[0-9a-f]{32}",key):raise ValueError("无效密钥引用")
    return _dpapi((directory/"secrets"/key).read_bytes(),False).decode()


def service_secret(name):
    """An explicit process credential takes precedence over this workstation's encrypted copy."""
    if name in os.environ:
        return os.environ[name]
    path = home() / "secrets" / (name + ".dpapi")
    return _dpapi(path.read_bytes(), False).decode() if path.is_file() else ""


def secret_ref(cfg, kind, provider):
    ref = cfg.get(f"{kind}_{provider}_secret_ref")
    if provider == "dashscope" and not ref:
        ref = cfg.get(kind + "_secret_ref")  # Older profiles stored only Bailian credentials.
    return ref


def cloud_key(cfg,kind="chat",provider=None):
    provider = provider or cfg.get(kind + "_provider", "dashscope")
    service = CLOUD_PROVIDERS.get(provider)
    if service is None:
        return None
    ref = secret_ref(cfg, kind, provider)
    return _read_secret(home(),ref) if ref else service_secret(service.env_key)
