import hashlib
import json
import math
import re
from urllib.parse import urlsplit

import requests
from model.factory import build_chat, build_embedding
from utils.config_handler import load_rag_config,save_rag_config
from utils.model_profiles import CLOUD_PROVIDERS,cloud_key,encoder,merged,save_secret,secret_ref,service_secret
from webconsole.admin.accounts import database
from utils.knowledge_options import DEFAULTS,options as knowledge_options
from utils.agent_profiles import ROLE_NAMES,INSTRUCTION_LIMIT


# Expose the same bounds in the form and at the write boundary.
KNOWLEDGE_LIMITS = {
    "chunk_chars": (128, 1200), "query_top_k": (1, 20), "top_k": (1, 20),
    "vector_min_score": (0.01, 1), "max_paths": (0, 10), "embedding_batch": (1, 10),
}


def apply_knowledge(data):
    values=data.get("values")
    if not isinstance(values,dict) or set(values)!=set(DEFAULTS):
        raise ValueError("知识库参数不完整，请刷新后再保存")
    if values["chunk_mode"] not in ("sentence","fixed"):
        raise ValueError("请选择有效的分块方式")
    for key,(low,high) in KNOWLEDGE_LIMITS.items():
        value=values[key]
        allowed=(int,float) if key=="vector_min_score" else (int,)
        if type(value) not in allowed or not low<=value<=high:
            raise ValueError("参数超出允许范围，请检查后再保存")
    with database():
        cfg=load_rag_config()
        if revision(cfg)!=data.get("revision"):raise ValueError("配置已更新，请刷新后再保存")
        cfg["knowledge"]={**cfg["knowledge"],**values}
        save_rag_config(cfg)
    return {"message":"知识库配置已保存"}


def revision(cfg):
    return hashlib.sha256(json.dumps(cfg,sort_keys=True,ensure_ascii=False).encode()).hexdigest()


def apply_agent(data):
    role=data.get("role")
    if not isinstance(role,str) or role not in ROLE_NAMES:
        raise ValueError("请选择有效岗位")
    values={}
    for key in ("focus","report"):
        value=data.get(key)
        if not isinstance(value,str) or len(value)>INSTRUCTION_LIMIT:
            raise ValueError(f"每项岗位要求最多 {INSTRUCTION_LIMIT} 字")
        if value.strip():values[key]=value.strip()
    with database():
        cfg=load_rag_config()
        if revision(cfg)!=data.get("revision"):raise ValueError("配置已更新，请刷新后再保存")
        profiles=cfg.setdefault("agent_instructions",{})
        if values:profiles[role]=values
        else:profiles.pop(role,None)
        if not profiles:cfg.pop("agent_instructions")
        save_rag_config(cfg)
    return {"message":ROLE_NAMES[role]+"配置已保存，下轮研判生效"}


def provider_options(kind):
    options = {"ollama": {"label": "Ollama 本地服务"}}
    if kind == "embedding":
        options = {"local_bge": {"label": "内置中文 BGE"}, **options}
    for name, service in CLOUD_PROVIDERS.items():
        examples = service.chat_examples if kind == "chat" else service.embedding_examples
        if examples:
            options[name] = {"label": service.label, "models": examples, "envKey": service.env_key}
    return options

def public():
    c=load_rag_config();o=c["ollama"];cp=c.get("chat_provider","dashscope");ep=c["embedding_provider"]
    options = {kind: provider_options(kind) for kind in ("chat", "embedding")}
    for kind, entries in options.items():
        for name, entry in entries.items():
            if name in CLOUD_PROVIDERS:
                entry["keySet"] = bool(secret_ref(c, kind, name) or service_secret(entry["envKey"]))
    return dict(revision=revision(c),providers=options,
        agents={key:dict(name=name,**c.get("agent_instructions",{}).get(key,{})) for key,name in ROLE_NAMES.items()},
        agent_text_limit=INSTRUCTION_LIMIT,knowledge=dict(
        values=knowledge_options(c),
        limits=KNOWLEDGE_LIMITS,defaults=DEFAULTS),
        chat=dict(provider=cp,model=o["model"] if cp=="ollama" else c["chat_model_name"],
                  endpoint=o["base_url"],context=o["num_ctx"],budget=o["num_predict"],keySet=options["chat"][cp].get("keySet",False)),
        embedding=dict(provider=ep,model="bge-small-zh-v1.5" if ep=="local_bge" else c["embedding_model_name"],
                       endpoint=c.get("embedding_base_url",o["base_url"]),keySet=options["embedding"][ep].get("keySet",False)))

def endpoint(value):
    p=urlsplit(str(value))
    if (p.scheme not in ("http","https") or p.hostname not in {"localhost","127.0.0.1","::1"} or
        p.username is not None or p.password is not None or p.path not in ("","/") or p.query or p.fragment or not p.port):
        raise ValueError("请输入本机 Ollama 地址，例如 http://127.0.0.1:11434")
    return value.rstrip("/")

def installed(address):
    with requests.Session() as client:
        client.trust_env=False
        r=client.get(endpoint(address)+"/api/tags",allow_redirects=False,timeout=5)
        if r.status_code!=200: raise ValueError("无法读取 Ollama 模型列表")
        return [{"name":m["name"],"digest":m.get("digest","")} for m in r.json()["models"]]

def prepare(c,kind,data):
    provider=data.get("provider")
    if not isinstance(provider,str) or provider not in provider_options(kind):
        raise ValueError("不支持的提供方")
    name=data.get("model","")
    if not isinstance(name,str) or not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9/:._-]{0,159}",name):
        raise ValueError("请输入有效模型 ID")
    update={}
    if provider=="ollama":
        address=endpoint(data.get("endpoint"))
        tags=installed(address)
        tag=next((m for m in tags if m["name"] in (name,name+":latest")),None)
        if not tag:raise ValueError("此模型尚未在该 Ollama 实例中安装")
        name=tag["name"]
    if kind=="chat":
        update.update(chat_provider=provider,unified_chat=True)
        if provider=="ollama":
            ctx=data.get("context");budget=data.get("budget")
            if type(ctx)!=int or type(budget)!=int or not 512<=ctx<=262144 or not 1<=budget<ctx:
                raise ValueError("上下文范围为 512–262144，生成上限须小于上下文")
            update["ollama"]={**c["ollama"],"model":name,"base_url":address,"num_ctx":ctx,"num_predict":budget}
        else:update["chat_model_name"]=name
    else:
        update["embedding_provider"]=provider
        if provider=="local_bge" and name!="bge-small-zh-v1.5":raise ValueError("内置模型为 bge-small-zh-v1.5")
        if provider!="local_bge":update["embedding_model_name"]=name
        if provider=="ollama":update.update(embedding_base_url=address,embedding_digest=tag["digest"])
    return update

def apply(data,activate):
    try:return _apply(data,activate)
    except Exception as exc:
        # Keep provider payloads, headers, query URLs and credentials out of HTTP errors.
        if type(exc) is ValueError and exc.__traceback__:
            tail=exc.__traceback__
            while tail.tb_next:tail=tail.tb_next
            if tail.tb_frame.f_globals.get("__name__")==__name__:raise
        msg=str(exc).lower()
        if "out of memory" in msg or "bad_alloc" in msg:reason="模型加载内存不足，请降低上下文长度或改用较小模型"
        elif "401" in msg or "403" in msg:reason="服务拒绝认证，请核对密钥和模型权限"
        elif "timeout" in msg or "timed out" in msg:reason="服务响应超时，请稍后重试"
        elif "arrearage" in msg:reason="云服务账户计费状态异常"
        else:reason="验证失败，请检查模型服务、模型类型与索引文件"
        raise ValueError(reason) from None

def _apply(data,activate):
    kind=data.get("kind")
    if kind not in ("chat","embedding"):raise ValueError("无效配置类型")
    c=load_rag_config()
    if activate and data.get("revision")!=revision(c):raise ValueError("配置已更新，请刷新后再保存")
    update=prepare(c,kind,data);candidate=merged(c,update)
    secret=data.get("key","")
    if not isinstance(secret,str) or len(secret)>2048:raise ValueError("无效密钥")
    provider=candidate["chat_provider" if kind=="chat" else "embedding_provider"]
    if provider not in CLOUD_PROVIDERS:
        secret=""
    elif not (secret or cloud_key(candidate,kind)):
        raise ValueError(f"请填写{CLOUD_PROVIDERS[provider].label} API Key")
    if kind=="chat":
        msg=build_chat(candidate,secret=secret,timeout=120).invoke("请只回答 OK。")
        if not isinstance(msg.content,str) or not msg.content.strip():raise ValueError("模型未返回可见正文，请检查模型与生成上限")
        result={"message":"聊天模型已返回有效正文"}
    else:
        model=build_embedding(candidate,secret)
        q=model.embed_query("应急预案检索"); v=model.embed_documents(["应急物资清单"])[0]
        if (not q or len(q)!=len(v) or not all(math.isfinite(x) for x in q+v)
                or not any(q) or not any(v)):raise ValueError("查询向量与文档向量无效或维度不一致")
        result={"message":f"向量模型可用，输出 {len(q)} 维"}
        if activate and encoder(candidate)!=encoder(c):
            from rag.vector_store import VectorStoreService
            store=VectorStoreService(candidate,model);store.load_document()
            if not store.similarity_search("应急预案",k=1):raise ValueError("新索引未检索到文档，仍使用原配置")
            result["message"]+="；独立知识库索引已建好并查通"
    if activate:
        with database():
            if revision(load_rag_config())!=revision(c):raise ValueError("验证期间配置已改变，请刷新")
            if secret:candidate[f"{kind}_{provider}_secret_ref"]=save_secret(secret)
            save_rag_config(candidate)
        result["message"]+="；配置已启用"
    return result
