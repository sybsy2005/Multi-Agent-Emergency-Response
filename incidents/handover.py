"""Duty transfer and incident-wide finding of unfinished work from independent source records."""
import json
from uuid import uuid4

from incidents import dispatch,store,transfers


def change(token,*,incoming=None,accept_id=None):
    with store.connect() as db:
        a=dispatch.actor(db,token,"commander",shift_admin=True)
        key=a["incident_id"]
        db.execute("SELECT pg_advisory_xact_lock(hashtextextended(%s,72))",(str(key),))
        last=db.execute("SELECT * FROM incident_ops.shift_change WHERE incident_id=%s ORDER BY offered_at DESC LIMIT 1",
                        (key,)).fetchone()
        if accept_id is not None:
            if not last or str(last["id"])!=str(accept_id) or last["incoming"]!=a["name"]:
                raise PermissionError("交接单与接班岗位不匹配。")
            return db.execute("""UPDATE incident_ops.shift_change SET accepted_at=coalesce(accepted_at,clock_timestamp())
                                 WHERE id=%s RETURNING *""",(accept_id,)).fetchone()
        if last and not last["accepted_at"]:
            if (last["outgoing"],last["incoming"])==(a["name"],incoming): return last
            raise ValueError("已有待接班记录。")
        if last and last["incoming"]!=a["name"]: raise PermissionError("请由当班岗位交班")
        if incoming==a["name"] or not db.execute("""SELECT 1 FROM incident_ops.dispatch_actor
               WHERE incident_id=%s AND name=%s AND role='commander'""",(key,incoming)).fetchone():
            raise ValueError("需要本事件另一位已登记的指挥员")
        return db.execute("INSERT INTO incident_ops.shift_change(id,incident_id,outgoing,incoming) VALUES (%s,%s,%s,%s) RETURNING *",
                          (uuid4(),key,a["name"],incoming)).fetchone()


def table(rows,columns):
    return {"columns":columns,"rows":[[r[c] for c in columns] for r in rows]}


def records(t):
    return [dict(zip(t["columns"],r,strict=True)) for r in t["rows"]]


def snapshot(token,*,capacity_review=False):
    """One repeatable-read snapshot; no pre-labelled exceptions or target answer in the packet."""
    with store.connect() as db:
        db.execute("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY")
        a=dispatch.actor(db,token,"commander"); key=a["incident_id"]
        def rows(query,cols):
            return table(db.execute(query,(key,)).fetchall(),cols.split())
        orders=rows("""SELECT order_id,version,action,body,evidence_seq FROM incident_ops.directive
                       WHERE incident_id=%s ORDER BY order_id,version""","order_id version action body evidence_seq")
        deliveries=rows("""SELECT d.* FROM incident_ops.delivery d JOIN incident_ops.work_order w ON w.id=d.order_id
                           WHERE w.incident_id=%s ORDER BY d.order_id,d.team,d.version""","order_id version team offered_at ack_at")
        vehicles=rows("""SELECT r.* FROM incident_ops.vehicle_request r JOIN incident_ops.work_order w ON w.id=r.order_id
                         WHERE w.incident_id=%s ORDER BY requested_at""","order_id team code granted released_at")
        evidence=rows(store.REPORTS+" ORDER BY seq","seq area subject fact_type kind value observed_at received_at target verifier")
        plans=[]
        live=db.execute("""SELECT p.*,m.order_id FROM incident_ops.placement_plan p LEFT JOIN
                    incident_ops.transfer_manifest m ON p.id=m.plan_id WHERE p.incident_id=%s AND current_hold
                    ORDER BY p.id""",(key,)).fetchall()
        for pl in live:
            if not pl["order_id"]: raise ValueError("有效预留尚无逐人名册，无法核对到达人员")
            members,team,arrivals=transfers.receipt_rows(db,a,pl["id"])
            plans.append(dict(id=pl["id"],order=pl["order_id"],as_of=pl["as_of"],cohort=pl["cohort"],
                area=pl["area"],members=table(members,["person","site","team"]),
                field=table(team,["person","site","version","observed_at","id"]),
                registrations=table(arrivals,["external_id","person","site","arrived_at","ambiguous_manifest"]),
                capacity=table(pl["result"]["sites"],["id","capacity","occupied","external_reserved","other_holds"]),
                clauses=[(x["clause"],x["quote"]) for x in pl["result"]["citations"].values()]))
            if capacity_review and len(live)==1:
                # In exercises data revisions use the scenario clock; live reviews
                # admit only revisions that have already taken effect.
                now=db.execute("SELECT clock_timestamp() AS t").fetchone()["t"]
                latest=db.execute("""SELECT payload FROM incident_ops.placement_input WHERE incident_id=%s
                         AND (%s OR (payload->>'effective_at')::timestamptz<=%s) ORDER BY revision DESC LIMIT 1""",
                         (key,a["exercise"],now)).fetchone()
                if latest:
                    net=latest["payload"]
                    cut=max(pl["as_of"],store.timestamp(net["effective_at"])) if a["exercise"] else now
                    clause=pl["result"]["citations"]["route"]
                    active=db.execute("SELECT generation FROM incident_ops.policy_active WHERE catalog=%s",(net["catalog"],)).fetchone()
                    if (active and active["generation"]==clause["generation"]
                            and str(clause["valid_from"])<=cut.date().isoformat()<str(clause["valid_to"])):
                        plans[-1]["capacity_review"]=dict(as_of=cut,network=net,other_holds={},
                                                         max_age_minutes=clause["rule"]["max_age_minutes"])
        return json.loads(json.dumps(dict(incident=str(key),exercise=a["exercise"],title=a["title"],
                    field_reports=evidence,directives=orders,receipts=deliveries,vehicles=vehicles,plans=plans),
                    ensure_ascii=False,default=str))


def assess(packet):
    versions={}
    for r in records(packet["directives"]):
        versions[r["order_id"]]=max(versions.get(r["order_id"],0),r["version"])
    signed={}
    for r in records(packet["receipts"]):
        if r["ack_at"]:
            k=(r["order_id"],r["team"]);signed[k]=max(signed.get(k,0),r["version"])
    cars=[]
    for r in records(packet["vehicles"]):
        v=versions[r["order_id"]]; old=signed.get((r["order_id"],r["team"]),0)
        if r["granted"] and not r["released_at"] and old<v:
            cars.append(dict(team=r["team"],vehicle=r["code"],order=r["order_id"],signed=old,current=v))
    missing=set(); without=set(); assigned=set(); details=[]
    for p in packet["plans"]:
        members=records(p["members"]);field=records(p["field"]);admissions=records(p["registrations"])
        for r in field: r["observed_at"]=store.timestamp(r["observed_at"])
        for r in admissions:r["arrived_at"]=store.timestamp(r["arrived_at"])
        result=transfers.compare_receipts({"incident_id":packet["incident"],"exercise":packet["exercise"]},p["id"],
           {"order_id":p["order"],"as_of":store.timestamp(p["as_of"])},members,field,admissions)
        for r in result["people"]:
            if r["site"]:
                assigned.add(r["person"])
                if r["status"] not in ("matched","site_only"): missing.add(r["person"])
            else: without.add(r["person"])
        details.append(dict(plan=p["id"],groups=result["groups"],confirmed=result["confirmed_at_target"]))
    output=dict(stale_vehicle_teams=sorted({r["team"] for r in cars}),unconfirmed_assigned=sorted(missing),
                seat_shortfall=len(without-assigned),evidence=dict(cars=cars,cohorts=details))
    if "field_reports" in packet:
        counts={(p["area"],p["cohort"]):len(p["members"]["rows"]) for p in packet["plans"]}
        totals=[r for r in records(packet["field_reports"]) if r["fact_type"]=="headcount"]
        for row in totals: row["observed_at"]=store.timestamp(row["observed_at"])
        facts,_=store.replay(totals)
        gaps=[f["subject"] for f in facts if f["status"]!="verified" or f["pending"] or
              counts.get((f["area"],f["subject"]))!=int(f["value"])]
        if gaps or not facts:
            output.update(seat_shortfall=None,known_unallocated=len(without-assigned),
                          coverage_warning="人数和现行名册尚未完全核对："+("、".join(gaps) or "无核实人数"))
    if len(packet["plans"])==1 and "capacity_review" in packet["plans"][0]:
        from incidents.placement import allocate
        from collections import Counter
        p=packet["plans"][0]; review=p["capacity_review"]; cut=store.timestamp(review["as_of"])
        source=[]
        for r in records(packet["field_reports"]):
            r.update(observed_at=store.timestamp(r["observed_at"]),received_at=store.timestamp(r["received_at"]))
            if r["received_at"]<=cut: source.append(r)
        try:
            calc=allocate(review["network"],source,p["cohort"],cut,review["other_holds"],review["max_age_minutes"])
        except ValueError as exc:
            output.update(additional_allocatable=None,capacity_warning=str(exc))
            return output
        approved=Counter(m["site"] for m in records(p["members"]) if m["site"])
        free=sum(max(0,s["free"]-approved[s["id"]]) for s in calc["sites"] if s["eligible"])
        output["additional_allocatable"]=min(len(without-assigned),free)
    return output


def main(argv):
    import argparse
    from incidents.dispatch_cli import credentials,dump
    p=argparse.ArgumentParser(prog="main.py incident handover")
    p.add_argument("--profile");p.add_argument("--as",dest="as_name")
    sub=p.add_subparsers(dest="cmd",required=True)
    sub.add_parser("offer").add_argument("incoming")
    sub.add_parser("accept").add_argument("shift")
    sub.add_parser("snapshot").add_argument("--capacity",action="store_true")
    show=sub.add_parser("show");show.add_argument("--json",action="store_true")
    show.add_argument("--capacity",action="store_true")
    a=p.parse_args(argv or ["--help"]);t=credentials(a)
    if a.cmd=="offer": result=change(t,incoming=a.incoming)
    elif a.cmd=="accept": result=change(t,accept_id=a.shift)
    else:
        result=snapshot(t,capacity_review=(a.capacity or (a.cmd=="show" and not a.json)))
        if a.cmd=="show":
            exercise=result["exercise"]
            result=assess(result)
            if not a.json:
                from incidents.field_cli import compact
                print("当班待办 · "+("演练" if exercise else "事件"))
                for car in result["evidence"]["cars"]:
                    print(f"优先联系 {car['team']}：持有 {car['vehicle']}，最后签收 v{car['signed']}，现行 v{car['current']}。")
                print("已分配、尚未确认到达："+compact(result["unconfirmed_assigned"]))
                for group in result["evidence"]["cohorts"]:
                    states=group["groups"]
                    print(f"已确认到达 {group['confirmed']} 人；只有队伍回执：{compact(states.get('team_only',[]))}；"
                          f"双方均无记录：{compact(states.get('no_evidence',[]))}。")
                if result["seat_shortfall"] is None:
                    print(f"{result['coverage_warning']}；已知未获配 {result['known_unallocated']} 人，总缺口待核。")
                else:print(f"按现行转移名册尚缺 {result['seat_shortfall']} 个名额。")
                if result.get("capacity_warning"):
                    print("新增名额待核："+result["capacity_warning"])
                elif result.get("additional_allocatable",0)>0:
                    print(f"可增配 {result['additional_allocatable']} 人（待批准，未变更现行名册）。")
                return
    print(dump(result))
