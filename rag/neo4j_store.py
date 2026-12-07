"""Neo4j knowledge store. All graph data is scoped to a named project space."""
from contextlib import contextmanager
from datetime import datetime, timezone
from functools import lru_cache
import atexit
import json
import os
from urllib.parse import urlsplit

from rag import milvus_store as mv
from neo4j import GraphDatabase
from neo4j.exceptions import DriverError, Neo4jError
from utils.config_handler import rag_conf
from utils.model_profiles import service_secret


def enabled():
    backend=os.getenv("RESCUE_KB_BACKEND",rag_conf["knowledge"]["backend"]).strip().lower()
    if backend not in ("sqlite","neo4j"):
        raise ValueError("RESCUE_KB_BACKEND 应为 sqlite 或 neo4j")
    return backend=="neo4j"


def space():
    return os.getenv("NEO4J_KB_SPACE",rag_conf["knowledge"]["neo4j"]["space"]).strip()


def database_name():
    return os.getenv("NEO4J_DATABASE",rag_conf["knowledge"]["neo4j"]["database"]).strip()


def uri():
    return os.getenv("NEO4J_URI",rag_conf["knowledge"]["neo4j"]["uri"]).strip()


def driver():
    user=os.getenv("NEO4J_USERNAME",rag_conf["knowledge"]["neo4j"].get("username","neo4j"))
    return _connect(uri(),user.strip(),service_secret("NEO4J_PASSWORD"))


@lru_cache(maxsize=1)
def _connect(endpoint,user,password):
    if not (endpoint and user and password):
        raise ValueError("请核对 config/rag.yml 的 Neo4j 设置和本机 NEO4J_PASSWORD 凭据")
    address=urlsplit(endpoint)
    if (address.scheme not in {"bolt","bolt+s","bolt+ssc","neo4j","neo4j+s","neo4j+ssc"} or
            not address.hostname or address.username is not None or address.password is not None):
        raise ValueError("请填写 Neo4j 的 Bolt 连接地址，凭据单独填写")
    connection=GraphDatabase.driver(endpoint,auth=(user,password),connection_timeout=5,max_transaction_retry_time=4)
    atexit.register(connection.close)
    return connection


@contextmanager
def session():
    try:
        with driver().session(database=database_name()) as connection:
            yield connection
    except (DriverError,Neo4jError,OSError) as exc:
        code=getattr(exc,"code",None) or type(exc).__name__
        raise ValueError(f"Neo4j 操作失败（{code}），请检查连接、数据库名和权限") from None


def check():
    with session() as s:
        return s.run("CALL dbms.components() YIELD name,versions RETURN name,versions[0] AS version").single().data()


def schema(s):
    for label,props in {"ERKCatalog":["space"],"ERKDocument":["space","name"],"ERKEntity":["space","key"],
                        "ERKPassage":["space","id"]}.items():
        columns=", ".join("n."+p for p in props)
        s.run(f"CREATE CONSTRAINT rescue_{label.lower()} IF NOT EXISTS FOR (n:{label}) REQUIRE ({columns}) IS UNIQUE").consume()
    s.run("CREATE INDEX rescue_erk_evidence IF NOT EXISTS FOR ()-[r:ERK_REL]-() ON (r.proof)").consume()


class View:
    def __init__(self,tx):
        self.tx=tx

    def rows(self,query,**params):
        return list(self.tx.run(query,s=space(),**params).data())

    def revision(self):
        rows=self.rows("MATCH (c:ERKCatalog {space:$s}) RETURN c.revision AS v")
        if not rows:raise ValueError("Neo4j 知识库未初始化，请运行 python -m rag.neo4j_kb migrate")
        return rows[0]["v"]

    def document(self,name,raw=False):
        rows=self.rows("MATCH (d:ERKDocument {space:$s,name:$name}) RETURN d{.name,.version,.active,.deleted,.sha,.selection,.event,.as_of"+
                       (",.raw" if raw else "")+"} AS doc",name=name)
        return rows[0]["doc"] if rows else None

    def graph(self,doc="",event=None,cutoff=""):
        scope=""" WHERE d.active AND ($doc='' OR d.name=$doc) AND ($event IS NULL OR coalesce(d.event,'')=$event)
            AND ($cutoff IS NULL OR d.stamp<=$cutoff) """
        args=dict(doc=doc,event=event,cutoff=datetime.fromisoformat(cutoff).timestamp() if cutoff else None)
        nodes={}
        for r in self.rows("MATCH (d:ERKDocument {space:$s})-[v:ERK_DEFINES]->(n:ERKEntity)"+scope+
            "RETURN n.key AS id,v.title AS title,v.kind AS kind,v.aliases AS aliases ORDER BY kind='待补实体',d.name",**args):
            node=nodes.setdefault(r["id"],r.copy())
            node["aliases"]=sorted(set(node["aliases"])|set(r["aliases"]))
        edges=self.rows("MATCH (d:ERKDocument {space:$s})"+scope+
            "MATCH (d)-[:ERK_DEFINES]->(a)-[e:ERK_REL]->(b:ERKEntity) WHERE e.doc=d.name "
            "RETURN a.key AS src,e.kind AS rel,b.key AS dst,min(e.proof) AS proof,count(*) AS sources,"
            "collect(e.proof) AS proofs ORDER BY src,rel,dst",**args)
        return nodes,edges

    def evidence(self,focus,doc):
        return self.rows("""MATCH (d:ERKDocument {space:$s})-[:ERK_HAS]->(p:ERKPassage)-[:ERK_ABOUT]->(:ERKEntity {space:$s,key:$key})
            WHERE d.active AND ($doc='' OR d.name=$doc) RETURN p.id AS id,d.name AS doc,p.locator AS locator,
            substring(p.text,0,160) AS excerpt ORDER BY doc,p.seq LIMIT 10""",key=focus,doc=doc)

    def proof(self,pid):
        rows=self.rows("""MATCH (d:ERKDocument {space:$s})-[:ERK_HAS]->(p:ERKPassage {id:$id}) WHERE d.active
            RETURN p.id AS id,d.name AS doc,p.owner AS owner,p.locator AS locator,p.text AS text,p.meta AS meta,
            d.sha AS sha,d.version AS version""",id=pid)
        if not rows:raise ValueError("证据不存在或已归档")
        row=rows[0];row["meta"]=json.loads(row["meta"])
        row["assertions"]=self.rows("""MATCH (d:ERKDocument {space:$s,name:$doc})-[x:ERK_DEFINES]->(a)-[e:ERK_REL]->(b)
            MATCH (d)-[y:ERK_DEFINES]->(b) WHERE e.proof=$id AND e.doc=d.name
            RETURN x.title AS source,e.kind AS relation,y.title AS target ORDER BY relation,target""",doc=row["doc"],id=pid)
        return row

    def edge_evidence(self,src,rel,dst):
        return self.rows("""MATCH (:ERKEntity {space:$s,key:$src})-[e:ERK_REL {kind:$rel}]->(:ERKEntity {space:$s,key:$dst})
            MATCH (d:ERKDocument {space:$s,name:e.doc})-[:ERK_HAS]->(p:ERKPassage {id:e.proof}) WHERE d.active
            RETURN p.id AS id,d.name AS doc,p.locator AS locator,p.text AS text,d.version AS version
            ORDER BY doc,p.seq""",src=src,rel=rel,dst=dst)

    def neighbors(self,item):
        records=[]
        for op,order in (("<","DESC"),(">","ASC")):
            records.extend(self.rows(f"""MATCH (d:ERKDocument {{space:$s,name:$doc}})-[:ERK_HAS]->(p:ERKPassage {{id:$pid}}),
                (d)-[:ERK_HAS]->(q:ERKPassage) WHERE q.owner=p.owner AND q.seq{op}p.seq
                RETURN q.id AS id,q.text AS text,q.locator AS locator ORDER BY q.seq {order} LIMIT 1""",doc=item["doc"],pid=item["id"]))
        return records

    def candidates(self,identity,event,rel,cutoff):
        return self.rows("""MATCH (d:ERKDocument {space:$s})-[:ERK_HAS]->(p:ERKPassage)
            WHERE d.active AND coalesce(d.event,'')=$event AND ($event='' OR p.relation IS NOT NULL)
            AND ($rel='' OR p.relation=$rel) AND ($cutoff IS NULL OR d.stamp<=$cutoff)
            RETURN p.id AS id,d.name AS doc,p.owner AS owner,p.text AS text,p.locator AS locator,p.meta AS meta,
            p[$field] AS vector_key
            ORDER BY doc,p.seq""",event=event,rel=rel,cutoff=datetime.fromisoformat(cutoff).timestamp() if cutoff else None,
            field=mv.receipt_field(identity))

    def overview(self,identity):
        docs=self.rows("""MATCH (d:ERKDocument {space:$s}) WHERE NOT coalesce(d.deleted,false) RETURN d.name AS name,d.version AS version,d.active AS active,
            d.sha AS sha,d.updated AS updated,d.bytes AS bytes,d.event AS event,d.as_of AS as_of,
            COUNT { (d)-[:ERK_HAS]->() } AS chunks,COUNT { (d)-[:ERK_DEFINES]->() } AS nodes ORDER BY active DESC,name""")
        nodes=self.rows("""MATCH (d:ERKDocument {space:$s})-[:ERK_DEFINES]->(n) WHERE d.active
            RETURN count(DISTINCT n) AS n""")[0]["n"]
        edges=self.rows("""MATCH (d:ERKDocument {space:$s})-[:ERK_DEFINES]->(a)-[e:ERK_REL]->(b)
            WHERE d.active AND d.name=e.doc WITH DISTINCT a,e.kind AS kind,b RETURN count(*) AS n""")[0]["n"]
        indexed=self.rows("""MATCH (d:ERKDocument {space:$s})-[:ERK_HAS]->(p)
            WHERE d.active AND p[$field] IS NOT NULL RETURN count(*) AS n""",field=mv.receipt_field(identity))[0]["n"]
        return dict(backend="neo4j",vector_backend="milvus",documents=docs,revision=self.revision(),nodes=nodes,edges=edges,indexed=indexed,
                    chunks=sum(d["chunks"] for d in docs if d["active"]))

    def export(self):
        ns,edges=self.graph()
        passages=self.rows("""MATCH (d:ERKDocument {space:$s})-[:ERK_HAS]->(p) WHERE d.active
            RETURN p.id AS id,d.name AS doc,p.locator AS locator,p.text AS text,p.meta AS meta,d.sha AS sha,d.version AS version
            ORDER BY doc,p.seq""")
        return dict(nodes=list(ns.values()),passages=passages,edges=[dict(src=e["src"],rel=e["rel"],dst=e["dst"],proof=p)
                    for e in edges for p in e["proofs"]],revision=self.revision())


@contextmanager
def read():
    with session() as s, s.begin_transaction() as tx:
        v=View(tx)
        rev=v.revision()
        yield v
        if v.revision()!=rev:raise ValueError("资料版本已变化，请刷新后重试")


def put_vectors(tx,rows):
    grouped={}
    for encoder,pid,blob in rows:grouped.setdefault(encoder,[]).append((pid,blob))
    for encoder,batch in grouped.items():
        receipts=mv.checked_rows(encoder,batch,write=True)
        count=tx.run("""UNWIND $rows AS row MATCH (p:ERKPassage {space:$s,id:row.id})
            SET p[$field]=row.key RETURN count(p) AS n""",s=space(),field=mv.receipt_field(encoder),
            rows=receipts).single()["n"]
        if count!=len(receipts):raise ValueError("部分向量缺少对应图谱片段，未发布索引回执")


def install(tx,doc,nodes,passages,edges,vectors):
    s=space()
    tx.run("CREATE (d:ERKDocument {space:$s}) SET d+=$props",s=s,props=doc).consume()
    name=doc["name"]
    if not doc.get("event"):
        from rag import editions
        p=json.loads(passages[0]["meta"]).get("source_profile",{}) if passages else {}
        editions.graph_links(tx,s,[dict(name=name,code=p.get("document_id") or editions.inferred_id(name),profile=p)])
    tx.run("""MATCH (d:ERKDocument {space:$s,name:$doc}) UNWIND $rows AS r
        MERGE (n:ERKEntity {space:$s,key:r.key})
        ON CREATE SET n.title=r.title,n.kind=r.kind
        MERGE (d)-[v:ERK_DEFINES]->(n)
        SET v.title=r.title,v.kind=r.kind,v.aliases=r.aliases""",s=s,doc=name,rows=nodes).consume()
    for start in range(0,len(passages),300):
        tx.run("""MATCH (d:ERKDocument {space:$s,name:$doc}) UNWIND $rows AS r MATCH (n:ERKEntity {space:$s,key:r.owner})
            CREATE (p:ERKPassage {space:$s}) SET p+=r CREATE (d)-[:ERK_HAS]->(p)-[:ERK_ABOUT]->(n)""",
            s=s,doc=name,rows=passages[start:start+300]).consume()
    for start in range(0,len(edges),500):
        tx.run("""UNWIND $rows AS r MATCH (a:ERKEntity {space:$s,key:r.src}),(b:ERKEntity {space:$s,key:r.dst})
            MERGE (a)-[:ERK_REL {doc:$doc,kind:r.rel,proof:r.proof}]->(b)""",s=s,doc=name,rows=edges[start:start+500]).consume()
    put_vectors(tx,vectors)


def lock(tx):
    row=tx.run("""MATCH (c:ERKCatalog {space:$s}) SET c.revision=c.revision+1 RETURN c.revision AS rev""",s=space()).single()
    if not row:raise ValueError("请先迁移 Neo4j 知识库")
    return row["rev"]


def save(parsed,raw,expected,scope,selection,identity,vs,*,after=None):
    name=parsed["name"]
    def change(tx):
        lock(tx)
        old=View(tx).document(name)
        if (old["version"] if old else 0)!=expected:raise ValueError("资料版本已变化，请重新预览")
        if old and old["event"]!=(scope["event"] if scope else None):raise ValueError("同名资料属于其他范围")
        if not scope:
            from rag import editions
            editions.validate(name,parsed["sha"],parsed["chunks"][0]["meta"].get("source_profile",{}),editions.catalog(View(tx)))
        if old:
            tx.run("MATCH (:ERKEntity {space:$s})-[e:ERK_REL {doc:$doc}]->() DELETE e",s=space(),doc=name).consume()
            tx.run("""MATCH (d:ERKDocument {space:$s,name:$doc})-[:ERK_HAS]->(p)
                DETACH DELETE p""",s=space(),doc=name).consume()
            tx.run("MATCH (d:ERKDocument {space:$s,name:$doc}) DETACH DELETE d",s=space(),doc=name).consume()
        doc=dict(name=name,sha=parsed["sha"],version=expected+1,active=True,raw=raw,bytes=len(raw),
                 updated=datetime.now(timezone.utc).isoformat(),selection=selection)
        if scope:doc.update(scope,stamp=datetime.fromisoformat(scope["as_of"]).timestamp())
        passages=[dict(p,seq=i,relation=p["meta"].get("relation"),meta=json.dumps(p["meta"],ensure_ascii=False))
                  for i,p in enumerate(parsed["chunks"])]
        install(tx,doc,parsed["nodes"],passages,parsed["edges"],[(identity,pid,v) for pid,v in vs])
        if old:tx.run("MATCH (n:ERKEntity {space:$s}) WHERE NOT EXISTS { ()-[:ERK_DEFINES]->(n) } DELETE n",s=space()).consume()
        if after:after(View(tx))
    with session() as s:s.execute_write(change)


def toggle(name,expected,active,*,deleted=False,after=None):
    def change(tx):
        lock(tx)
        row=tx.run("""MATCH (d:ERKDocument {space:$s,name:$name,version:$expected})
            WHERE NOT coalesce(d.deleted,false)
            SET d.active=$active,d.deleted=$deleted,d.version=d.version+1,d.updated=$updated RETURN d.version""",s=space(),name=name,
            expected=expected,active=active,deleted=deleted,updated=datetime.now(timezone.utc).isoformat()).single()
        if not row:raise ValueError("资料已变化，请刷新")
        if after:after(View(tx))
    with session() as s:s.execute_write(change)


def rebuild(identity,model,force,encode):
    with read() as v:
        rev=v.revision()
        chunks=v.rows("""MATCH (d:ERKDocument {space:$s})-[:ERK_HAS]->(p) WHERE d.active AND
            ($force OR p[$field] IS NULL) RETURN p.id AS id,p.text AS text,p.meta AS meta""",
            force=force,field=mv.receipt_field(identity))
    if not chunks:return 0
    mv.check()
    vectors=encode(model(),chunks)
    def update(tx):
        if lock(tx)!=rev+1:raise ValueError("资料已改变，请重新更新索引")
        put_vectors(tx,[(identity,p,v) for p,v in vectors])
    with session() as s:s.execute_write(update)
    return len(vectors)
