"""The field device needs only its SQLite file to read the cached order or record transfers."""
from contextlib import contextmanager
from datetime import datetime
import json
from pathlib import Path
import sqlite3
from urllib.parse import urlparse
from uuid import uuid4

import requests


@contextmanager
def local(path):
    path=Path(path)
    path.parent.mkdir(parents=True,exist_ok=True)
    db=sqlite3.connect(path,timeout=10)
    db.row_factory=sqlite3.Row
    try:
        db.executescript("""CREATE TABLE IF NOT EXISTS device(id INTEGER PRIMARY KEY CHECK(id=1), device_id TEXT NOT NULL,
                              snapshot TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS outbox(id TEXT PRIMARY KEY,person TEXT NOT NULL,version INTEGER NOT NULL,
                  payload TEXT NOT NULL,server_ack TEXT, UNIQUE(person,version));""")
        db.execute("BEGIN IMMEDIATE")
        with db: yield db
    finally:
        db.close()


def remote(url,path,token,data=None):
    base=urlparse(url)
    if (base.scheme!="https" and not (base.scheme=="http" and base.hostname in {"localhost","127.0.0.1","::1"})) or base.username:
        raise ValueError("仅支持本机 HTTP 或 HTTPS 接入地址。")
    with requests.Session() as client:
        client.trust_env=False
        headers={"Authorization":"Bearer "+token}
        if isinstance(data,bytes): headers["Content-Type"]="text/csv; charset=utf-8"
        reply=client.request("GET" if data is None else "POST",url.rstrip("/")+path,
                             headers=headers,**({"data":data} if isinstance(data,bytes) else {"json":data}),
                             allow_redirects=False,timeout=(3,15))
        if reply.status_code!=200:
            raise ValueError(f"接入端拒绝请求：HTTP {reply.status_code} {reply.text[:200]}")
        return reply.json()


def cache(path,url,token,plan_id):
    snap=remote(url,"/plans/"+str(plan_id)+"/snapshot",token)
    with local(path) as db:
        old=db.execute("SELECT * FROM device").fetchone()
        if old:
            previous=json.loads(old["snapshot"])
            if any(previous[k]!=snap[k] for k in ("incident_id","team","plan_id","order_id")):
                raise ValueError("此设备文件已绑定其他队伍或清单，请选独立文件。")
            if snap["version"]<previous["version"]:
                raise ValueError("拒绝用旧快照覆盖新版本。")
        db.execute("INSERT INTO device VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET snapshot=excluded.snapshot",
                   (old["device_id"] if old else str(uuid4()),json.dumps(snap,ensure_ascii=False)))
    return snap


def record(path,people,observed_at):
    observed=datetime.fromisoformat(observed_at)
    if observed.utcoffset() is None: raise ValueError("观测时间须包含时区。")
    with local(path) as db:
        device=db.execute("SELECT * FROM device").fetchone()
        if not device: raise ValueError("设备尚未缓存已签收任务。")
        snap=json.loads(device["snapshot"]); roster={p["person"]:p["site"] for p in snap["people"]}
        ids=[]
        for p in people:
            if p not in roster: raise ValueError("人员不在本队离线名册中："+p)
            prior=db.execute("SELECT * FROM outbox WHERE person=? AND version=?",(p,snap["version"])).fetchone()
            if prior:
                if datetime.fromisoformat(json.loads(prior["payload"])["observed_at"])!=observed:
                    raise ValueError("本设备已有不同时间的同人同版回执，请核对。")
                ids.append(prior["id"]);continue
            evt={k:snap[k] for k in ("plan_id","order_id","team","version")}
            evt.update(id=str(uuid4()),device=device["device_id"],person=p,site=roster[p],
                       observed_at=observed.isoformat())
            db.execute("INSERT INTO outbox(id,person,version,payload) VALUES(?,?,?,?)",
                       (evt["id"],p,snap["version"],json.dumps(evt)))
            ids.append(evt["id"])
    return ids


def status(path):
    with local(path) as db:
        dev=db.execute("SELECT * FROM device").fetchone()
        pending=db.execute("SELECT count(*) FROM outbox WHERE server_ack IS NULL").fetchone()[0]
        total=db.execute("SELECT count(*) FROM outbox").fetchone()[0]
    return dict(total=total,pending=pending,synced=total-pending,snapshot=json.loads(dev["snapshot"]) if dev else None)


def sync(path,url,token,*,resend=False):
    with local(path) as db:
        dev=db.execute("SELECT snapshot FROM device").fetchone()
        if not dev: raise ValueError("设备未初始化")
        plan=json.loads(dev["snapshot"])["plan_id"]
        rows=db.execute("SELECT payload FROM outbox "+("" if resend else "WHERE server_ack IS NULL")+" ORDER BY rowid").fetchall()
    replies=[]
    for offset in range(0,len(rows),200):
        batch=[json.loads(r["payload"]) for r in rows[offset:offset+200]]
        ack=remote(url,"/plans/"+plan+"/receipts",token,batch)
        if (not isinstance(ack,list) or len(ack)!=len(batch) or
                {r["id"] for r in ack}!={e["id"] for e in batch} or
                any(r["status"] not in {"new","duplicate"} or not r.get("received_at") for r in ack)):
            raise ValueError("服务器回执不完整，保留本地队列。")
        with local(path) as db:
            db.executemany("UPDATE outbox SET server_ack=? WHERE id=?",[(json.dumps(r),r["id"]) for r in ack])
        replies.extend(ack)
    return dict(uploaded=len(replies),new=sum(r["status"]=="new" for r in replies),
                duplicates=sum(r["status"]=="duplicate" for r in replies),
                old_version=sum(r["old_version"] for r in replies))
