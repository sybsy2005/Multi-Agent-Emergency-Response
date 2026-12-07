"""Check the configured Neo4j connection, migrate the local KB, or verify parity."""
import argparse
from contextlib import closing,contextmanager
from datetime import datetime
import hashlib
import json
import os
from pathlib import Path
import sqlite3

from rag import neo4j_store as neo
from rag import milvus_store as mv
from utils.model_profiles import home


@contextmanager
def source():
    path=Path(os.environ.get("EMERGENCY_KB_DIR",home()/"knowledge"))/"graph.sqlite3"
    if not path.is_file():raise ValueError("本地知识库不存在，请先在本地模式初始化或指定 EMERGENCY_KB_DIR")
    with closing(sqlite3.connect(path.resolve().as_uri()+"?mode=ro",uri=True)) as db:
        db.row_factory=sqlite3.Row;db.execute("BEGIN")
        yield db


def local_data(db,name):
    d=dict(db.execute("""SELECT d.*,b.event,b.as_of,b.selection FROM doc d LEFT JOIN brief_source b ON b.doc=d.name
                         WHERE name=?""",(name,)).fetchone())
    d["active"]=bool(d["active"]);d["bytes"]=len(d["raw"])
    d["deleted"]=bool(d.get("deleted"))
    if hashlib.sha256(d["raw"]).hexdigest()!=d["sha"]:raise ValueError("本地原件摘要校验失败")
    if d["as_of"]:d["stamp"]=datetime.fromisoformat(d["as_of"]).timestamp()
    ns=[dict(r)|{"aliases":json.loads(r["aliases"])} for r in db.execute("SELECT key,title,kind,aliases FROM node WHERE doc=? ORDER BY key",(name,))]
    ps=[dict(r)|{"seq":i,"relation":json.loads(r["meta"]).get("relation")} for i,r in enumerate(db.execute(
        "SELECT id,owner,locator,text,meta FROM passage WHERE doc=? ORDER BY rowid",(name,)))]
    es=[dict(r) for r in db.execute("""SELECT src,rel,dst,proof FROM edge JOIN passage p ON p.id=proof
                            WHERE p.doc=? ORDER BY src,rel,dst,proof""",(name,))]
    vs=[tuple(r) for r in db.execute("""SELECT encoder,passage,vec FROM vector JOIN passage p ON p.id=passage
                            WHERE p.doc=? ORDER BY encoder,passage""",(name,))]
    return d,ns,ps,es,vs


def verify_doc(view,data):
    d,ns,ps,es,vs=data;name=d["name"]
    remote=view.document(name,raw=True)
    if not remote or bool(remote.get("deleted"))!=d["deleted"] or any(remote[k]!=d[k] for k in ("sha","version","active","event","as_of","selection","raw")):
        raise ValueError(f"资料原件、版本或范围不一致：{name}")
    definitions=view.rows("""MATCH (:ERKDocument {space:$s,name:$name})-[d:ERK_DEFINES]->(n)
        RETURN n.key AS key,d.title AS title,d.kind AS kind,d.aliases AS aliases ORDER BY key""",name=name)
    passages=view.rows("""MATCH (:ERKDocument {space:$s,name:$name})-[:ERK_HAS]->(p)-[:ERK_ABOUT]->(n)
        RETURN p.id AS id,n.key AS owner,p.locator AS locator,p.text AS text,p.meta AS meta,p.seq AS seq,
        p.relation AS relation ORDER BY seq""",name=name)
    edges=view.rows("""MATCH (a:ERKEntity {space:$s})-[e:ERK_REL {doc:$name}]->(b)
        RETURN a.key AS src,e.kind AS rel,b.key AS dst,e.proof AS proof ORDER BY src,rel,dst,proof""",name=name)
    if definitions!=ns or passages!=ps or edges!=es:
        raise ValueError(f"实体、原文定位或关系证据不一致：{name}")
    grouped={}
    for enc,pid,blob in vs:grouped.setdefault(enc,[]).append((pid,blob))
    for enc,batch in grouped.items():
        markers=view.rows("""MATCH (:ERKDocument {space:$s,name:$name})-[:ERK_HAS]->(p) WHERE p[$field] IS NOT NULL
            RETURN p.id AS id,p[$field] AS key ORDER BY id""",name=name,field=mv.receipt_field(enc))
        if markers!=[dict(id=p,key=mv.vector_key(p,v)) for p,v in batch]:
            raise ValueError(f"Milvus 索引回执不一致：{name}。旧图谱请运行 rag.milvus_kb migrate")
        mv.checked_rows(enc,batch,write=False)


def transfer(migrate=False):
    with source() as db, neo.session() as s:
        names=[r[0] for r in db.execute("SELECT name FROM doc ORDER BY name")]
        if not names:raise ValueError("本地没有可迁移的资料")
        if migrate:neo.schema(s)
        revision=db.execute("SELECT revision FROM state").fetchone()[0]
        def work(tx):
            view=neo.View(tx)
            if migrate:
                # A transactional lock on this namespace serializes installs and normal writes.
                row=tx.run("""MERGE (c:ERKCatalog {space:$s}) ON CREATE SET c.revision=0
                    SET c.guard=coalesce(c.guard,0)+1 RETURN c.ready AS ready""",s=neo.space()).single()
                fresh=not row["ready"]
                if fresh:
                    if view.rows("MATCH (n {space:$s}) WHERE n:ERKDocument OR n:ERKEntity OR n:ERKPassage OR n:ERKVector RETURN n.space LIMIT 1"):
                        raise ValueError("目标命名空间已有知识数据，不能覆盖")
                    for name in names:neo.install(tx,*local_data(db,name))
                    tx.run("MATCH (c:ERKCatalog {space:$s}) SET c.revision=$rev,c.ready=true",s=neo.space(),rev=revision).consume()
            before=view.revision()
            actual=view.rows("MATCH (d:ERKDocument {space:$s}) RETURN d.name AS name ORDER BY name")
            if [r["name"] for r in actual]!=names:raise ValueError("目标文件清单与本地不同，请核对数据库及命名空间")
            for name in names:verify_doc(view,local_data(db,name))
            if view.revision()!=before:raise ValueError("核对期间资料已更新，请重试")
            return dict(files=len(names),revision=before,verified=True)
        return (s.execute_write if migrate else s.execute_read)(work)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action",choices=["check","migrate","verify"])
    action=parser.parse_args().action
    try:
        result=neo.check() if action=="check" else transfer(action=="migrate")
        print(json.dumps(dict(database=neo.database_name(),space=neo.space(),**result),ensure_ascii=False))
    except ValueError as exc:parser.exit(1,str(exc)+"\n")


if __name__=="__main__":main()
