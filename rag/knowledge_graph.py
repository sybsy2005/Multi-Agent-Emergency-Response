"""Transactional local graph, evidence passages and per-encoder dense indexes."""
from collections import Counter,defaultdict
from contextlib import contextmanager
import json
import math
import os
from pathlib import Path
import re
import sqlite3
import secrets
import time
from threading import Lock
from datetime import datetime,timezone

import numpy as np
from rag.graph_import import parse
from rag import professional as norms
from rag import editions
from rag import adjudication
from rag import neo4j_store as neo
from rag import milvus_store as mv
from utils.config_handler import rag_conf
from utils.model_profiles import home,encoder

DDL="""
CREATE TABLE IF NOT EXISTS state(id INTEGER PRIMARY KEY,revision INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS clause_decision(seq INTEGER PRIMARY KEY AUTOINCREMENT,id TEXT UNIQUE NOT NULL,
 day TEXT NOT NULL,body TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS clause_replay(id TEXT PRIMARY KEY,decision TEXT NOT NULL,body TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS doc(name TEXT PRIMARY KEY,sha TEXT NOT NULL,version INTEGER NOT NULL,
 active INTEGER NOT NULL,raw BLOB NOT NULL,updated TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS node(doc TEXT REFERENCES doc(name) ON DELETE CASCADE,key TEXT,title TEXT,kind TEXT,aliases TEXT,
 PRIMARY KEY(doc,key));
CREATE INDEX IF NOT EXISTS node_key ON node(key);
CREATE TABLE IF NOT EXISTS passage(id TEXT PRIMARY KEY,doc TEXT REFERENCES doc(name) ON DELETE CASCADE,
 owner TEXT,locator TEXT,text TEXT,meta TEXT);
CREATE INDEX IF NOT EXISTS passage_node ON passage(owner);
CREATE TABLE IF NOT EXISTS edge(src TEXT,rel TEXT,dst TEXT,proof TEXT REFERENCES passage(id) ON DELETE CASCADE,
 PRIMARY KEY(src,rel,dst,proof));
CREATE INDEX IF NOT EXISTS edge_target ON edge(dst);
CREATE TABLE IF NOT EXISTS vector(encoder TEXT,passage TEXT REFERENCES passage(id) ON DELETE CASCADE,vec BLOB NOT NULL,
 PRIMARY KEY(encoder,passage));
CREATE TABLE IF NOT EXISTS brief_source(doc TEXT PRIMARY KEY REFERENCES doc(name) ON DELETE CASCADE,
 event TEXT NOT NULL,as_of TEXT NOT NULL,selection TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS brief_event ON brief_source(event);
CREATE TABLE IF NOT EXISTS brief_preview(token TEXT PRIMARY KEY,doc TEXT,sha TEXT,expected INTEGER,
 event TEXT,as_of TEXT,facts TEXT,expires REAL);
"""
_init_lock=Lock()
_ready=set()

def _install(db,parsed,raw,version):
    name=parsed["name"]
    db.execute("DELETE FROM doc WHERE name=?",(name,))
    db.execute("INSERT INTO doc VALUES(?,?,?,1,?,?)",(name,parsed["sha"],version,raw,datetime.now(timezone.utc).isoformat()))
    db.executemany("INSERT INTO node VALUES(?,?,?,?,?)",[(name,n["key"],n["title"],n["kind"],json.dumps(n["aliases"],ensure_ascii=False)) for n in parsed["nodes"]])
    db.executemany("INSERT INTO passage VALUES(?,?,?,?,?,?)",[(p["id"],name,p["owner"],p["locator"],p["text"],json.dumps(p["meta"],ensure_ascii=False)) for p in parsed["chunks"]])
    db.executemany("INSERT OR IGNORE INTO edge VALUES(?,?,?,?)",[(e["src"],e["rel"],e["dst"],e["proof"]) for e in parsed["edges"]])

@contextmanager
def database():
    directory=Path(os.environ.get("EMERGENCY_KB_DIR",home()/"knowledge"))
    directory.mkdir(exist_ok=True,parents=True);path=directory/"graph.sqlite3"
    db=sqlite3.connect(path,timeout=30);db.row_factory=sqlite3.Row
    try:
        db.execute("PRAGMA foreign_keys=ON")
        with _init_lock:
            if path not in _ready or not db.execute("SELECT 1 FROM sqlite_master WHERE name='state'").fetchone():
                db.execute("PRAGMA journal_mode=WAL");db.executescript(DDL);db.execute("BEGIN IMMEDIATE")
                db.execute("INSERT OR IGNORE INTO state(id,revision) VALUES(1,1)")
                db.commit();_ready.add(path)
        with db:yield db
    finally:db.close()

def version():
    if neo.enabled():
        with neo.read() as view:return view.revision()
    with database() as db:return db.execute("SELECT revision FROM state").fetchone()[0]


def document(name, *, raw=False):
    if neo.enabled():
        with neo.read() as view:return view.document(name,raw)
    with database() as db:
        return db.execute("SELECT d.name,d.version,d.active,d.sha,b.event,b.as_of,b.selection"+
            (",d.raw" if raw else "")+" FROM doc d LEFT JOIN brief_source b ON b.doc=d.name WHERE d.name=?",(name,)).fetchone()


def export_neo4j():
    """Export only enabled records, with separate supporting statements for each edge."""
    if neo.enabled():
        with neo.read() as view:return view.export()
    with database() as db:
        db.execute("BEGIN")
        nodes,_=_graph(db)
        chunks=[dict(r) for r in db.execute("""SELECT p.id,p.doc,p.locator,p.text,p.meta,d.sha,d.version FROM passage p
                        JOIN doc d ON d.name=p.doc WHERE d.active ORDER BY p.doc,p.rowid""")]
        statements=[dict(r) for r in db.execute("""SELECT e.src,e.rel,e.dst,e.proof FROM edge e JOIN passage p
                       ON p.id=e.proof JOIN doc d ON d.name=p.doc WHERE d.active ORDER BY e.src,e.rel,e.dst,e.proof""")]
        return dict(nodes=list(nodes.values()),passages=chunks,edges=statements,
                    revision=db.execute("SELECT revision FROM state").fetchone()[0])

def _model():
    from model.factory import get_embed_model
    return get_embed_model()

def _vectors(model,chunks):
    rows=[];dimension=None
    for i in range(0,len(chunks),10):
        part=chunks[i:i+10]
        texts=[]
        for c in part:
            meta=c["meta"] if "meta" in c.keys() else {}
            if isinstance(meta,str):meta=json.loads(meta)
            prefix=" ".join(v for v in (meta.get("source_title","")[:32],meta.get("section_path","")[-80:]) if v)
            texts.append((prefix+"\n" if prefix and meta.get("professional_schema") else "")+c["text"])
        v=np.asarray(model.embed_documents(texts),dtype=np.float32)
        if v.ndim!=2 or len(v)!=len(part) or not v.shape[1] or not np.isfinite(v).all():
            raise ValueError("模型返回了无效向量，未更改索引")
        if dimension is not None and v.shape[1]!=dimension:raise ValueError("向量维度不一致")
        dimension=v.shape[1];norm=np.linalg.norm(v,axis=1)
        if np.any(norm==0):raise ValueError("向量不能为零")
        rows.extend((c["id"],a.tobytes()) for c,a in zip(part,v/norm[:,None]))
    return rows

def rebuild(cfg=None,model=None,force=False):
    identity=encoder(cfg if cfg is not None else rag_conf)
    if neo.enabled():return neo.rebuild(identity,lambda:model if model is not None else _model(),force,_vectors)
    with database() as db:
        rev=db.execute("SELECT revision FROM state").fetchone()[0]
        chunks=db.execute("""SELECT p.id,p.text,p.meta FROM passage p JOIN doc d ON d.name=p.doc
            LEFT JOIN vector v ON v.passage=p.id AND v.encoder=? WHERE d.active AND (? OR v.passage IS NULL)
            ORDER BY p.doc,p.rowid""",(identity,force)).fetchall()
    if not chunks:return 0
    vs=_vectors(model if model is not None else _model(),chunks)
    with database() as db:
        db.execute("BEGIN IMMEDIATE")
        if db.execute("SELECT revision FROM state").fetchone()[0]!=rev:raise ValueError("资料已改变，请重新更新索引")
        db.executemany("INSERT OR REPLACE INTO vector VALUES(?,?,?)",[(identity,c,v) for c,v in vs])
    return len(vs)

def overview():
    if neo.enabled():
        with neo.read() as view:return view.overview(encoder(rag_conf))
    with database() as db:
        db.execute("BEGIN")
        docs=[dict(r) for r in db.execute("""SELECT name,version,active,sha,updated,length(raw) bytes,
           (SELECT count(*) FROM passage WHERE doc=d.name) chunks,
            (SELECT count(*) FROM node WHERE doc=d.name) nodes,b.event,b.as_of
            FROM doc d LEFT JOIN brief_source b ON b.doc=d.name ORDER BY active DESC,name""")]
        def count(q,args=()):return db.execute(q,args).fetchone()[0]
        return dict(backend="sqlite",documents=docs,revision=count("SELECT revision FROM state"),
            nodes=count("SELECT count(DISTINCT key) FROM node JOIN doc ON name=node.doc WHERE active"),
            edges=count("""SELECT count(*) FROM (SELECT DISTINCT src,rel,dst FROM edge JOIN passage p ON proof=p.id
                JOIN doc d ON d.name=p.doc WHERE active)"""),
            indexed=count("""SELECT count(*) FROM vector v JOIN passage p ON p.id=v.passage JOIN doc d ON d.name=p.doc
                          WHERE active AND encoder=?""",(encoder(rag_conf),)),
            chunks=sum(d["chunks"] for d in docs if d["active"]))

def source_meta(name):
    if neo.enabled():
        with neo.read() as view:
            rows=view.rows("""MATCH (:ERKDocument {space:$s,name:$name})-[:ERK_HAS]->(p)
                RETURN p.meta AS meta ORDER BY p.seq LIMIT 1""",name=name)
            return json.loads(rows[0]["meta"]) if rows else {}
    with database() as db:
        row=db.execute("SELECT meta FROM passage WHERE doc=? ORDER BY rowid LIMIT 1",(name,)).fetchone()
        return json.loads(row[0]) if row else {}


def _parse_upload(name,raw,event,profile):
    if event is not None:return parse(name,raw,professional=False,profile=profile)
    from rag.graph_import import clean_name
    name=clean_name(name)
    if profile is None:profile=source_meta(name).get("source_profile")
    profile=dict(profile or {})
    if profile.get("edition") and profile.get("valid_from") and not profile.get("document_id"):
        profile["document_id"]=editions.inferred_id(name)
    profile=norms.profile(profile)
    with _reader() as db:
        docs=editions.catalog(db)
    from hashlib import sha256
    target=editions.resolve_upload(name,profile,docs,sha256(raw).hexdigest())
    parsed=parse(target,raw,profile=profile)
    editions.validate(target,parsed["sha"],profile,docs)
    return parsed


def preview(name,raw,*,event=None,as_of=None,profile=None):
    p=_parse_upload(name,raw,event,profile)
    old=document(p["name"])
    expected=old["version"] if old else 0
    extra={}
    if event is not None:
        from rag import brief_graph
        scope=brief_graph.context(event,as_of)
        if old and old["event"]!=scope["event"]:raise ValueError("同名资料属于其他范围，请使用不同文件名")
        facts,rejected=brief_graph.extract(p,scope)
        token=secrets.token_urlsafe(24)
        with database() as db:
            db.execute("DELETE FROM brief_preview WHERE expires<=?",(time.time(),))
            db.execute("INSERT INTO brief_preview VALUES(?,?,?,?,?,?,?,?)",(token,p["name"],p["sha"],expected,
                scope["event"],scope["as_of"],json.dumps(facts,ensure_ascii=False),time.time()+1800))
        p=brief_graph.materialize(p,scope,facts)
        extra=dict(token=token,facts=facts,rejected=rejected)
    elif old and old["event"]:
        raise ValueError("这是一份事件简报，替换时须保留事件编号")
    if event is None:
        extra["instructions"]=[dict(r,locator=c["locator"]) for c in p["chunks"] for r in c["meta"].get("instructions",[])]
        registered=p["chunks"][0]["meta"].get("source_profile",{})
        extra.update(code=registered.get("document_id") or editions.inferred_id(p["name"]),edition=registered.get("edition",""),
                     supersedes=registered.get("supersedes",""))
    return dict(name=p["name"],sha=p["sha"],expected=expected,nodes=len(p["nodes"]),
                edges=len(p["edges"]),chunks=len(p["chunks"]),examples=p["nodes"][:6],
                sample=p["chunks"][0]["text"][:200],**extra)

def commit(name,raw,expected,sha,*,token=None,selected=None,event=None,as_of=None,profile=None):
    p=_parse_upload(name,raw,event,profile);name=p["name"]
    if p["sha"]!=sha:raise ValueError("待提交文件与预览不一致")
    scope=None;selection=None
    if event is not None or token is not None:
        from rag import brief_graph
        scope=brief_graph.context(event,as_of)
        with database() as db:
            preview=db.execute("""SELECT facts FROM brief_preview WHERE token=? AND doc=? AND sha=? AND expected=?
                AND event=? AND as_of=? AND expires>?""",(token,name,sha,expected,scope["event"],scope["as_of"],time.time())).fetchone()
        if not preview:raise ValueError("简报预览已过期或不匹配，请重新预览")
        facts=json.loads(preview[0])
        if not isinstance(selected,list) or any(type(i) is not int or not 0<=i<len(facts) for i in selected):
            raise ValueError("请从本次预览选择关系")
        approved=[facts[i] for i in sorted(set(selected))]
        p=brief_graph.materialize(p,scope,approved)
        selection=json.dumps(sorted(e["proof"] for e in p["edges"]))
    def check(old):
        if (old["version"] if old else 0)!=expected:raise ValueError("资料版本已变化，请重新预览")
        if old and old["event"]!=(scope["event"] if scope else None):raise ValueError("同名资料属于其他范围")
    old=document(name)
    check(old)
    if old and old["active"] and old["sha"]==sha and old["selection"]==selection and old["as_of"]==(scope["as_of"] if scope else None):
        meta=p["chunks"][0]["meta"]
        prior=source_meta(name) if not scope else {}
        if all(meta.get(k)==prior.get(k) for k in ("professional_schema","source_profile")):
            return {"message":"相同内容已存在，未重复导入"}
    identity=encoder(rag_conf);vs=_vectors(_model(),p["chunks"])
    if neo.enabled():
        neo.save(p,raw,expected,scope,selection,identity,vs)
    else:
        with database() as db:
            db.execute("BEGIN IMMEDIATE")
            check(db.execute("SELECT d.version,b.event FROM doc d LEFT JOIN brief_source b ON b.doc=d.name WHERE d.name=?",(name,)).fetchone())
            if not scope:editions.validate(name,sha,p["chunks"][0]["meta"].get("source_profile",{}),editions.catalog(db))
            _install(db,p,raw,expected+1)
            if scope:db.execute("INSERT INTO brief_source VALUES(?,?,?,?)",(name,scope["event"],scope["as_of"],selection))
            db.executemany("INSERT INTO vector VALUES(?,?,?)",[(identity,c,v) for c,v in vs])
            db.execute("UPDATE state SET revision=revision+1")
    return {"message":f"已导入 {len(p['chunks'])} 个证据片段，图谱和索引已更新"}

def toggle(name,expected,active):
    if type(active) is not bool:raise ValueError("无效状态")
    if neo.enabled():neo.toggle(name,expected,active)
    else:
        with database() as db:
            db.execute("BEGIN IMMEDIATE")
            r=db.execute("UPDATE doc SET active=?,version=version+1,updated=? WHERE name=? AND version=?",
                         (active,datetime.now(timezone.utc).isoformat(),name,expected))
            if not r.rowcount:raise ValueError("资料已变化，请刷新")
            db.execute("UPDATE state SET revision=revision+1")
    return {"message":"资料已恢复" if active else "资料已归档并移出检索和图谱"}

def proof(pid):
    if neo.enabled():
        with neo.read() as view:
            item=view.proof(pid)
            if not item["meta"].get("event_id"):
                item["context"]=view.neighbors(item)
            return item
    with database() as db:
        db.execute("BEGIN")
        item=_proof(db,pid)
        if not item["meta"].get("event_id"):
            item["context"]=_neighbors(db,item)
        return item


def _neighbors(db,item):
    result=[]
    for op,order in (("<","DESC"),(">","ASC")):
        row=db.execute(f"""SELECT id,locator,text FROM passage WHERE doc=? AND owner=?
            AND rowid{op}(SELECT rowid FROM passage WHERE id=?) ORDER BY rowid {order} LIMIT 1""",
            (item["doc"],item["owner"],item["id"])).fetchone()
        if row:result.append(dict(row))
    return result


def edge_evidence(src,rel,dst):
    if neo.enabled():
        with neo.read() as view:return view.edge_evidence(src,rel,dst)
    with database() as db:
        return [dict(r) for r in db.execute("""SELECT p.id,p.doc,p.locator,p.text,d.version FROM edge e
            JOIN passage p ON p.id=e.proof JOIN doc d ON d.name=p.doc
            WHERE d.active AND e.src=? AND e.rel=? AND e.dst=? ORDER BY p.doc,p.rowid""",(src,rel,dst))]

def _proof(db,pid):
    x=db.execute("""SELECT p.*,d.sha,d.version FROM passage p JOIN doc d ON d.name=p.doc
                    WHERE p.id=? AND active""",(pid,)).fetchone()
    if not x:raise ValueError("证据不存在或已归档")
    assertions=[dict(row) for row in db.execute("""SELECT a.title source,e.rel relation,b.title target
        FROM edge e JOIN node a ON a.key=e.src AND a.doc=? JOIN node b ON b.key=e.dst AND b.doc=?
        WHERE e.proof=? ORDER BY e.rel,b.title""",(x["doc"],x["doc"],pid))]
    return dict(x)|{"meta":json.loads(x["meta"]),"assertions":assertions}

def _graph(db,doc="",event=None,cutoff=""):
    where=" WHERE d.active"+(" AND d.name=?" if doc else "")
    args=(doc,) if doc else ()
    if event is not None:
        if event:
            where+=" AND d.name IN (SELECT doc FROM brief_source WHERE event=? AND (?='' OR julianday(as_of)<=julianday(?)))"
            args+=(event,cutoff,cutoff)
        else:
            where+=" AND d.name NOT IN (SELECT doc FROM brief_source)"
    nodes={}
    for r in db.execute("SELECT n.* FROM node n JOIN doc d ON n.doc=d.name"+where+" ORDER BY n.kind='待补实体',n.key",args):
        n=nodes.setdefault(r["key"],dict(id=r["key"],title=r["title"],kind=r["kind"],aliases=[]))
        n["aliases"]=sorted(set(n["aliases"])|set(json.loads(r["aliases"])))
    edges=[dict(r) for r in db.execute("""SELECT e.src,e.rel,e.dst,min(e.proof) proof,count(*) sources,group_concat(e.proof) proof_ids
          FROM edge e JOIN passage p ON p.id=e.proof JOIN doc d ON d.name=p.doc"""+where+
          " GROUP BY e.src,e.rel,e.dst ORDER BY e.src,e.rel,e.dst",args)]
    for e in edges:e["proofs"]=sorted(e.pop("proof_ids").split(","))
    return nodes,edges

@contextmanager
def _reader():
    if neo.enabled():
        with neo.read() as view:yield view
    else:
        with database() as db:
            db.execute("BEGIN")
            yield db


def graph(doc="",q="",focus="",limit=48,*,professional_only=False):
    with _reader() as db:
        remote=isinstance(db,neo.View)
        event="" if professional_only else None
        ns,es=db.graph(doc,event=event) if remote else _graph(db,doc,event=event)
        degrees=defaultdict(int)
        for e in es:degrees[e["src"]]+=1;degrees[e["dst"]]+=1
        ordered=sorted(ns,key=lambda k:(-degrees[k],k))
        if focus:
            if focus not in ns:raise ValueError("节点不在当前范围")
            roots=[focus];ordered=[focus]+[k for k in ordered if any(
                {k,focus}=={e["src"],e["dst"]} for e in es)]
        elif q.strip():
            q=q.strip().casefold()
            roots=[k for k in ordered if any(q in v.casefold() for v in [ns[k]["title"],*ns[k]["aliases"]])]
            matched=set(roots)
            near={x for e in es if e["src"] in matched or e["dst"] in matched for x in (e["src"],e["dst"])}
            ordered=roots+[k for k in ordered if k in near and k not in matched]
        else:roots=[]
        ids=ordered[:limit];chosen=set(ids)
        evidence=[]
        if focus and remote:
            evidence=db.evidence(focus,doc)
        elif focus:
            evidence=[dict(r) for r in db.execute("""SELECT p.id,p.doc,p.locator,substr(p.text,1,160) excerpt FROM passage p
              JOIN doc d ON p.doc=d.name WHERE d.active AND p.owner=? AND (?='' OR p.doc=?) ORDER BY p.rowid LIMIT 10""",(focus,doc,doc))]
        return dict(nodes=[ns[k] for k in ids],edges=[e for e in es if e["src"] in chosen and e["dst"] in chosen],
                    total=len(ns),total_edges=len(es),matching=len(ordered),evidence=evidence)


def _tokens(text):
    words=re.findall(r"[\u3400-\u9fff]+|[a-z0-9]+",text.lower())
    stop={"如何","什么","哪些","需要","应该","可以","进行","以及","我们","时候","怎么"}
    for w in words:
        if w.isascii():yield w
        else:
            for i in range(len(w)-1):
                if w[i:i+2] not in stop:yield w[i:i+2]


def _profession_rows(db):
    if isinstance(db,neo.View):
        return db.rows("""MATCH (d:ERKDocument {space:$s})-[:ERK_HAS]->(p) WHERE d.active AND d.event IS NULL
            RETURN p.id AS id,d.name AS doc,p.locator AS locator,p.meta AS meta ORDER BY doc,p.seq""")
    return db.execute("""SELECT p.id,p.doc,p.locator,p.meta FROM passage p JOIN doc d ON d.name=p.doc
        WHERE d.active AND NOT EXISTS(SELECT 1 FROM brief_source b WHERE b.doc=d.name) ORDER BY p.doc,p.rowid""")


def review_groups(db,day):
    docs=editions.catalog(db);states=editions.statuses(docs,day)
    rows=[r for r in _profession_rows(db) if states[r["doc"]]["state"]=="可检索"]
    groups=editions.conflicts(rows,{d["name"]:d for d in docs})
    return docs,states,adjudication.annotate(db,groups,day)


def edition_review(day=None,code=""):
    from datetime import date
    day=date.fromisoformat(day or editions.today()).isoformat()
    with _reader() as db:
        docs,states,conflicts=review_groups(db,day)
        history=adjudication.records(db)
        history=[r for r in history if not code or any(s["document_id"]==code for s in r["group"]["sources"])]
        return dict(day=day,documents=[d|states[d["name"]] for d in docs if not code or d["code"]==code],
            conflicts=[g for g in conflicts if not code or any(s["document_id"]==code for s in g["sources"])],
            decisions=history,replays=adjudication.replays(db,[r["id"] for r in history]))


def edition_states(day):
    with _reader() as db:
        docs=editions.catalog(db)
    states=editions.statuses(docs,day)
    for d in docs:
        states[d["name"]].update(code=d["code"],edition=d["profile"].get("edition",""))
    return states


def search(question,k=None,*,cfg=None,model=None,event="",relation="",cutoff="",policy_on=None):
    cfg=rag_conf if cfg is None else cfg
    if k is None:
        k=cfg.get("knowledge", rag_conf["knowledge"])["top_k"]
    question=question.strip()
    if not question or len(question)>1000 or not 1<=k<=20:raise ValueError("问题需为 1–1000 字，结果数为 1–20")
    from rag.brief_graph import RELATIONS,requested_relation,counts,context
    if relation and (not event or relation not in RELATIONS):raise ValueError("请指定事件及支持的关系类型")
    if cutoff:cutoff=context(event,cutoff)["as_of"]
    if event and re.search(r"未到场|未抵达|没(?:有)?到场|尚未到达|没(?:有)?抵达",question):
        warning="当前简报关系未核实未到场名单。缺少到场回执的队伍仍须点名核对。"
        from rag.retrieval_trace import active
        audit=active.get()
        if audit is not None:audit["queries"].append(dict(query=question,mode="事件关系",warning=warning,hits=[]))
        return dict(documents=[],warning=warning,mode="事件关系",event=event,relation_filter="")
    if event and not relation:relation=requested_relation(question)
    quantities=counts(question) if event else set()
    identity=encoder(cfg);warning="";qvec=None
    try:
        model=model if model is not None else _model()
        rebuild(cfg,model)
        qvec=np.asarray(model.embed_query(question),dtype="float32")
        if not np.isfinite(qvec).all() or np.linalg.norm(qvec)==0:raise ValueError
        qvec=qvec/np.linalg.norm(qvec)
    except Exception:
        warning="向量服务不可用，本次采用关键词与关系检索";qvec=None
    with _reader() as db:
        remote=isinstance(db,neo.View)
        ns,es=db.graph(event=event,cutoff=cutoff) if remote else _graph(db,event=event,cutoff=cutoff)
        rows=db.candidates(identity,event,relation,cutoff) if remote else db.execute("""SELECT p.*,v.vec FROM passage p JOIN doc d ON p.doc=d.name LEFT JOIN vector v
                ON v.passage=p.id AND v.encoder=? LEFT JOIN brief_source b ON b.doc=p.doc WHERE d.active
                AND ((?='' AND b.doc IS NULL) OR (b.event=? AND json_extract(p.meta,'$.relation') IS NOT NULL))
                AND (?='' OR json_extract(p.meta,'$.relation')=?) AND (?='' OR julianday(b.as_of)<=julianday(?))
                ORDER BY p.rowid""",(identity,event,event,relation,relation,cutoff,cutoff)).fetchall()
        terms=set(_tokens(question))
        frequencies=Counter();lexical=[];total_length=0;corpus_size=0
        exact={key for key,n in ns.items() if any(len(t)>1 and t.casefold() in question.casefold()
               for t in [n["title"],*n["aliases"]])}
        linked={x for e in es if e["src"] in exact or e["dst"] in exact for x in (e["src"],e["dst"])}
        ranks=[[],[],[]];hits={}
        if remote and quantities:
            rows=[r for r in rows if quantities.issubset(counts("、".join(json.loads(r["meta"]).get("quantities",[]))))]
        from rag.retrieval_trace import active
        audit=active.get()
        groups=[]
        if not event:
            from datetime import date
            day=(audit["professional_scope"]["day"] if audit and audit.get("professional_scope") else
                 date.fromisoformat(policy_on or editions.today()).isoformat())
            docs=editions.catalog(db);states=editions.statuses(docs,day)
            rows=[r for r in rows if states[r["doc"]]["state"]=="可检索"]
        if not event and audit and audit.get("professional_scope"):
            scope=audit["professional_scope"]
            rows=[r for r in rows if norms.applies(json.loads(r["meta"]),**scope)
                  and norms.clause_applies(r["text"],scope["hazard"])]
        if not event:
            groups=adjudication.annotate(db,editions.conflicts(rows,{d["name"]:d for d in docs}),day)
            visible={r["id"] for r in rows}
            es=[dict(e,proof=valid[0],proofs=valid) for e in es if (valid:=[pid for pid in e["proofs"] if pid in visible])]
            linked={x for e in es if e["src"] in exact or e["dst"] in exact for x in (e["src"],e["dst"])}
        by_proof=defaultdict(list)
        for e in es:
            if e["rel"] in norms.RELATIONS:
                for pid in e["proofs"]:by_proof[pid].append(e)
        wants_rule=bool(re.search("负责|条件|职责|启用|核查|回报|报告|要求|规定|流程|应当|预案",question))
        scores_by_key={}
        if remote and qvec is not None:
            keys=[r["vector_key"] for r in rows if r["vector_key"]]
            try:
                scores_by_key=mv.similarities(identity,keys,qvec,max(40,k*6))
            except mv.VectorStoreError:
                warning="Milvus 不可用，本次采用关键词与关系检索";qvec=None
        for r in rows:
            cid=r["id"];title=ns[r["owner"]]["title"];text=r["text"]
            if not remote and quantities and not quantities.issubset(counts("、".join(json.loads(r["meta"]).get("quantities",[])))):
                continue
            meta=json.loads(r["meta"])
            tokens=list(_tokens(text+" "+title+" "+meta.get("section_path","")))
            matched=Counter(t for t in tokens if t in terms)
            frequencies.update(matched.keys())
            total_length+=len(tokens);corpus_size+=1
            overlap=len(matched)
            lex=overlap/max(1,len(terms)) + (1 if question in text else 0)
            sim=scores_by_key.get(r["vector_key"],0.) if remote else 0.
            if not remote and qvec is not None and r["vec"]:
                v=np.frombuffer(r["vec"],dtype="float32")
                if v.shape==qvec.shape:sim=float(v@qvec)
            exact_hit=r["owner"] in exact
            direct=any(e["src"] in exact or e["dst"] in exact for e in by_proof[cid])
            if not (relation or direct or (overlap and lex>=0.12) or exact_hit or sim>=0.69):
                continue
            if lex:lexical.append((cid,matched,len(tokens),question in text))
            if sim:ranks[1].append((sim,cid))
            if direct or exact_hit or relation or r["owner"] in linked:
                ranks[2].append(((3 if direct else 2 if exact_hit else 0.3)+lex,cid))
            hits[cid]=(r,lex,sim)
        avg_length=total_length/max(corpus_size,1) or 1
        for cid,matched,length,phrase in lexical:
            norm=1.2*(0.25+0.75*length/avg_length)
            bm25=sum(math.log1p((corpus_size-frequencies[t]+0.5)/(frequencies[t]+0.5))
                     * tf*2.2/(tf+norm) for t,tf in matched.items())
            ranks[0].append((bm25+int(phrase),cid))
        scores=defaultdict(float)
        for weight,rank in zip((1,1,0.85 if wants_rule else 0.45),ranks):
            for i,(_,cid) in enumerate(sorted(rank,reverse=True)[:max(40,k*6)]):scores[cid]+=weight/(20+i)
        result=[]
        for cid in sorted(scores,key=scores.get,reverse=True)[:k]:
            r,lex,sim=hits[cid]
            related=[dict(e,proof=cid) for e in by_proof[cid]]+[e for e in es if e["rel"] not in norms.RELATIONS and
                         (e["src"]==r["owner"] or e["dst"]==r["owner"])]
            if event:
                related=[dict(e,proof=cid) for e in related if cid in e["proofs"]]
            related.sort(key=lambda e:(e["proof"]!=cid,e["rel"] not in {"负责","执行条件","回报对象"},
                                       e["src"] not in exact and e["dst"] not in exact))
            result.append(dict(id=cid,source=r["doc"],locator=r["locator"],entity=ns[r["owner"]]["title"],
                node=r["owner"],content=r["text"],metadata=json.loads(r["meta"]),score=round(scores[cid],5),
                paths=[dict(source=ns[e["src"]]["title"],relation=e["rel"],target=ns[e["dst"]]["title"],proof=e["proof"]) for e in related[:3]]))
            if not event and result[-1]["metadata"].get("instructions"):
                neighbors=db.neighbors(r) if remote else _neighbors(db,r)
                result[-1]["context"]=[p for p in neighbors if not audit or not audit.get("professional_scope")
                                       or norms.clause_applies(p["text"],audit["professional_scope"]["hazard"])]
        mode="关键词＋图谱" if qvec is None else "向量＋关键词＋图谱"
        best={hit["id"] for hit in result}
        intent=question+" "+(audit or {}).get("professional_intent","")
        applicable=[g for g in groups if any(side["id"] in best for side in g["sources"]) or g["action"] in intent
                   or (g["condition"] in intent and g["subject"] in intent)]
        conflicts=[g for g in applicable if not g["decision"]]
        adoptions=[g["decision"] for g in applicable if g["decision"]]
        blocked={s["id"] for g in applicable for s in g["sources"]}
        if blocked:
            result=[h for h in result if h["id"] not in blocked]
            for h in result:
                h["context"]=[p for p in h.get("context",[]) if p["id"] not in blocked]
                h["paths"]=[e for e in h["paths"] if e["proof"] not in blocked]
            if conflicts:warning="；".join(filter(None,[warning,"条款冲突，须人工核定适用依据。"]))
        from rag.retrieval_trace import active
        audit=active.get()
        snapshots={}
        if audit is not None:
            for pid in blocked:
                snapshots[pid]=db.proof(pid) if remote else _proof(db,pid)
            for hit in result:
                for pid in [hit["id"],*[p["proof"] for p in hit["paths"]]]:
                    if pid not in audit["proofs"] and pid not in snapshots:
                        snapshots[pid]=db.proof(pid) if remote else _proof(db,pid)
    if audit is not None:
        audit["proofs"].update(snapshots)
        audit["queries"].append(dict(query=question,mode=mode,warning=warning,hits=result,conflicts=conflicts,adoptions=adoptions))
    return dict(documents=result,warning=warning,mode=mode,event=event,relation_filter=relation,conflicts=conflicts,adoptions=adoptions)
