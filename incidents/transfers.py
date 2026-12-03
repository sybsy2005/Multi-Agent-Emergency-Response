"""Two independent ledgers: team transfer evidence and department check-in evidence."""
from collections import Counter, defaultdict
import csv
import hashlib
import io
import re
import secrets
from uuid import UUID, uuid4

from incidents import dispatch, store


def person_ref(value):
    if not isinstance(value,str) or not re.fullmatch(r"[A-Za-z][A-Za-z0-9_-]{1,47}",value):
        raise ValueError("请使用事件内的匿名人员编号。")
    return value


def manifest(db, a, plan_id, *, team=False):
    row=db.execute("""SELECT m.*,p.result,p.current_hold,p.as_of FROM incident_ops.transfer_manifest m
        JOIN incident_ops.placement_plan p ON p.id=m.plan_id
        WHERE m.plan_id=%s AND m.incident_id=%s""",(plan_id,a["incident_id"])).fetchone()
    if not row:
        raise ValueError("本事件无此转移清单。")
    if team:
        dispatch.order_for(db,a,row["order_id"])
    return row


def bind(token,plan_id,order_id,people):
    """Freeze an explicit roster. A headcount alone cannot identify individuals."""
    roster={}
    for entry in people:
        person=person_ref(entry["person"])
        if person in roster:
            raise ValueError("名册含重复人员编号")
        site,team=entry.get("site"),entry.get("team")
        if (site is None)!=(team is None) or (site is not None and (not site or not team)):
            raise ValueError("已安排人员必须同时指定安置点及队伍。")
        roster[person]=(site,team)
    with store.connect() as db:
        a=dispatch.actor(db,token,"commander")
        order=dispatch.order_for(db,a,order_id)
        plan=db.execute("SELECT * FROM incident_ops.placement_plan WHERE id=%s AND incident_id=%s FOR UPDATE",
                        (plan_id,a["incident_id"])).fetchone()
        if not plan or not plan["current_hold"]:
            raise ValueError("需使用本事件有效占位的安置方案。")
        allocations={s["id"]:s["allocated"] for s in plan["result"]["sites"] if s["allocated"]}
        if len(roster)!=plan["result"]["demand"] or Counter(s for s,_ in roster.values() if s)!=allocations:
            raise ValueError("名册总数或各点分配与预留方案不符。")
        assigned={r["team"] for r in db.execute("SELECT team FROM incident_ops.recipient WHERE order_id=%s",(order_id,))}
        if not {t for _,t in roster.values() if t}.issubset(assigned):
            raise ValueError("名册内队伍未获此任务。")
        exists=db.execute("SELECT order_id FROM incident_ops.transfer_manifest WHERE plan_id=%s",(plan_id,)).fetchone()
        if exists:
            previous={r["person"]:(r["site"],r["team"]) for r in db.execute(
                "SELECT * FROM incident_ops.transfer_member WHERE plan_id=%s",(plan_id,))}
            if exists["order_id"]!=order["id"] or previous!=roster:
                raise ValueError("已启用的名册不能覆盖。")
            return
        db.execute("INSERT INTO incident_ops.transfer_manifest VALUES (%s,%s,%s)",(plan_id,a["incident_id"],order_id))
        with db.cursor() as cur:
            cur.executemany("INSERT INTO incident_ops.transfer_member VALUES (%s,%s,%s,%s,%s)",
                            [(plan_id,a["incident_id"],p,s,t) for p,(s,t) in roster.items()])


def download(token,plan_id):
    with store.connect() as db:
        a=dispatch.actor(db,token,"team")
        m=manifest(db,a,plan_id,team=True)
        current=dispatch.latest(db,m["order_id"])
        rec=db.execute("SELECT ack_at FROM incident_ops.delivery WHERE order_id=%s AND team=%s AND version=%s",
                       (m["order_id"],a["name"],current["version"])).fetchone()
        if not m["current_hold"] or current["action"]=="cancel" or not rec or not rec["ack_at"]:
            raise ValueError("下载前须有有效预留并签收当前指令。")
        people=db.execute("SELECT person,site FROM incident_ops.transfer_member WHERE plan_id=%s AND team=%s ORDER BY person",
                          (plan_id,a["name"])).fetchall()
        allowed={r["site"] for r in people}
        result=m["result"]
        sites=[{k:s[k] for k in ("id","name","route")} for s in result["sites"] if s["id"] in allowed]
        needed={node for s in sites if s["route"] for node in s["route"]["nodes"]}
        return dict(plan_id=str(m["plan_id"]),incident_id=str(a["incident_id"]),team=a["name"],exercise=a["exercise"],
                    order_id=str(m["order_id"]),version=current["version"],body=current["body"],people=people,
                    as_of=result["as_of"],downloaded_at=db.execute("SELECT clock_timestamp() AS t").fetchone()["t"].isoformat(),
                    sites=sites,nodes_wgs84={n:result["nodes_wgs84"][n] for n in needed})


def upload(token,plan_id,events):
    """Atomic batch. Retry IDs survive device restart and a lost HTTP response."""
    if not isinstance(events,list) or not 1<=len(events)<=200:
        raise ValueError("每批支持 1–200 条回执。")
    with store.connect() as db:
        a=dispatch.actor(db,token,"team")
        m=manifest(db,a,plan_id,team=True)
        current=dispatch.latest(db,m["order_id"])
        now=db.execute("SELECT clock_timestamp() AS t").fetchone()["t"]
        response=[]
        for e in sorted(events,key=lambda row:row["id"]):
            event_id=UUID(e["id"])
            p=person_ref(e["person"])
            member=db.execute("SELECT team,site FROM incident_ops.transfer_member WHERE plan_id=%s AND person=%s",
                              (plan_id,p)).fetchone()
            if not member or member["team"]!=a["name"] or e["site"]!=member["site"]:
                raise PermissionError("人员不属于本队或目的地与名册不符。")
            if UUID(e["plan_id"])!=m["plan_id"] or UUID(e["order_id"])!=m["order_id"] or e["team"]!=a["name"]:
                raise PermissionError("回执与本任务不匹配。")
            version=e["version"]; observed=store.timestamp(e["observed_at"])
            if type(version) is not int or version<1:
                raise ValueError("无效指令版本。")
            signed=db.execute("""SELECT d.ack_at,v.action FROM incident_ops.delivery d JOIN incident_ops.directive v
                USING(order_id,version) WHERE order_id=%s AND version=%s AND team=%s""",(m["order_id"],version,a["name"])).fetchone()
            if (not signed or not signed["ack_at"] or signed["action"]=="cancel" or not m["as_of"]<=observed<=now
                    or (not a["exercise"] and observed<signed["ack_at"])):
                raise ValueError("指令签收状态或回执观测时间不符。")
            payload=dict(plan_id=m["plan_id"],person=p,team=a["name"],site=member["site"],device=UUID(e["device"]),
                         order_id=m["order_id"],version=version,observed_at=observed)
            inserted=db.execute("""INSERT INTO incident_ops.field_receipt
                (id,plan_id,person,team,site,device,order_id,version,observed_at) VALUES(%s,%s,%s,%s,%s,%s,%s,%s,%s)
                ON CONFLICT(id) DO NOTHING RETURNING received_at""",(event_id,*payload.values())).fetchone()
            if not inserted:
                old=db.execute("SELECT * FROM incident_ops.field_receipt WHERE id=%s",(event_id,)).fetchone()
                if any(old[k]!=v for k,v in payload.items()):
                    raise ValueError("回执编号已对应不同内容，拒绝覆盖。")
            response.append(dict(id=str(event_id),status="new" if inserted else "duplicate",
                                 received_at=(inserted or old)["received_at"].isoformat(),
                                 old_version=version!=current["version"] or not m["current_hold"] or current["action"]=="cancel"))
    return response


def authorize_source(commander_token,plan_id,site,department,*,token=None):
    with store.connect() as db:
        a=dispatch.actor(db,commander_token,"commander"); m=manifest(db,a,plan_id)
        if site not in {s["id"] for s in m["result"]["sites"]}:
            raise ValueError("安置点不在本事件方案中。")
        token=token or secrets.token_urlsafe(32)
        if len(token)<32: raise ValueError("部门接入凭据过短。")
        department=store.required(department)
        db.execute("""INSERT INTO incident_ops.arrival_source VALUES (%s,%s,%s,%s,%s)
                      ON CONFLICT(incident_id,department,site) DO NOTHING""",
                   (uuid4(),a["incident_id"],department,site,dispatch.token_hash(token)))
        old=db.execute("SELECT token_hash FROM incident_ops.arrival_source WHERE incident_id=%s AND department=%s AND site=%s",
                       (a["incident_id"],department,site)).fetchone()
        if old["token_hash"]!=dispatch.token_hash(token):
            raise ValueError("该来源已有独立凭据。")
    return token


COLUMNS=["incident_id","site","record_id","person","arrived_at"]


def import_csv(token,raw):
    """Authenticated site export, independent of team evidence. Reject conflicting files atomically."""
    digest=hashlib.sha256(raw).hexdigest()
    reader=csv.DictReader(io.StringIO(raw.decode("utf-8-sig"),newline=""),strict=True)
    if reader.fieldnames!=COLUMNS:
        raise ValueError("部门 CSV 表头应为 "+",".join(COLUMNS))
    with store.connect() as db:
        src=db.execute("SELECT * FROM incident_ops.arrival_source WHERE token_hash=%s FOR UPDATE",
                       (dispatch.token_hash(token),)).fetchone()
        if not src: raise PermissionError("安置点接口凭据无效。")
        now=db.execute("SELECT clock_timestamp() AS t").fetchone()["t"]
        new=duplicates=0
        for line,row in enumerate(reader,2):
            if None in row or None in row.values() or row["incident_id"]!=str(src["incident_id"]) or row["site"]!=src["site"]:
                raise ValueError(f"CSV 第 {line} 行字段数或事件、安置点范围不符。")
            dt=store.timestamp(row["arrived_at"]); p=person_ref(row["person"]); ext=store.required(row["record_id"])
            if dt>now: raise ValueError(f"CSV 第 {line} 行到达时间在未来。")
            old=db.execute("SELECT person,arrived_at FROM incident_ops.arrival_record WHERE source_id=%s AND external_id=%s",
                           (src["id"],ext)).fetchone()
            if old:
                if (old["person"],old["arrived_at"])!=(p,dt):
                    raise ValueError(f"CSV 第 {line} 行记录编号冲突，本批未入账。")
                duplicates+=1
            else:
                db.execute("""INSERT INTO incident_ops.arrival_record(source_id,external_id,person,arrived_at,first_file_sha256)
                              VALUES(%s,%s,%s,%s,%s)""",(src["id"],ext,p,dt,digest))
                new+=1
    return dict(department=src["department"],site=src["site"],sha256=digest,new=new,duplicates=duplicates)


def reconcile(token,plan_id):
    with store.connect() as db:
        db.execute("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY")
        a=dispatch.actor(db,token,"commander"); m=manifest(db,a,plan_id)
        members,team,arrivals=receipt_rows(db,a,plan_id)
    return compare_receipts(a,plan_id,m,members,team,arrivals)


def receipt_rows(db,a,plan_id):
    members=db.execute("SELECT person,site,team FROM incident_ops.transfer_member WHERE plan_id=%s ORDER BY person",
                       (plan_id,)).fetchall()
    team=db.execute("""SELECT id,person,team,site,version,observed_at,received_at FROM incident_ops.field_receipt
                       WHERE plan_id=%s ORDER BY received_at,id""",(plan_id,)).fetchall()
    arrivals=db.execute("""SELECT s.department,s.site,r.external_id,r.person,r.arrived_at,r.imported_at,r.first_file_sha256,
         EXISTS(SELECT 1 FROM incident_ops.transfer_member x JOIN incident_ops.placement_plan pp ON pp.id=x.plan_id
                WHERE x.incident_id=s.incident_id AND x.person=r.person AND x.plan_id<>%s
                  AND pp.as_of<=r.arrived_at) AS ambiguous_manifest
         FROM incident_ops.arrival_source s JOIN incident_ops.arrival_record r ON s.id=r.source_id
         WHERE s.incident_id=%s ORDER BY r.arrived_at,r.external_id""",(plan_id,a["incident_id"])).fetchall()
    return members,team,arrivals


def compare_receipts(a,plan_id,m,members,team,arrivals):
    sent=defaultdict(list); arrived=defaultdict(list)
    for row in team: sent[row["person"]].append(row)
    for row in arrivals: arrived[row["person"]].append(row)
    groups=defaultdict(list); rows=[]
    for member in members:
        p,s=member["person"],member["site"]
        receipts=sent[p]
        admissions=[r for r in arrived[p] if r["arrived_at"]>=m["as_of"] and not r["ambiguous_manifest"]]
        unresolved=[r for r in arrived[p] if r not in admissions]
        target=bool(s and any(r["site"]==s for r in admissions))
        timing_issue=bool(receipts and admissions and
                          max(r["arrived_at"] for r in admissions)<min(r["observed_at"] for r in receipts))
        if len({r["site"] for r in admissions})>1: status="multiple_sites"
        elif timing_issue: status="time_conflict"
        elif target: status="matched" if receipts else "site_only"
        elif admissions: status="other_site" if s else "unassigned_arrived"
        elif unresolved: status="unlinked_arrival"
        elif not s: status="unallocated"
        else: status="team_only" if receipts else "no_evidence"
        groups[status].append(p)
        rows.append(dict(**member,status=status,transfers=receipts,arrivals=admissions,
                         unlinked_arrivals=unresolved,time_needs_review=timing_issue))
    known={m["person"] for m in members}
    return dict(incident_id=a["incident_id"],exercise=a["exercise"],plan_id=plan_id,order_id=m["order_id"],
                demand=len(rows),assigned=sum(bool(r["site"]) for r in rows),team_records=len(team),
                transferred_people=sum(bool(r["transfers"]) for r in rows),
                department_records=sum(len(r["arrivals"])+len(r["unlinked_arrivals"]) for r in rows),
                confirmed_at_target=len(groups["matched"])+len(groups["site_only"]),
                confirmed_at_any_site=sum(bool(r["arrivals"]) for r in rows),
                groups=dict(groups),people=rows,unmatched_department=[r for r in arrivals if r["person"] not in known])
