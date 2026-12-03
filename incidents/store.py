import json
import os
from datetime import datetime
from pathlib import Path
from uuid import uuid4

import psycopg
from psycopg.rows import dict_row

REPORTS = """SELECT seq, area, subject, fact_type, kind, value, message, source, external_id,
                    observed_at, received_at, verifier, target, ST_X(position) AS lon,
                    ST_Y(position) AS lat FROM incident_ops.report WHERE incident_id=%s"""


def connect():
    dsn = os.getenv("INCIDENT_DATABASE_URL")
    opts = {}
    if not dsn:
        path = Path(os.environ.get("LOCALAPPDATA", ".")) / "EmergencyCommandPG17/connection.json"
        if not path.is_file():
            raise ValueError("请先运行 python -m incidents.start_db，或设置 INCIDENT_DATABASE_URL。")
        opts = json.loads(path.read_text(encoding="utf-8"))
    return psycopg.connect(dsn or "", **opts, row_factory=dict_row, connect_timeout=5)


def initialize():
    with connect() as db:
        db.execute("SELECT pg_advisory_xact_lock(17400957)")
        db.execute(Path(__file__).with_name("schema.sql").read_text(encoding="utf-8"))
        db.execute(Path(__file__).with_name("dispatch.sql").read_text(encoding="utf-8"))
        db.execute(Path(__file__).with_name("alerts.sql").read_text(encoding="utf-8"))
        db.execute(Path(__file__).with_name("placement.sql").read_text(encoding="utf-8"))
        db.execute(Path(__file__).with_name("field.sql").read_text(encoding="utf-8"))


def required(text):
    if not isinstance(text,str) or not text.strip():
        raise ValueError("名称、内容、来源及消息编号均不可为空。")
    return text.strip()


def timestamp(value):
    value = datetime.fromisoformat(value) if isinstance(value,str) else value
    if not isinstance(value,datetime) or value.utcoffset() is None:
        raise ValueError("时间必须含时区，例如 2026-11-26T09:10:00+08:00。")
    return value


def create(title, hazard, area, exercise=False):
    key = str(uuid4())
    with connect() as db:
        db.execute("INSERT INTO incident_ops.incident(id,title,hazard,exercise) VALUES (%s,%s,%s,%s)",
                   (key,required(title),required(hazard),exercise))
        db.execute("INSERT INTO incident_ops.area VALUES (%s,%s)", (key,required(area)))
    return key


def add_area(key, area):
    with connect() as db:
        db.execute("INSERT INTO incident_ops.area VALUES (%s,%s) ON CONFLICT DO NOTHING", (key,required(area)))


def replay(rows):
    """Reproduce what the desk knew at each receipt. Scope every fact to its area/object."""
    groups, facts, timeline = {}, {}, []
    for row in rows:
        k = (row["area"],row["fact_type"],row["subject"])
        active = groups.setdefault(k,{})
        if row["kind"] == "correct":
            active.pop(row["target"], None)
        active[row["seq"]] = row
        verified = [r for r in active.values() if r["kind"] != "report"]
        verified_time = max((r["observed_at"] for r in verified),default=None)
        confirmed = [r for r in verified if r["observed_at"] == verified_time]
        confirmed_targets = {r["target"] for r in confirmed}
        values = sorted({r["value"] for r in confirmed})
        # New unverified reports may require attention, but cannot erase a confirmed fact.
        pending = [r for r in active.values() if r["kind"]=="report" and
                   (verified_time is None or r["observed_at"] >= verified_time) and
                   r["seq"] not in confirmed_targets and
                   not (r["observed_at"]==verified_time and r["value"] in values)]
        last_pending = max((r["observed_at"] for r in pending),default=None)
        pending = [r for r in pending if r["observed_at"] == last_pending]
        fact = dict(area=k[0], fact_type=k[1], subject=k[2],
                    status=("conflict" if len(values)>1 else "verified" if values else "suspected"),
                    value=values[0] if len(values)==1 else None,
                    confirmed_evidence=[r["seq"] for r in confirmed],
                    observed_at=verified_time,
                    pending=[{"seq":r["seq"],"value":r["value"],"observed_at":r["observed_at"]} for r in pending])
        old = facts.get(k)
        version = old["version"] if old else 0
        changed = not old or any(old[name]!=v for name,v in fact.items())
        fact["version"] = version + int(bool(changed))
        facts[k] = fact
        timeline.append(dict(**row, fact_version=fact["version"], changed=bool(changed), fact_after=fact))
    return list(facts.values()), timeline


def view(key, through=None):
    if through is not None and through < 0:
        raise ValueError("接报序号不能为负。")
    with connect() as db:
        incident = db.execute("SELECT * FROM incident_ops.incident WHERE id=%s",(key,)).fetchone()
        if not incident:
            raise ValueError("事件不存在。")
        query = REPORTS + (" AND seq<=%s" if through is not None else "") + " ORDER BY seq"
        rows = db.execute(query,(key,through) if through is not None else (key,)).fetchall()
        areas = db.execute("SELECT name FROM incident_ops.area WHERE incident_id=%s ORDER BY name",(key,)).fetchall()
    facts, timeline = replay(rows)
    return dict(incident=incident, areas=[r["name"] for r in areas], report_count=len(rows), facts=facts, timeline=timeline)


def submit(key, *, area, subject, fact_type, kind, value, message, source, external_id,
           observed_at, verifier=None, target=None, lon=None, lat=None, exercise_received_at=None):
    area,subject,message,source,external_id = map(required,(area,subject,message,source,external_id))
    observed_at = timestamp(observed_at)
    if kind not in {"report","verify","correct"}:
        raise ValueError("无效的报告类型。")
    if fact_type=="headcount" and str(value).isascii() and str(value).isdigit():
        value = str(int(value))
    elif fact_type!="road" or value not in {"closed","open","unknown"}:
        raise ValueError("道路取值为 closed/open/unknown；人员数量为非负整数。")
    if kind == "report" and (target is not None or verifier is not None):
        raise ValueError("普通续报不能携带核实签名或更正引用。")
    if kind != "report":
        verifier = required(verifier)
        if not isinstance(target,int) or target<1:
            raise ValueError("核实或更正必须引用本事件中的原报告。")
    if (lon is None)!=(lat is None) or (lon is not None and not (-180<=lon<=180 and -90<=lat<=90)):
        raise ValueError("请成对提供有效的 WGS84 经纬度，或留空。")
    payload = dict(area=area,subject=subject,fact_type=fact_type,kind=kind,value=value,message=message,
                   source=source,external_id=external_id,observed_at=observed_at,verifier=verifier,
                   target=target,lon=lon,lat=lat)
    with connect() as db:
        incident = db.execute("SELECT exercise FROM incident_ops.incident WHERE id=%s FOR UPDATE",(key,)).fetchone()
        if not incident:
            raise ValueError("事件不存在。")
        if exercise_received_at is not None and not incident["exercise"]:
            raise ValueError("只有演练事件允许注入演练接收时间。")
        rows = db.execute(REPORTS+" ORDER BY seq",(key,)).fetchall()
        for r in rows:
            if (r["source"],r["external_id"]) == (source,external_id):
                if any(r[k]!=v for k,v in payload.items()):
                    raise ValueError("同一来源消息编号已有不同内容；请追加更正，原文不得覆盖。")
                facts,_ = replay(rows)
                return dict(seq=r["seq"], duplicate=True, facts=facts, report_count=len(rows))
        received = timestamp(exercise_received_at) if exercise_received_at else db.execute(
            "SELECT clock_timestamp() AS t").fetchone()["t"]
        if received < observed_at or (rows and received < rows[-1]["received_at"]):
            raise ValueError("观测时间不可晚于接收时间；补传请保留较早的观测时间。")
        if target is not None:
            ref = next((r for r in rows if r["seq"]==target),None)
            if not ref or (ref["area"],ref["subject"],ref["fact_type"])!=(area,subject,fact_type):
                raise ValueError("引用的报告不存在或不属于同一区域和对象。")
            if any(r["kind"]=="correct" and r["target"]==target for r in rows):
                raise ValueError("原记录已有更正，请引用修订后的报告。")
            if kind=="verify" and observed_at < ref["observed_at"]:
                raise ValueError("现场核实不得早于其引用的观测。")
            if kind=="correct" and observed_at!=ref["observed_at"]:
                raise ValueError("更正须针对尚未更正的原记录并保留原观测时间。")
        seq = len(rows)+1
        db.execute("""INSERT INTO incident_ops.report
            (incident_id,seq,area,subject,fact_type,kind,value,message,source,external_id,
             observed_at,received_at,verifier,target,position)
            VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,
                    ST_SetSRID(ST_MakePoint(%s::float8,%s::float8),4326))""",
            (key,seq,area,subject,fact_type,kind,value,message,source,external_id,observed_at,received,
             verifier,target,lon,lat))
        facts, timeline = replay([*rows,dict(**payload,seq=seq,received_at=received)])
        if fact_type == "road" and timeline[-1]["changed"]:
            from incidents.alerts import road_changed
            road_changed(db, key, seq, timeline[-1]["fact_after"])
        return dict(seq=seq,duplicate=False,facts=facts,report_count=seq,changed=timeline[-1]["changed"])
