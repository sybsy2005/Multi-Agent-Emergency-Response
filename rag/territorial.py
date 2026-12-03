"""Immutable local BGE clause indexes; restrict scope and effective date before ranking."""
from datetime import date
import hashlib
import json
from functools import lru_cache
from pathlib import Path

import numpy as np
from psycopg.types.json import Jsonb
from incidents import store
from model.factory import get_embed_model
from utils.config_handler import rag_conf
from utils.model_profiles import BGE, encoder

ENCODER = BGE
TOPICS = {"route":"道路封闭、通行核实和绕行限制", "capacity":"安置点剩余容量与接收条件",
          "shortfall":"转移分配顺序和未安置人数处置"}


def build(manifest, catalog, *, stage_only=False):
    manifest=Path(manifest).resolve()
    entries=json.loads(manifest.read_text(encoding="utf-8"))
    rows=[]
    windows={}
    for e in entries:
        src=(manifest.parent/e["file"]).resolve()
        if not src.is_relative_to(manifest.parent):
            raise ValueError("来源文件必须在清单目录内。")
        raw=src.read_bytes()
        digest=hashlib.sha256(raw).hexdigest()
        start,end=date.fromisoformat(e["from"]),date.fromisoformat(e["until"])
        if start>=end or type(e["exercise"]) is not bool:
            raise ValueError("无效的适用期限或演练标记。")
        key=(e["jurisdiction"],e["hazard"],e["exercise"],e["code"])
        if any(start<b and a<end for a,b in windows.setdefault(key,[])):
            raise ValueError("同一预案在同一辖区的有效期重叠，请先解决版本冲突。")
        windows[key].append((start,end))
        seen=set()
        for i,line in enumerate(raw.decode("utf-8-sig").splitlines(),1):
            bits=line.strip().split(maxsplit=1)
            if not bits or bits[0] not in e["topics"]:
                continue
            section=bits[0];topic=e["topics"][section]
            if len(bits)!=2 or topic not in {*TOPICS,"directive_authority"} or section in seen:
                raise ValueError(f"条款 {section} 数据不完整或重复")
            seen.add(section)
            rows.append((e["code"],e["edition"],section,topic,e["jurisdiction"],e["hazard"],e["exercise"],
                         start,end,e["title"],e["issuer"],bits[1],e["file"],i,digest,e.get("rules",{}).get(section,{})))
        if seen!=set(e["topics"]) or not seen:
            raise ValueError(f"{e['file']} 条款编号无法完整回查")
    if not rows:
        raise ValueError("索引不能为空")
    identity=encoder(rag_conf)
    gen=hashlib.sha256((identity+json.dumps(sorted(rows),ensure_ascii=False,default=str)).encode()).hexdigest()
    with store.connect() as db:
        db.execute("SELECT pg_advisory_xact_lock(17400958)")
        if not db.execute("SELECT id FROM incident_ops.policy_generation WHERE id=%s",(gen,)).fetchone():
            model=get_embed_model()
            vectors=model.embed_documents([r[11] for r in rows])
            if np.ndim(vectors)!=2 or len(vectors)!=len(rows) or not len(vectors[0]) or not np.isfinite(vectors).all():
                raise ValueError("新索引向量不完整")
            db.execute("INSERT INTO incident_ops.policy_generation(id,encoder,clause_count) VALUES (%s,%s,%s)",
                       (gen,identity,len(rows)))
            with db.cursor() as cur:
                cur.executemany("INSERT INTO incident_ops.policy_clause VALUES ("+",".join(["%s"]*18)+")",
                                [(gen,*r[:-1],Jsonb(r[-1]),v) for r,v in zip(rows,vectors)])
        if not stage_only:
            activate(db,catalog,gen)
    return gen


def activate(db,catalog,gen):
    db.execute("SELECT pg_advisory_xact_lock(17400958)")
    data=db.execute("""SELECT encoder,clause_count,(SELECT count(*) FROM incident_ops.policy_clause
        WHERE generation=g.id) AS installed FROM incident_ops.policy_generation g WHERE id=%s""",(gen,)).fetchone()
    if not data or data["installed"]!=data["clause_count"]:
        raise ValueError("目标索引未通过完整性检查")
    db.execute("""INSERT INTO incident_ops.policy_active VALUES(%s,%s)
                  ON CONFLICT(catalog) DO UPDATE SET generation=excluded.generation""",(store.required(catalog),gen))


@lru_cache(maxsize=128)
def _alternate_vectors(identity, quotes):
    return get_embed_model().embed_documents(list(quotes))


def retrieve(db,catalog,jurisdiction,hazard,exercise,on_date,*,queries=None):
    rows=db.execute("""SELECT c.*,g.encoder AS stored_encoder FROM incident_ops.policy_clause c JOIN incident_ops.policy_active a
        ON a.generation=c.generation JOIN incident_ops.policy_generation g ON g.id=c.generation
        WHERE a.catalog=%s AND c.jurisdiction=%s AND c.hazard=%s AND c.exercise=%s
        AND c.valid_from<=%s AND c.valid_to>%s ORDER BY c.plan_code,c.clause""",
        (catalog,jurisdiction,hazard,exercise,on_date,on_date)).fetchall()
    result={}
    for topic,question in (TOPICS if queries is None else queries).items():
        pool=[r for r in rows if r["topic"]==topic]
        if not pool:
            raise ValueError(f"无适用属地预案条款：{jurisdiction}/{hazard}/{on_date}/{topic}，暂停分配")
        if len({r["plan_code"] for r in pool})>1:
            raise ValueError(f"{topic} 匹配多份不同预案，需明确适用依据后再分配")
        model=get_embed_model()
        q=model.embed_query(question)
        identity=encoder(rag_conf)
        vecs=([r["embedding"] for r in pool] if pool[0]["stored_encoder"]==identity else
              _alternate_vectors(identity,tuple(r["quote"] for r in pool)))
        vectors=np.asarray(vecs); query=np.asarray(q)
        if vectors.ndim!=2 or vectors.shape!=(len(pool),len(q)) or not np.isfinite(vectors).all() or not np.isfinite(query).all():
            raise ValueError("条款与查询的向量空间不匹配")
        best=pool[int(np.argmax((vectors@query)/np.maximum(np.linalg.norm(vectors,axis=1),1e-12)))]
        result[topic]={k:v for k,v in best.items() if k not in ("embedding","stored_encoder")}
    return result
