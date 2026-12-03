"""Transactional impact detection. No model, HTTP service or agent imports here."""
import json
from time import monotonic
from uuid import uuid4
from psycopg.types.json import Jsonb
from incidents import dispatch, store

MISSIONS = ("access","logistics","medical","evacuation")
CHANNEL = "incident_urgent_change"


def signal(db, key):
    # NOTIFY wakes desks after COMMIT. Data and receipts remain available on reconnect.
    db.execute("SELECT pg_notify(%s,%s)", (CHANNEL,str(key)))


def plan(mission, vehicle):
    roles = [("path_planning","任务依赖的路段发生变化，重新核对绕行条件")]
    if vehicle or mission=="logistics":
        roles.append(("resource_scheduling","有有效车辆预留或运输任务，复核运力与集结点"))
    if mission=="evacuation":
        roles.append(("evacuation_guidance","该任务承担疏散，复核引导口径与接收点"))
    if mission=="medical":
        roles.append(("medical_rescue","该任务承担伤员转运，复核接收医院与转运条件"))
    roles.append(("supervisor","汇总本次受影响岗位及待指挥员决定的事项"))
    return roles


def schedule(db, alert, directive):
    vehicle = db.execute("""SELECT 1 FROM incident_ops.vehicle_request WHERE order_id=%s AND granted
                             AND released_at IS NULL LIMIT 1""",(alert["order_id"],)).fetchone()
    for rank,(role,reason) in enumerate(plan(alert["mission"],vehicle)):
        db.execute("""INSERT INTO incident_ops.review_job(alert_id,directive_version,agent,priority,reason)
                      VALUES (%s,%s,%s,%s,%s) ON CONFLICT DO NOTHING""",
                   (alert["id"],directive["version"],role,rank,reason))


def invalidate(db, order_id):
    db.execute("""UPDATE incident_ops.review_job j SET status='stale' FROM incident_ops.urgent u
          WHERE j.alert_id=u.id AND u.order_id=%s AND j.status<>'stale'
          AND (NOT u.active OR j.directive_version<>(SELECT max(version) FROM incident_ops.directive
                    WHERE order_id=u.order_id))""",(order_id,))


def register(db, key, order_id, area, road, mission):
    if mission not in MISSIONS:
        raise ValueError("任务用途必须为 access/logistics/evacuation/medical")
    area,road=store.required(area),store.required(road)
    # Serialize with the append of field reports; catch up to pre-existing facts.
    db.execute("SELECT id FROM incident_ops.incident WHERE id=%s FOR NO KEY UPDATE",(key,))
    inserted=db.execute("""INSERT INTO incident_ops.road_watch VALUES (%s,%s,%s,%s,%s)
           ON CONFLICT DO NOTHING RETURNING *""",(order_id,key,area,road,mission)).fetchone()
    if not inserted:
        current=db.execute("""SELECT mission FROM incident_ops.road_watch
                             WHERE order_id=%s AND area=%s AND road=%s""",(order_id,area,road)).fetchone()
        if current["mission"]!=mission:
            raise ValueError("该路段已登记不同任务用途。")
        return
    rows=db.execute(store.REPORTS+" AND area=%s AND subject=%s AND fact_type='road' ORDER BY seq",
                    (key,area,road)).fetchall()
    _,timeline=store.replay(rows)
    last=next((r for r in reversed(timeline) if r["changed"]),None)
    if last:
        road_changed(db,key,last["seq"],last["fact_after"],only_order=order_id)


def watch_road(token,order_id,area,road,mission):
    with store.connect() as db:
        a=dispatch.actor(db,token,"commander")
        dispatch.order_for(db,a,order_id,write=True)
        if dispatch.latest(db,order_id)["action"]=="cancel":
            raise ValueError("任务已撤销。")
        register(db,a["incident_id"],order_id,area,road,mission)


def road_changed(db,key,seq,fact,only_order=None):
    watches=db.execute("""SELECT * FROM incident_ops.road_watch WHERE incident_id=%s AND area=%s AND road=%s"""
                       + (" AND order_id=%s" if only_order else ""),
                       (key,fact["area"],fact["subject"])+((only_order,) if only_order else ())).fetchall()
    for w in watches:
        order=w["order_id"]
        current=dispatch.latest(db,order)
        if current["action"]=="cancel" and not db.execute("""SELECT 1 FROM incident_ops.delivery
            WHERE order_id=%s AND version=%s AND ack_at IS NULL LIMIT 1""",(order,current["version"])).fetchone():
            continue
        adverse=(fact["status"]=="conflict" or fact["value"]=="closed"
                 or any(p["value"]=="closed" for p in fact["pending"]))
        if not adverse and not db.execute("""SELECT 1 FROM incident_ops.urgent WHERE order_id=%s
                 AND area=%s AND road=%s AND active""",(order,w["area"],w["road"])).fetchone():
            continue  # A road initially reported open isn't an emergency.
        # A verified reopening/conflict supersedes closure evidence, too.
        item=db.execute("""INSERT INTO incident_ops.urgent
            (id,order_id,incident_id,area,road,mission,fact_version,report_seq,fact)
            VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s) ON CONFLICT DO NOTHING RETURNING *""",
            (uuid4(),order,key,w["area"],w["road"],w["mission"],fact["version"],seq,
             Jsonb(json.loads(json.dumps(fact,default=str))))).fetchone()
        if not item:
            continue
        db.execute("""UPDATE incident_ops.urgent SET active=false WHERE order_id=%s AND area=%s AND road=%s
                      AND fact_version<%s AND active""",(order,w["area"],w["road"],fact["version"]))
        invalidate(db,order)
        db.execute("""INSERT INTO incident_ops.urgent_receipt(alert_id,team)
                      SELECT %s,team FROM incident_ops.recipient WHERE order_id=%s""",(item["id"],order))
        if current["action"]!="cancel":
            schedule(db,item,current)
        signal(db,key)


def directive_changed(db, directive):
    order=directive["order_id"]
    invalidate(db,order)
    if directive["action"]!="cancel":
        for alert in db.execute("SELECT * FROM incident_ops.urgent WHERE order_id=%s AND active",(order,)):
            schedule(db,alert,directive)
    signal(db,directive["incident_id"])


def desk_rows(db,a,order_id=None):
    """Use current reservations and receipts, independent of when the alert was created."""
    sql="""SELECT u.id,u.order_id,u.area,u.road,u.mission,u.fact_version,u.report_seq,u.fact,u.created_at,
           r.team,r.offered_at,r.ack_at,d.version AS current_version,
           COALESCE((SELECT max(version) FROM incident_ops.delivery WHERE order_id=u.order_id
               AND team=r.team AND ack_at IS NOT NULL),0) AS signed_version,
           (SELECT code FROM incident_ops.vehicle_request WHERE order_id=u.order_id AND team=r.team
               AND granted AND released_at IS NULL LIMIT 1) AS held_vehicle
           FROM incident_ops.urgent u JOIN incident_ops.urgent_receipt r ON r.alert_id=u.id
           JOIN LATERAL (SELECT version,action FROM incident_ops.directive WHERE order_id=u.order_id
                         ORDER BY version DESC LIMIT 1) d ON true
           WHERE u.incident_id=%s AND u.active AND (d.action<>'cancel' OR NOT EXISTS
               (SELECT 1 FROM incident_ops.delivery cd WHERE cd.order_id=u.order_id AND cd.version=d.version
                  AND cd.team=r.team AND cd.ack_at IS NOT NULL))"""
    args=[a["incident_id"]]
    if a["role"]=="team":
        sql+=" AND r.team=%s"; args.append(a["name"])
    if order_id:
        sql+=" AND u.order_id=%s"; args.append(order_id)
    rows=db.execute(sql+" ORDER BY u.created_at DESC,r.team",args).fetchall()
    for row in rows:
        row["priority"]=("优先联系：持车且未签最新版" if row["held_vehicle"] and row["signed_version"]<row["current_version"]
                         else "持车队伍" if row["held_vehicle"] else "受影响队伍")
    return rows


def desk(token):
    with store.connect() as db:
        return desk_rows(db,dispatch.actor(db,token))


def watch_desk(token, *, timeout=None):
    # LISTEN before the first snapshot closes the subscribe/read race. Re-read at
    # least once per second in case of a dropped wakeup or a receipt-only change.
    with store.connect() as listener:
        listener.autocommit=True
        key=str(dispatch.actor(listener,token)["incident_id"])
        listener.execute("LISTEN "+CHANNEL)
        previous=None
        end=monotonic()+timeout if timeout is not None else None
        while end is None or monotonic()<end:
            rows=desk(token)
            if rows!=previous:
                previous=rows
                yield rows
            for notice in listener.notifies(timeout=1,stop_after=1):
                if notice.payload==key:
                    break


def receipt(token,alert_id,*,ack=False):
    with store.connect() as db:
        a=dispatch.actor(db,token,"team")
        row=db.execute("""SELECT r.* FROM incident_ops.urgent_receipt r JOIN incident_ops.urgent u ON u.id=r.alert_id
             WHERE u.incident_id=%s AND u.id=%s AND r.team=%s AND u.active FOR UPDATE OF r,u""",
             (a["incident_id"],alert_id,a["name"])).fetchone()
        if not row:
            raise PermissionError("无此队伍的有效提醒。")
        if ack and not row["offered_at"]:
            raise ValueError("请先领取提醒。")
        col="ack_at" if ack else "offered_at"
        db.execute(f"UPDATE incident_ops.urgent_receipt SET {col}=COALESCE({col},clock_timestamp()) "
                   "WHERE alert_id=%s AND team=%s",(alert_id,a["name"]))
        signal(db,a["incident_id"])
        current=next((r for r in desk_rows(db,a) if r["id"]==row["alert_id"]),None)
        if not current:
            raise ValueError("该任务已撤销且本队已签收撤销令。")
        return current
