"""Milvus vector index; only verified content-addressed keys are published on graph passages."""
import atexit
from contextlib import contextmanager
from functools import lru_cache
import hashlib
import json
import os
from urllib.parse import urlsplit

import numpy as np
from pymilvus import DataType, MilvusClient
from pymilvus.exceptions import MilvusException
from utils.config_handler import CONFIG_DIR, load_yaml, rag_conf
from utils.model_profiles import service_secret

milvus_conf = load_yaml(CONFIG_DIR / "milvus.yml")


class VectorStoreError(ValueError):
    pass


def collection(encoder):
    settings=rag_conf["knowledge"]
    scope=[os.getenv("MILVUS_NAMESPACE",milvus_conf["namespace"]),
           os.getenv("NEO4J_DATABASE",settings["neo4j"]["database"]),
           os.getenv("NEO4J_KB_SPACE",settings["neo4j"]["space"]),encoder]
    return "rescue_"+hashlib.sha256(json.dumps(scope,ensure_ascii=False).encode()).hexdigest()[:32]


def receipt_field(encoder):
    return "mv_"+collection(encoder)


def vector_key(pid,blob):
    return hashlib.sha256(pid.encode()+b"\0"+blob).hexdigest()


def uri():
    return os.getenv("MILVUS_URI",milvus_conf["uri"])


def client():
    return _connect(uri(),service_secret("MILVUS_TOKEN"))


@lru_cache(maxsize=1)
def _connect(endpoint,token):
    target=urlsplit(endpoint)
    if target.scheme not in {"http","https"} or not target.hostname or target.username or target.password:
        raise VectorStoreError("请检查 config/milvus.yml 中的服务地址，认证信息单独填写")
    instance=MilvusClient(uri=endpoint,token=token,timeout=5)
    atexit.register(instance.close)
    return instance


@contextmanager
def connection():
    try:
        yield client()
    except (MilvusException,OSError,TimeoutError) as exc:
        raise VectorStoreError(f"Milvus 操作失败（{type(exc).__name__}），请检查服务、连接和集合权限") from None


def check():
    with connection() as c:
        c.list_collections(timeout=5)
    return {"service":"Milvus","connected":True}


def ensure_collection(c,name,dim):
    if not c.has_collection(name,timeout=5):
        schema=c.create_schema(auto_id=False,enable_dynamic_field=False)
        schema.add_field("key",DataType.VARCHAR,is_primary=True,max_length=64)
        schema.add_field("passage_id",DataType.VARCHAR,max_length=128)
        schema.add_field("embedding",DataType.FLOAT_VECTOR,dim=dim)
        index=c.prepare_index_params()
        index.add_index(field_name="embedding",index_type="FLAT",metric_type="COSINE")
        c.create_collection(name,schema=schema,index_params=index,consistency_level="Strong",timeout=60)
    fields=c.describe_collection(name,timeout=10)["fields"]
    field=next((f for f in fields if f["name"]=="embedding"),{})
    if int(field.get("params",{}).get("dim",0))!=dim:
        raise VectorStoreError("Milvus 集合维度与编码器不符")


def read_batch(c,name,keys,fields):
    c.load_collection(name,timeout=30)
    return c.get(name,ids=keys,output_fields=fields,consistency_level="Strong",timeout=30)


def checked_rows(encoder,rows,*,write):
    """Verify every float32 and passage ID before returning publishable receipts."""
    if not rows:return []
    name=collection(encoder)
    with connection() as c:
        if write:ensure_collection(c,name,len(rows[0][1])//4)
        receipts=[]
        for start in range(0,len(rows),128):
            batch=rows[start:start+128]
            expected={vector_key(pid,blob):(pid,blob) for pid,blob in batch}
            if write:
                payload=[dict(key=key,passage_id=pid,embedding=np.frombuffer(blob,dtype=np.float32).tolist())
                         for key,(pid,blob) in expected.items()]
                c.upsert(name,data=payload,timeout=60)
            actual={r["key"]:(r["passage_id"],np.asarray(r["embedding"],dtype=np.float32).tobytes())
                    for r in read_batch(c,name,list(expected),["key","passage_id","embedding"])}
            if actual!=expected:raise VectorStoreError("Milvus 片段、维度或向量值校验失败")
            receipts.extend(dict(id=pid,key=key) for key,(pid,_) in expected.items())
        if write:c.flush(name,timeout=60)
    return receipts


def similarities(encoder,keys,query,limit):
    """Search only the immutable vector keys visible in this Neo4j read snapshot."""
    if not keys:return {}
    name=collection(encoder);scores={}
    with connection() as c:
        c.load_collection(name,timeout=30)
        for start in range(0,len(keys),256):
            group=keys[start:start+256]
            hits=c.search(name,data=[query.tolist()],anns_field="embedding",
                          filter="key in "+json.dumps(group),limit=min(limit,len(group)),output_fields=["key"],
                          search_params={"metric_type":"COSINE"},consistency_level="Strong",timeout=30)[0]
            scores.update((h["entity"]["key"],float(h["distance"])) for h in hits)
    return scores
