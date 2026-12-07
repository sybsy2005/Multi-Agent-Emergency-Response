"""Append-only decisions for an exact set of conflicting clauses on one review date."""
from datetime import datetime, timedelta, timezone
from hashlib import sha256
import json
from uuid import uuid4


def stamp():
    return datetime.now(timezone(timedelta(hours=8))).isoformat(timespec="microseconds")


def fingerprint(value):
    return sha256(json.dumps(value,ensure_ascii=False,sort_keys=True,separators=(",",":")).encode()).hexdigest()


def describe(groups):
    for group in groups:
        for side in group["sources"]:
            side["choice"]=fingerprint({k:v for k,v in side.items() if k!="choice"})
        group["key"]=fingerprint([group[k] for k in ("jurisdiction","hazard","applicability","subject","condition","action")]+
                                 [sorted(s["choice"] for s in group["sources"])])
    return groups


def records(db,day=None):
    from rag.neo4j_store import View
    if isinstance(db,View):
        if not db.rows("MATCH (c:ERKCatalog {space:$s}) RETURN c[$marker] AS present",marker="has_decisions")[0]["present"]:
            return []
        rows=db.rows("""MATCH (a:ERKClauseDecision {space:$s}) WHERE $day IS NULL OR a.day=$day
            RETURN a.body AS body ORDER BY a.seq DESC""",day=day)
    else:
        rows=db.execute("SELECT body FROM clause_decision WHERE (? IS NULL OR day=?) ORDER BY seq DESC",(day,day))
    return [json.loads(r["body"]) for r in rows]


def annotate(db,groups,day):
    latest={}
    if groups:
        for record in records(db,day):latest.setdefault(record["key"],record)
    for g in describe(groups):
        g["decision"]=latest.get(g["key"])
    return groups


def write(fn):
    from rag import knowledge_graph as kg,neo4j_store as neo
    if neo.enabled():
        def work(tx):
            neo.lock(tx)
            return fn(neo.View(tx))
        with neo.session() as s:return s.execute_write(work)
    with kg.database() as db:
        db.execute("BEGIN IMMEDIATE")
        db.execute("UPDATE state SET revision=revision+1")
        return fn(db)


def decide(day,key,choice,reason,actor,previous):
    from datetime import date
    from rag import knowledge_graph as kg,neo4j_store as neo
    day=date.fromisoformat(day).isoformat()
    if not isinstance(reason,str) or not 1<=len(reason.strip())<=1000:raise ValueError("请填写采用理由，最多 1000 字")
    reason=reason.strip()
    def work(db):
        groups=kg.review_groups(db,day)[2]
        g=next((g for g in groups if g["key"]==key),None)
        if not g:raise ValueError("冲突原文、版次或适用范围已变化，请刷新复核")
        side=next((s for s in g["sources"] if s["choice"]==choice),None)
        if not side:raise ValueError("请选择本次冲突中的具体原句")
        last=g["decision"]
        if last and (last["selected"]["choice"],last["reason"],last["actor"])==(choice,reason,actor):
            return last
        if (last["id"] if last else None)!=previous:raise ValueError("其他核定已先提交，请刷新后检查")
        return save_decision(db,day,g,side,reason,actor,previous)
    return write(work)


def save_decision(db,day,g,side,reason,actor,previous=None):
    from rag import neo4j_store as neo
    record=dict(id=uuid4().hex,key=g["key"],day=day,actor=actor,reason=reason,at=stamp(),
                previous=previous,selected=side,group={k:v for k,v in g.items() if k!="decision"})
    body=json.dumps(record,ensure_ascii=False)
    if isinstance(db,neo.View):
        db.rows("""MATCH (c:ERKCatalog {space:$s}) SET c.has_decisions=true CREATE (a:ERKClauseDecision {
            space:$s,id:$id,day:$day,seq:c.revision,body:$body}) RETURN a.id AS id""",id=record["id"],day=day,body=body)
    else:db.execute("INSERT INTO clause_decision(id,day,body) VALUES(?,?,?)",(record["id"],day,body))
    return record


def replays(db,ids):
    from rag.neo4j_store import View
    if not ids:return []
    if isinstance(db,View):
        if not db.rows("MATCH (c:ERKCatalog {space:$s}) RETURN c[$marker] AS present",marker="has_decision_runs")[0]["present"]:
            return []
        rows=db.rows("""MATCH (r:ERKDecisionRun {space:$s}) WHERE r.decision IN $ids
                        RETURN r.body AS body ORDER BY r.at DESC""",ids=list(ids))
    else:
        rows=db.execute("SELECT body FROM clause_replay WHERE decision IN (SELECT value FROM json_each(?)) ORDER BY rowid DESC",
                        (json.dumps(list(ids)),))
    return [json.loads(row["body"]) for row in rows]


def replay(decision_id,actor):
    from time import perf_counter
    from rag import knowledge_graph as kg,neo4j_store as neo
    from incidents.report_input import parse_input
    from Agent.evacuation_guidance import EvacuationGuidanceAgent
    from tools.langchain_tools import KnowledgeSearchTool
    from model.local_delivery import brief_runtime
    from utils.config_handler import load_rag_config
    def current(db,r):
        groups=kg.review_groups(db,r["day"])[2]
        return any((g["decision"] or {}).get("id")==r["id"] for g in groups)
    with kg._reader() as db:
        record=next((r for r in records(db) if r["id"]==decision_id),None)
        if not record or not current(db,record):raise ValueError("该核定已失效或已被重新核定，请刷新")
    g=record["group"]
    if "演练" not in g["applicability"]+g["jurisdiction"]:raise ValueError("在线岗位重跑仅用于演练规程")
    cfg=load_rag_config()
    if cfg["chat_provider"]!="ollama":raise ValueError("在线演练请使用本地 Ollama 聊天模型")
    scenario=f"{g['hazard']} {g['jurisdiction']} 历史演练，研判时点为北京时间{record['day']} 09:00。{g['condition']}，请为{g['subject']}核查“{g['action']}”的适用条款并报告依据；现场执行情况待核。"
    out=dict(id=uuid4().hex,decision=decision_id,actor=actor,at=stamp(),model=cfg["ollama"]["model"],scenario=scenario)
    start=perf_counter()
    token=brief_runtime.set(dict(num_ctx=8192,num_gpu=10,num_batch=32,use_mmap=True))
    try:
        result=EvacuationGuidanceAgent(tools=[KnowledgeSearchTool()]).process(dict(user_input=scenario,
                       disaster_info=parse_input(scenario),agent_results={}))
        if not result.success:raise ValueError("本地模型或检索服务未完成研判")
        trace=result.data["knowledge_trace"];side=record["selected"]
        ids={c["hit"]["id"] for c in trace["citations"]}
        rejected={s["id"] for s in g["sources"] if s["id"]!=side["id"]}
        matched=any(c.get("decision_id")==decision_id and c["hit"]["id"]==side["id"] and
                    any(u["quote"]==side["quote"] for u in c["uses"]) for c in trace["citations"])
        out.update(matched=matched and not bool(ids & rejected),output=result.output,cited=sorted(ids),status="完成")
    except Exception as exc:
        out.update(status="失败",matched=False,output=f"岗位重跑失败（{type(exc).__name__}）。请检查本机模型服务后重试。",cited=[])
    finally:brief_runtime.reset(token)
    out["seconds"]=round(perf_counter()-start,3)
    def save(db):
        if not current(db,record):out.update(status="核定已变化",matched=False)
        body=json.dumps(out,ensure_ascii=False)
        if isinstance(db,neo.View):
            db.rows("""MATCH (c:ERKCatalog {space:$s}) SET c.has_decision_runs=true
                       CREATE (r:ERKDecisionRun {space:$s,id:$id,decision:$decision,at:$at,body:$body})
                       RETURN r.id AS id""",id=out["id"],decision=decision_id,at=out["at"],body=body)
        else:db.execute("INSERT INTO clause_replay VALUES(?,?,?)",(out["id"],decision_id,body))
        return out
    return write(save)
