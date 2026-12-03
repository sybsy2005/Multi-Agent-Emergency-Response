"""Transactional directives, vehicle allocation and per-team version receipts."""
import hashlib
import secrets
from contextlib import nullcontext
from uuid import uuid4

from incidents import store


def token_hash(token):
    return hashlib.sha256(token.encode()).hexdigest()


def provision(key, commander, teams, vehicle):
    """Trusted local operator setup. Existing credentials are never replaced."""
    commander = store.required(commander)
    teams = sorted({store.required(t) for t in teams})
    if not teams or commander in teams:
        raise ValueError("请指定不同的指挥员与现场队伍。")
    tokens = {}
    with store.connect() as db:
        inc = db.execute("SELECT exercise FROM incident_ops.incident WHERE id=%s FOR UPDATE",(key,)).fetchone()
        if not inc:
            raise ValueError("事件不存在。")
        for name in [commander,*teams]:
            token = secrets.token_urlsafe(32)
            role = "commander" if name==commander else "team"
            if db.execute("""INSERT INTO incident_ops.dispatch_actor VALUES (%s,%s,%s,%s)
                    ON CONFLICT (incident_id,name) DO NOTHING RETURNING name""",
                    (key,name,role,token_hash(token))).fetchone():
                tokens[name] = token
            else:
                existing = db.execute("SELECT role FROM incident_ops.dispatch_actor WHERE incident_id=%s AND name=%s",
                                      (key,name)).fetchone()
                if existing["role"] != role:
                    raise ValueError("既有岗位与请求不符。")
        pool = str(key) if inc["exercise"] else "live"
        db.execute("INSERT INTO incident_ops.vehicle VALUES (%s,%s) ON CONFLICT DO NOTHING",
                   (pool,store.required(vehicle)))
    return tokens


def duty_commander(shift):
    if not shift:
        return None
    return shift["incoming"] if shift["accepted_at"] else shift["outgoing"]


def actor(db, token, role=None, *, shift_admin=False):
    a = db.execute("""SELECT a.incident_id,a.name,a.role,i.exercise,i.title FROM incident_ops.dispatch_actor a
                      JOIN incident_ops.incident i ON i.id=a.incident_id WHERE a.token_hash=%s""",
                   (token_hash(token),)).fetchone()
    if not a or role and role != a["role"]:
        raise PermissionError("凭据无效或当前岗位无权执行此操作。")
    if a["role"]=="commander" and not shift_admin:
        db.execute("SELECT pg_advisory_xact_lock_shared(hashtextextended(%s,72))",(str(a["incident_id"]),))
        shift=db.execute("""SELECT outgoing,incoming,accepted_at FROM incident_ops.shift_change
               WHERE incident_id=%s ORDER BY offered_at DESC LIMIT 1""",(a["incident_id"],)).fetchone()
        if shift and a["name"]!=duty_commander(shift):
            raise PermissionError("当前不是该事件的当班指挥员。")
    return a


def order_for(db, a, order_id, write=False):
    lock = " FOR UPDATE" if write else " FOR SHARE"
    order = db.execute("SELECT * FROM incident_ops.work_order WHERE id=%s AND incident_id=%s"+lock,
                       (order_id,a["incident_id"])).fetchone()
    if not order:
        raise ValueError("本事件无此任务。")
    if a["role"]=="team" and not db.execute(
        "SELECT 1 FROM incident_ops.recipient WHERE order_id=%s AND team=%s",(order_id,a["name"])).fetchone():
        raise PermissionError("该任务未派给本队。")
    return order


def latest(db, order_id):
    return db.execute("SELECT * FROM incident_ops.directive WHERE order_id=%s ORDER BY version DESC LIMIT 1",
                      (order_id,)).fetchone()


def validate_evidence(db, key, seq):
    if seq is None:
        return
    db.execute("SELECT id FROM incident_ops.incident WHERE id=%s FOR SHARE",(key,))
    rows = db.execute(store.REPORTS+" ORDER BY seq",(key,)).fetchall()
    facts,_ = store.replay(rows)
    if not any(f["status"]=="verified" and seq in f["confirmed_evidence"] for f in facts):
        raise ValueError("依据必须是本事件当前有效的现场核实记录。")


def publish(db,a,order_id,version,kind,body,reason,evidence,request_id):
    validate_evidence(db,a["incident_id"],evidence)
    directive = db.execute("""INSERT INTO incident_ops.directive
        (incident_id,order_id,version,action,body,reason,evidence_seq,commander,request_id)
        VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s) RETURNING *""",
        (a["incident_id"],order_id,version,kind,store.required(body),reason,evidence,a["name"],request_id)).fetchone()
    db.execute("""INSERT INTO incident_ops.delivery(order_id,version,team)
                  SELECT order_id,%s,team FROM incident_ops.recipient WHERE order_id=%s""",(version,order_id))
    return directive


def issue(token, order_id, teams, vehicle, body, evidence=None, *, roads=(), mission="access"):
    """Commander signature and enqueue are one commit. Client reuses order_id on retry."""
    teams = sorted({store.required(t) for t in teams})
    body, vehicle = store.required(body),store.required(vehicle)
    with store.connect() as db:
        a = actor(db,token,"commander")
        pool = str(a["incident_id"]) if a["exercise"] else "live"
        db.execute("SELECT pg_advisory_xact_lock(hashtextextended(%s,0))",(str(order_id),))
        old = db.execute("SELECT * FROM incident_ops.work_order WHERE id=%s",(order_id,)).fetchone()
        if old:
            order_for(db,a,order_id)
            recipients = db.execute("SELECT team FROM incident_ops.recipient WHERE order_id=%s",(order_id,)).fetchall()
            first = db.execute("SELECT * FROM incident_ops.directive WHERE order_id=%s AND version=1",(order_id,)).fetchone()
            watched=db.execute("SELECT area,road,mission FROM incident_ops.road_watch WHERE order_id=%s",
                               (order_id,)).fetchall()
            matches=all((area,road,mission) in {(r["area"],r["road"],r["mission"]) for r in watched}
                        for area,road in roads)
            if (matches and {r["team"] for r in recipients}==set(teams) and old["vehicle_code"]==vehicle and
                    (first["body"],first["commander"],first["evidence_seq"])==(body,a["name"],evidence)):
                return first
            raise ValueError("同一任务编号已用于不同派单。")
        enrolled = db.execute("SELECT name FROM incident_ops.dispatch_actor WHERE incident_id=%s AND role='team'",
                              (a["incident_id"],)).fetchall()
        if not teams or not set(teams).issubset({r["name"] for r in enrolled}):
            raise ValueError("收件队伍必须已登记在本事件。")
        if not db.execute("SELECT 1 FROM incident_ops.vehicle WHERE pool=%s AND code=%s",(pool,vehicle)).fetchone():
            raise ValueError("车辆未登记在此资源池。")
        db.execute("INSERT INTO incident_ops.work_order VALUES (%s,%s,%s,%s)",(order_id,a["incident_id"],pool,vehicle))
        for team in teams:
            db.execute("INSERT INTO incident_ops.recipient VALUES (%s,%s,%s)",(a["incident_id"],order_id,team))
        directive=publish(db,a,order_id,1,"issue",body,"指挥员批准派单",evidence,order_id)
        from incidents.alerts import register
        for area,road in roads:
            register(db,a["incident_id"],order_id,area,road,mission)
        return directive


def revise(token, order_id, expected, body, reason, evidence=None, *, cancel=False, request_id=None):
    request_id = request_id or uuid4()
    kind = "cancel" if cancel else "change"
    body,reason = store.required(body),store.required(reason)
    with store.connect() as db:
        a = actor(db,token,"commander")
        order_for(db,a,order_id,write=True)
        db.execute("SELECT id FROM incident_ops.incident WHERE id=%s FOR SHARE",(a["incident_id"],))
        old = db.execute("SELECT * FROM incident_ops.directive WHERE order_id=%s AND request_id=%s",
                         (order_id,request_id)).fetchone()
        if old:
            if (old["action"],old["version"],old["body"],old["reason"],old["evidence_seq"],old["commander"]) == (
                    kind,expected+1,body,reason,evidence,a["name"]):
                return old
            raise ValueError("变更请求编号已用于不同内容。")
        current = latest(db,order_id)
        if current["version"] != expected or current["action"]=="cancel":
            raise ValueError("任务已变更或撤销，请刷新版本。")
        directive = publish(db,a,order_id,expected+1,kind,body,reason,evidence,request_id)
        from incidents.alerts import directive_changed
        directive_changed(db,directive)
        return directive


def receive(token, order_id):
    """Local inbox. Retry returns the same current version, even if the response was lost."""
    with store.connect() as db:
        a = actor(db,token,"team")
        order_for(db,a,order_id)
        current = latest(db,order_id)
        delivery = db.execute("""UPDATE incident_ops.delivery SET offered_at=COALESCE(offered_at,clock_timestamp())
               WHERE order_id=%s AND version=%s AND team=%s RETURNING offered_at,ack_at""",
               (order_id,current["version"],a["name"])).fetchone()
        return current | delivery


def acknowledge(token,order_id,version):
    with store.connect() as db:
        a = actor(db,token,"team")
        order_for(db,a,order_id)
        row = db.execute("""SELECT * FROM incident_ops.delivery WHERE order_id=%s AND version=%s AND team=%s FOR UPDATE""",
                         (order_id,version,a["name"])).fetchone()
        if not row or not row["offered_at"]:
            raise ValueError("队伍须先领取该版本再签收。")
        if row["ack_at"]:
            return row  # Delayed retry of an old receipt; no new version gets acknowledged.
        if latest(db,order_id)["version"] != version:
            raise ValueError("该指令已被替换，请领取最新版。")
        return db.execute("""UPDATE incident_ops.delivery SET ack_at=clock_timestamp()
               WHERE order_id=%s AND version=%s AND team=%s RETURNING *""",(order_id,version,a["name"])).fetchone()


def reserve(token, order_id, version, request_id, *, connection=None):
    """An explicitly supplied connection is committed by its caller."""
    with (nullcontext(connection) if connection is not None else store.connect()) as db:
        a = actor(db,token,"team")
        order = order_for(db,a,order_id)
        db.execute("SELECT pg_advisory_xact_lock(hashtextextended(%s,1))",(str(request_id),))
        prior = db.execute("SELECT * FROM incident_ops.vehicle_request WHERE request_id=%s",(request_id,)).fetchone()
        if prior:
            if (str(prior["order_id"]),prior["team"],prior["version"])!=(str(order_id),a["name"],version):
                raise ValueError("申请编号已被使用。")
            return prior
        current = latest(db,order_id)
        if current["version"]!=version or current["action"]=="cancel":
            raise ValueError("不能按旧版或撤销指令申请车辆。")
        if not db.execute("SELECT ack_at FROM incident_ops.delivery WHERE order_id=%s AND version=%s AND team=%s",
                          (order_id,version,a["name"])).fetchone()["ack_at"]:
            raise ValueError("请先签收当前版本。")
        resource = (order["vehicle_pool"],order["vehicle_code"])
        db.execute("SELECT 1 FROM incident_ops.vehicle WHERE pool=%s AND code=%s FOR UPDATE",resource)
        busy = db.execute("""SELECT 1 FROM incident_ops.vehicle_request
             WHERE pool=%s AND code=%s AND granted AND released_at IS NULL""",resource).fetchone()
        return db.execute("""INSERT INTO incident_ops.vehicle_request
              (request_id,order_id,version,team,pool,code,granted,reason)
              VALUES (%s,%s,%s,%s,%s,%s,%s,%s) RETURNING *""",
              (request_id,order_id,version,a["name"],*resource,not busy,"已被预留，未分配" if busy else "预留成功")).fetchone()


def release(token,order_id,request_id,note):
    with store.connect() as db:
        a = actor(db,token)
        order_for(db,a,order_id)
        row = db.execute("SELECT * FROM incident_ops.vehicle_request WHERE order_id=%s AND request_id=%s FOR UPDATE",
                         (order_id,request_id)).fetchone()
        if not row or not row["granted"] or (a["role"]=="team" and row["team"]!=a["name"]):
            raise PermissionError("仅持车队伍或指挥员可登记归还有效预留。")
        if row["released_at"]:
            return row
        return db.execute("""UPDATE incident_ops.vehicle_request SET released_at=clock_timestamp(),
               released_by=%s,release_note=%s WHERE request_id=%s RETURNING *""",
               (a["name"],store.required(note),request_id)).fetchone()


def board(token,order_id):
    with store.connect() as db:
        db.execute("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY")
        a = actor(db,token)
        order = db.execute("SELECT * FROM incident_ops.work_order WHERE id=%s AND incident_id=%s",
                           (order_id,a["incident_id"])).fetchone()
        if not order:
            raise ValueError("本事件无此任务。")
        own = a["name"] if a["role"]=="team" else None
        filt = " AND team=%s" if own else ""
        args = (order_id,own) if own else (order_id,)
        receipts = db.execute("SELECT * FROM incident_ops.delivery WHERE order_id=%s"+filt+" ORDER BY team,version",args).fetchall()
        if not receipts:
            raise PermissionError("该任务未派给本队。")
        history = db.execute("SELECT * FROM incident_ops.directive WHERE order_id=%s ORDER BY version",(order_id,)).fetchall()
        requests = db.execute("SELECT * FROM incident_ops.vehicle_request WHERE order_id=%s"+filt+" ORDER BY requested_at",args).fetchall()
        teams = {}
        version = history[-1]["version"]
        for r in receipts:
            t = teams.setdefault(r["team"],dict(offered=0,acknowledged=0))
            if r["offered_at"]:
                t["offered"]=r["version"]
            if r["ack_at"]:
                t["acknowledged"]=r["version"]
        for t in teams.values():
            t["status"] = ("已签收最新版" if t["acknowledged"]==version else
                           "已领取新版，待签收" if t["offered"]==version else "新版待领取")
        # Team board is read-only; unpublished-to-this-team bodies are only exposed via receive().
        if own:
            history = [h for h in history if h["version"] in {r["version"] for r in receipts if r["offered_at"]}]
        from incidents.alerts import desk_rows
        reviews=[]
        if a["role"]=="commander":
            reviews=db.execute("""SELECT u.road,u.report_seq,u.fact_version,j.agent,j.status,j.reason,j.result
                FROM incident_ops.review_job j JOIN incident_ops.urgent u ON u.id=j.alert_id
                WHERE u.order_id=%s AND u.active AND j.directive_version=%s AND j.status<>'stale'
                ORDER BY u.created_at,j.priority""",(order_id,version)).fetchall()
        return dict(incident_id=a["incident_id"],exercise=a["exercise"],title=a["title"],order_id=order_id,
                    urgent=desk_rows(db,a,order_id),reviews=reviews,
                    vehicle=order["vehicle_code"],version=version,history=history,teams=teams,
                    requests=requests,receipts=receipts)
