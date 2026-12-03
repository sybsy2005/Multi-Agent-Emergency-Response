"""Read-only supervisor check. Each conclusion references rows from one DB snapshot."""
from hashlib import sha256
from datetime import date
from pathlib import Path
from zoneinfo import ZoneInfo

from incidents import dispatch, directive_authority, store

GUIDE = Path(__file__).resolve().parents[1] / "docs" / "DISPATCH.md"


def orders():
    with store.connect() as db:
        return db.execute("""SELECT w.id,i.title,i.created_at,w.vehicle_code,d.body
            FROM incident_ops.work_order w JOIN incident_ops.incident i ON i.id=w.incident_id
            LEFT JOIN incident_ops.directive d ON d.order_id=w.id AND d.version=1
            WHERE i.exercise ORDER BY i.created_at DESC,w.id""").fetchall()


def operating_rule():
    try:
        raw=GUIDE.read_bytes()
    except FileNotFoundError:
        return []
    return [dict(file=GUIDE.name,line=n,quote=line,sha256=sha256(raw).hexdigest())
            for n,line in enumerate(raw.decode("utf-8-sig").splitlines(),1)
            if line.startswith("| change / cancel |")]


def team_status(latest, receipts):
    signed=max((r["version"] for r in receipts if r["ack_at"]),default=None)
    row=next((r for r in receipts if r["version"]==latest),None)
    if latest is None or row is None:
        status="依据不足：缺本版投递行或指令"
    elif row["ack_at"]:
        status="已签收"
    elif row["offered_at"]:
        status="已领取，未签收"
    else:
        status="未领取，未签收"
    return signed,status


def review(order_id, *, policy_on=None):
    if policy_on is not None and type(policy_on) is not date:
        raise ValueError("条款试算日期无效")
    with store.connect() as db:
        db.execute("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY")
        order=db.execute("""SELECT w.id,w.incident_id,w.vehicle_code,w.vehicle_pool,
            i.title,i.hazard,i.exercise,transaction_timestamp() AS checked_at FROM incident_ops.work_order w
            JOIN incident_ops.incident i ON i.id=w.incident_id WHERE w.id=%s AND i.exercise""",(order_id,)).fetchone()
        if not order:
            raise ValueError("未找到可查看的演练任务")
        key=order["incident_id"]
        day=policy_on or order["checked_at"].astimezone(ZoneInfo("Asia/Shanghai")).date()
        bound=directive_authority.bound_clause(db,key)
        def event_rows(query):
            return db.execute(query,(key,)).fetchall()
        def task_rows(query):
            return db.execute(query,(order_id,)).fetchall()
        actors=event_rows("SELECT incident_id,name,role FROM incident_ops.dispatch_actor WHERE incident_id=%s ORDER BY name")
        shifts=event_rows("""SELECT id,incident_id,outgoing,incoming,offered_at,accepted_at FROM incident_ops.shift_change
                             WHERE incident_id=%s ORDER BY offered_at DESC LIMIT 1""")
        history=task_rows("""SELECT incident_id,order_id,version,action,commander,issued_at,body,reason,evidence_seq
                             FROM incident_ops.directive WHERE order_id=%s ORDER BY version DESC""")
        recipients=task_rows("SELECT order_id,team FROM incident_ops.recipient WHERE order_id=%s ORDER BY team")
        deliveries=task_rows("""SELECT order_id,version,team,offered_at,ack_at FROM incident_ops.delivery
                                WHERE order_id=%s ORDER BY team,version DESC""")
        vehicles=task_rows("""SELECT request_id,order_id,version,team,pool,code,granted,reason,requested_at,released_at,
                              release_note FROM incident_ops.vehicle_request WHERE order_id=%s ORDER BY requested_at""")
        scope=db.execute("""SELECT incident_id,revision,payload->>'jurisdiction' AS jurisdiction,
                payload->>'catalog' AS catalog FROM incident_ops.placement_input WHERE incident_id=%s
                AND (payload->>'effective_at')::timestamptz<=%s ORDER BY revision DESC LIMIT 1""",
                (key,order["checked_at"])).fetchone()
        clauses=[]
        catalog_matches=[]
        if not bound and scope:
            clauses=db.execute("""SELECT a.catalog,c.generation,c.plan_code,c.edition,c.clause,c.quote,c.source,
                    c.line_no,c.sha256,c.issuer,c.title,c.valid_from,c.valid_to,c.jurisdiction,c.hazard,c.exercise
                    FROM incident_ops.policy_active a JOIN incident_ops.policy_clause c ON c.generation=a.generation
                    WHERE a.catalog=%s AND c.jurisdiction=%s AND c.hazard=%s AND c.exercise
                    AND c.valid_from<=%s AND c.valid_to>%s AND c.topic='directive_authority'
                    ORDER BY c.plan_code,c.edition,c.clause""",(scope["catalog"],scope["jurisdiction"],order["hazard"],day,day)).fetchall()
        elif not bound:
            catalog_matches=db.execute("""SELECT DISTINCT a.catalog,c.jurisdiction FROM incident_ops.policy_active a
                    JOIN incident_ops.policy_clause c ON c.generation=a.generation
                    WHERE c.hazard=%s AND c.exercise AND c.valid_from<=%s AND c.valid_to>%s
                    AND c.topic='directive_authority' ORDER BY a.catalog,c.jurisdiction""",
                    (order["hazard"],day,day)).fetchall()
        latest=history[0] if history else None
        reports=[]
        if latest and latest["evidence_seq"] is not None:
            reports=db.execute("""SELECT incident_id,seq,area,subject,kind,value,message,source,verifier,observed_at
                                FROM incident_ops.report WHERE incident_id=%s AND seq=%s""",(key,latest["evidence_seq"])).fetchall()

    proofs={}
    def proof(title,source,rows,where):
        ref=str(len(proofs)+1)
        proofs[ref]=dict(title=title,source=source,where=where,rows=rows)
        return ref
    by_event=f"事件 {key}"
    by_task=f"任务 {order_id}"
    rule=operating_rule()
    duty=dispatch.duty_commander(shifts[0] if shifts else None)
    names=[r["name"] for r in actors if r["role"]=="commander" and (duty is None or r["name"]==duty)]
    authority=dict(names=names,rule_found=bool(rule),cancelled=bool(latest and latest["action"]=="cancel"),
        refs=[proof("变更操作规则","DISPATCH.md",rule,"操作权限表 · change / cancel"),
              proof("事件岗位登记","incident_ops.dispatch_actor",actors,by_event),
              proof("最近一次换班","incident_ops.shift_change",shifts,by_event+"，按交班时间倒序取第一条")],
        policy_status=("已定位属地条款，见原文" if clauses else
                       "依据不足：本事件缺已关联的属地目录和辖区，无法核定正式授权条款" if not scope else
                       "依据不足：有效目录中缺适用于本事件的指令变更授权条款"),
        policy_on=day,simulated_date=policy_on is not None,policy_refs=[])
    if bound:
        authority.update(directive_authority.evaluate(bound,day,order["hazard"],names))
        binding={k:bound[k] for k in ("incident_id","bound_at","catalog","generation","plan_code","edition","clause","published")}
        clause={k:bound[k] for k in ("title","clause","quote","issuer","jurisdiction","hazard","exercise","valid_from",
                                       "valid_to","source","line_no","sha256","plan_code","edition","generation")}
        authority["policy_refs"]=[
            proof("事件条款关联","incident_ops.directive_authority_binding / policy_active",[binding],by_event),
            proof(f"演练条款 {bound['clause']} · 原文","incident_ops.policy_clause",[clause],
                  f"{bound['catalog']} · {bound['jurisdiction']} · 效期核对日 {day}")]
    else:
        authority["policy_refs"].append(proof("事件适用目录","incident_ops.placement_input",[scope] if scope else [],
                                              by_event+"，最新已生效输入"))
    if not bound and scope:
        authority["policy_refs"].append(proof("属地授权条款","incident_ops.policy_clause / policy_active",clauses,
            f"{scope['catalog']} · {scope['jurisdiction']} · {order['hazard']} · 演练 · {day} · directive_authority"))
    elif not bound:
        if not catalog_matches:
            authority["policy_status"]+="；已发布的同灾种演练目录中也未检出此类有效条款"
        authority["policy_refs"].append(proof("已发布授权目录核对","incident_ops.policy_active / policy_clause",
                catalog_matches,f"{order['hazard']} · 演练 · {day} · directive_authority（未限定辖区，仅核对目录）"))
    version=latest["version"] if latest else None
    version_refs=[proof(f"签发台账 v{r['version']}","incident_ops.directive",[r],by_task+f"，版本 {r['version']}") for r in history]
    if not history:
        version_refs.append(proof("签发台账","incident_ops.directive",[],by_task))
    if latest and latest["evidence_seq"] is not None:
        version_refs.append(proof(f"现场核实 #{latest['evidence_seq']}","incident_ops.report",reports,
                                  by_event+f"，报告序号 {latest['evidence_seq']}"))
    teams=[]
    for name in sorted({r["team"] for r in [*recipients,*vehicles]}):
        received=[r for r in deliveries if r["team"]==name]
        requested=[r for r in vehicles if r["team"]==name]
        held=[r["code"] for r in requested if r["granted"] and r["released_at"] is None]
        signed,status=team_status(version,received)
        where=by_task+"，队伍 "+name
        teams.append(dict(name=name,vehicles=held,signed=signed,status=status,refs=[
            proof("车辆申请与归还","incident_ops.vehicle_request",requested,where),
            proof("本版投递与签收","incident_ops.delivery",[r for r in received if r["version"]==version],where+f"，版本 {version}"),
            proof("历版回执","incident_ops.delivery",received,where+"，按版本倒序")]))
    return dict(order=order,authority=authority,latest=latest,version_refs=version_refs,teams=teams,proofs=proofs)
