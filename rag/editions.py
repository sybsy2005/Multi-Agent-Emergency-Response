"""Explicit edition lineage and conservative, source-bound opposition checks."""
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from hashlib import sha256
import json
from pathlib import Path
import re
import unicodedata


def today():
    return datetime.now(timezone(timedelta(hours=8))).date().isoformat()


def inferred_id(name):
    return "KB-"+sha256(unicodedata.normalize("NFKC",name).encode()).hexdigest()[:16].upper()


def graph_links(tx,space,rows):
    tx.run("""UNWIND $rows AS row MATCH (d:ERKDocument {space:$s,name:row.name})
        SET d.document_id=row.code,d.edition=row.edition,d.supersedes=row.prior""",s=space,
        rows=[dict(name=d["name"],code=d["code"],edition=d["profile"].get("edition"),
                   prior=d["profile"].get("supersedes")) for d in rows]).consume()
    tx.run("""MATCH (new:ERKDocument {space:$s}),(old:ERKDocument {space:$s})
        WHERE new.document_id IN $codes AND new.document_id=old.document_id AND new.supersedes=old.edition
        MERGE (new)-[:ERK_REPLACES]->(old)""",s=space,codes=list({d["code"] for d in rows})).consume()


def catalog(db):
    from rag.neo4j_store import View
    if isinstance(db,View):
        rows=db.rows("""MATCH (d:ERKDocument {space:$s}) WHERE d.event IS NULL
            CALL (d) { MATCH (d)-[:ERK_HAS]->(p) RETURN p.meta AS meta ORDER BY p.seq LIMIT 1 }
            RETURN d.name AS name,d.active AS active,d.deleted AS deleted,d.sha AS sha,d.version AS version,meta ORDER BY name""")
    else:
        rows=db.execute("""SELECT d.name,d.active,d.deleted,d.sha,d.version,(SELECT p.meta FROM passage p WHERE p.doc=d.name
            ORDER BY p.rowid LIMIT 1) meta FROM doc d LEFT JOIN brief_source b ON d.name=b.doc
            WHERE b.doc IS NULL ORDER BY d.name""")
    result=[]
    for row in rows:
        profile=json.loads(row["meta"] or "{}").get("source_profile",{})
        result.append(dict(name=row["name"],active=bool(row["active"]),deleted=bool(row["deleted"]),sha=row["sha"],version=row["version"],
                           profile=profile,code=profile.get("document_id") or inferred_id(row["name"])))
    return result


def exercise(p):
    return "演练" in " ".join(p.get(k,"") for k in ("applicability","source_title","jurisdiction"))


def scope(p):
    return tuple(p.get(k,"").strip() for k in ("jurisdiction","hazard","applicability"))+(exercise(p),)


def resolve_upload(name,profile,records,sha):
    """Reusing an original filename for a new edition must not overwrite its predecessor."""
    code=profile.get("document_id")
    if not code:return name
    same=[d for d in records if d["code"]==code and d["profile"].get("edition")==profile.get("edition")]
    if same:return same[0]["name"]
    occupied=next((d for d in records if d["name"]==name),None)
    if occupied and not occupied["profile"].get("document_id") and not occupied["profile"].get("edition") and occupied["sha"]==sha:
        return name
    if occupied and (occupied["profile"].get("edition") or occupied["code"]!=code or profile.get("supersedes")):
        file=Path(name)
        suffix=sha256((code+"\0"+profile.get("edition","")).encode()).hexdigest()[:16]
        return f"{file.stem[:160]}〔{suffix}〕{file.suffix}"
    return name


def validate(name,sha,p,records):
    old=next((d for d in records if d["name"]==name),None)
    if old and old["profile"].get("document_id") and old["profile"].get("edition"):
        if sha!=old["sha"] or p!=old["profile"]:
            raise ValueError("已登记的版次需保留原文和适用范围。请以新版本明确替代旧版")
        return
    if old and old["profile"].get("document_id") and old["code"]!=p.get("document_id"):
        raise ValueError("已登记的资料编号不能改作另一份资料")
    if not p.get("document_id"):return
    family=[d for d in records if d["code"]==p["document_id"] and d["name"]!=name]
    if any(d["profile"].get("edition")==p.get("edition") for d in family):
        raise ValueError("同一资料编号和版次已经登记，请重新预览")
    prior=p.get("supersedes")
    if not family and not prior:return
    previous=next((d["profile"] for d in family if prior and d["profile"].get("edition")==prior),None)
    if not previous:raise ValueError("须明确填写同一资料编号下已登记的前一版次")
    if any(d["profile"].get("supersedes")==prior for d in family):
        raise ValueError("该前版已被其他版次替代，请核对版本链")
    if scope(previous)!=scope(p):raise ValueError("整版替代须具有一致的辖区、灾种及适用范围")
    if p["valid_from"]<=previous.get("valid_from",""):
        raise ValueError("新版生效日须晚于前版生效日")


def statuses(records,day):
    replaced={(d["code"],d["profile"]["supersedes"]):d["profile"]["edition"] for d in records
              if d["profile"].get("supersedes") and day and d["profile"]["valid_from"]<=day}
    states={}
    for d in records:
        p=d["profile"];by=replaced.get((d["code"],p.get("edition")))
        if not d["active"]:state="已归档"
        elif not day and (p.get("valid_from") or p.get("valid_until")):state="日期待核"
        elif p.get("valid_from") and day<p["valid_from"]:state="未生效"
        elif by:state="已被替代"
        elif p.get("valid_until") and day>=p["valid_until"]:state="已到期"
        else:state="可检索"
        states[d["name"]]=dict(state=state,replaced_by=by)
    return states


def opposition(rule):
    """Recognize only explicit, simple duties or prohibitions about the same operation."""
    quote=rule["quote"];condition=rule["condition"]
    if not condition:return None
    body=quote.partition(condition)[2].strip(" ，,：:\n。；;")
    m=re.fullmatch(r"([^，,。；;：:]{1,48}?)(不得|严禁|禁止|不应|必须|应当|应该|应(?!急|用|对)|须|可以|允许)([^，,。；;！？]+)",body)
    if not m or re.search(r"除非|但|否则|并非|不必|无需|不再|不得不",body):return None
    subject,modal,action=m.groups()
    if action.startswith(("不","未","禁止","暂缓","暂停")):return None
    stance="禁止" if modal in ("不得","禁止","严禁","不应") else "允许" if modal in ("可以","允许") else "要求"
    return (subject.strip(),condition.strip(),action.strip()),stance


def conflicts(rows,docs):
    groups=defaultdict(list)
    for row in rows:
        meta=json.loads(row["meta"]);p=meta.get("source_profile",{})
        if not p.get("jurisdiction") or not p.get("hazard"):continue
        for rule in meta.get("instructions",[]):
            claim=opposition(rule)
            if not claim:continue
            (subject,condition,action),stance=claim
            groups[(*scope(p),subject,condition,action)].append(dict(id=row["id"],name=row["doc"],
                document_id=docs[row["doc"]]["code"],edition=p.get("edition",""),locator=row["locator"],
                quote=rule["quote"],stance=stance,revision=docs[row["doc"]].get("version"),sha=docs[row["doc"]].get("sha")))
    return [dict(jurisdiction=k[0],hazard=k[1],applicability=k[2],subject=k[-3],condition=k[-2],action=k[-1],
                 sources=items) for k,items in groups.items() if any(s["stance"]=="禁止" for s in items)
            and any(s["stance"]!="禁止" for s in items)]
