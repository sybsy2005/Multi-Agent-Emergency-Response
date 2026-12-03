"""Local command desk and field inbox. All exercise deliveries end in PostgreSQL."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import json
import os
from pathlib import Path
from threading import Barrier
from uuid import UUID, uuid4

from incidents import dispatch, store
from incidents.cli import flood_messages


def dump(data):
    return json.dumps(data,ensure_ascii=False,indent=2,default=str)


def credential_path(key):
    # Exercise profiles are kept under the local OS user, outside exported artifacts.
    return Path(os.environ["LOCALAPPDATA"])/"EmergencyCommandPG17"/"exercise-profiles"/(str(UUID(str(key)))+".json")


def enroll(key, commander, teams, vehicle):
    path = credential_path(key)
    if not store.view(key)["incident"]["exercise"]:
        raise ValueError("此本机演练开户入口只允许演练事件。")
    path.parent.mkdir(parents=True,exist_ok=True)
    old = json.loads(path.read_text(encoding="utf-8")) if path.is_file() else {}
    new = dispatch.provision(key,commander,teams,vehicle)
    if new:
        tmp=path.with_suffix(".tmp")
        tmp.write_text(dump(old|new),encoding="utf-8")
        tmp.replace(path)
    return old|new


def credentials(a):
    if a.profile or a.as_name:
        if not (a.profile and a.as_name):
            raise ValueError("--profile 事件UUID 与 --as 岗位须配套使用。")
        path=credential_path(a.profile)
        if not path.is_file():
            raise ValueError("找不到本机演练凭据。")
        token=json.loads(path.read_text(encoding="utf-8")).get(a.as_name)
        if not token:
            raise PermissionError("本机演练配置没有该岗位。")
        return token
    token=os.getenv("DISPATCH_TOKEN")
    if not token:
        raise PermissionError("请提供本机演练岗位配置或设置 DISPATCH_TOKEN。")
    return token


def display(panel):
    lines=[f"{'【演练】' if panel['exercise'] else ''}{panel['title']} · 任务 {panel['order_id']}",
           f"最新指令 v{panel['version']} · 任务用车 {panel['vehicle']}"]
    for row in panel["history"]:
        ref=f"（现场依据 #{row['evidence_seq']}）" if row["evidence_seq"] else ""
        lines.append(f"v{row['version']} {row['commander']} · {row['body']} {ref}")
    for team,t in panel["teams"].items():
        lines.append(f"{team}：最近领取 v{t['offered']}，最近签收 v{t['acknowledged']}；{t['status']}")
    for r in panel["requests"]:
        state="已归还" if r["released_at"] else r["reason"]
        lines.append(f"用车申请 · {r['team']} · {r['code']} · {state}")
    from incidents.cli import describe
    for r in panel.get("urgent",[]):
        delivery="已确认提醒" if r["ack_at"] else "已领取提醒" if r["offered_at"] else "提醒待领取"
        lines.append(f"紧急变化 #{r['report_seq']} · {describe(r['fact'])} · {r['team']} · "
                     f"{r['priority']} · 指令签收 v{r['signed_version']}/v{r['current_version']} · {delivery}")
    for job in panel.get("reviews",[]):
        lines.append(f"按需研判 · {job['agent']} · {job['status']} · {job['result'] or job['reason']}")
    return "\n".join(lines)


def demo(out=None):
    key=store.create("演练县洪水内涝 · 联合调度","洪水","东片区",exercise=True)
    commander="值班指挥员"
    teams=["现场一队","现场二队"]
    vehicle="演练救援车01"
    tokens=enroll(key,commander,teams,vehicle)
    ct=tokens[commander]
    first,verified,late=flood_messages()
    store.submit(key,**first)
    order=uuid4()
    dispatch.issue(ct,order,teams,vehicle,"东桥疑似封路。两队在东侧待命，不进入桥区；车辆仅申请预留。")
    for team in teams:
        dispatch.receive(tokens[team],order)
        dispatch.acknowledge(tokens[team],order,1)
    barrier=Barrier(2,timeout=15)
    def compete(team):
        rid=uuid4()
        with store.connect() as db:
            pid=db.execute("SELECT pg_backend_pid() AS pid").fetchone()["pid"]
            barrier.wait()
            row=dispatch.reserve(tokens[team],order,1,rid,connection=db)
        return {"db_session":pid,"request":row}
    with ThreadPoolExecutor(max_workers=2) as pool:
        race=list(pool.map(compete,teams))
    assert len({r["db_session"] for r in race})==2
    assert sum(r["request"]["granted"] for r in race)==1
    before=dispatch.board(ct,order)
    store.submit(key,**verified)
    store.submit(key,**late)
    dispatch.revise(ct,order,1,"取消东侧集结，避开已封闭的东桥。改用西侧备选集结点；西线通行待现场核实，确认前原地待命。",
                    "东桥封闭已现场核实，替代路线尚未核实。",evidence=2)
    queued=dispatch.board(ct,order)
    dispatch.receive(tokens[teams[0]],order)
    offered=dispatch.board(ct,order)
    receipt=dispatch.acknowledge(tokens[teams[0]],order,2)
    # Two realistic retries: duplicate v2 receipt, delayed replay of team two's v1 receipt.
    retry=dispatch.acknowledge(tokens[teams[0]],order,2)
    dispatch.acknowledge(tokens[teams[1]],order,1)
    final=dispatch.board(ct,order)
    assert retry["ack_at"]==receipt["ack_at"]
    assert queued["teams"][teams[0]]["acknowledged"]==1 and offered["teams"][teams[0]]["status"]=="已领取新版，待签收"
    assert [final["teams"][t]["acknowledged"] for t in teams]==[2,1]
    assert [final["teams"][t]["offered"] for t in teams]==[2,1]
    proof=dict(incident_id=key,order_id=order,scene=store.view(key),race=race,
               snapshots={"v1_signed":before,"v2_queued":queued,"v2_offered":offered,"final":final})
    summary=display(final)
    print(summary)
    print(f"事件 {key}；数据库并发会话 {race[0]['db_session']}、{race[1]['db_session']}。")
    if out:
        dest=Path(out)/key
        dest.mkdir(parents=True)
        (dest/"调度实测.json").write_text(dump(proof),encoding="utf-8")
        (dest/"指挥台.txt").write_text(summary+"\n",encoding="utf-8")
    return proof


def main(argv):
    p=argparse.ArgumentParser(prog="main.py incident dispatch")
    p.add_argument("--profile",help="本机演练事件 UUID")
    p.add_argument("--as",dest="as_name",help="本机演练岗位")
    sub=p.add_subparsers(dest="cmd",required=True)
    from incidents import alerts, reassessment
    sub.add_parser("alert-demo",help="东桥封路：紧急变化与模型超时演练").add_argument("--out",type=Path)
    sub.add_parser("alerts",help="本岗位全部有效变化提醒")
    sub.add_parser("reviews",help="指挥员查看按需研判队列与历史版本")
    retry=sub.add_parser("retry-review",help="重试当前版本的超时或失败岗位")
    retry.add_argument("alert_id",type=UUID); retry.add_argument("version",type=int); retry.add_argument("agent")
    sub.add_parser("watch-desk",help="持续显示已提交的紧急变化")
    work=sub.add_parser("review-worker",help="后台研判；默认持续运行，--drain 处理完当前队列退出")
    work.add_argument("--drain",action="store_true")
    work.add_argument("--timeout",type=float,default=120)
    for verb in ("receive-alert","ack-alert"):
        sub.add_parser(verb).add_argument("alert_id",type=UUID)
    watch=sub.add_parser("watch-road",help="为已派任务登记路段依赖，并核对现状")
    watch.add_argument("order",type=UUID);watch.add_argument("area");watch.add_argument("road")
    watch.add_argument("--mission",choices=alerts.MISSIONS,default="access")
    sub.add_parser("demo",help="运行东桥并发抢车和新版回执演练").add_argument("--out",type=Path)
    setup=sub.add_parser("enroll",help="本机管理操作：登记演练队伍和车辆")
    setup.add_argument("incident"); setup.add_argument("--commander",required=True)
    setup.add_argument("--teams",nargs="+",required=True); setup.add_argument("--vehicle",required=True)
    sub.add_parser("list",help="列出本岗位可见任务")
    for cmd in ("issue","change","cancel","board","receive","ack","reserve","release"):
        s=sub.add_parser(cmd)
        s.add_argument("order",type=UUID,help="任务UUID；新派单使用新UUID，重试复用")
        if cmd in ("issue","change","cancel"):
            s.add_argument("--body",required=True); s.add_argument("--evidence",type=int)
        if cmd=="issue":
            s.add_argument("--teams",nargs="+",required=True); s.add_argument("--vehicle",required=True)
            s.add_argument("--road",nargs=2,action="append",default=[],metavar=("AREA","ROAD"))
            s.add_argument("--mission",choices=alerts.MISSIONS,default="access")
        if cmd in ("change","cancel","ack","reserve"):
            s.add_argument("--version",type=int,required=True,help="当前依据的指令版本")
        if cmd in ("change","cancel","reserve","release"):
            s.add_argument("--request-id",type=UUID,required=True)
        if cmd in ("change","cancel","release"):
            s.add_argument("--reason",required=True)
        if cmd=="board":
            s.add_argument("--json",action="store_true")
    a=p.parse_args(argv or ["--help"])
    store.initialize()
    if a.cmd=="alert-demo":
        from incidents.alert_demo import demo as alert_demo
        return alert_demo(a.out)
    if a.cmd=="demo":
        return demo(a.out)
    if a.cmd=="enroll":
        enroll(a.incident,a.commander,a.teams,a.vehicle)
        print("演练岗位与车辆已登记。")
        return
    t=credentials(a)
    if a.cmd=="alerts":
        print(dump(alerts.desk(t)))
    elif a.cmd=="reviews":
        print(dump(reassessment.jobs(t)))
    elif a.cmd=="retry-review":
        reassessment.retry(t,a.alert_id,a.version,a.agent)
        print("已排入后台研判队列。")
    elif a.cmd=="watch-road":
        alerts.watch_road(t,a.order,a.area,a.road,a.mission)
        print("路段依赖已登记。")
    elif a.cmd in ("receive-alert","ack-alert"):
        print(dump(alerts.receipt(t,a.alert_id,ack=a.cmd=="ack-alert")))
    elif a.cmd=="watch-desk":
        for rows in alerts.watch_desk(t):
            print(dump(rows),flush=True)
    elif a.cmd=="review-worker":
        import asyncio
        asyncio.run(reassessment.worker(t,timeout=a.timeout,drain=a.drain,
                                        on_result=lambda row: print(dump(row),flush=True)))
    elif a.cmd=="list":
        with store.connect() as db:
            who=dispatch.actor(db,t)
            rows=db.execute("""SELECT DISTINCT r.order_id FROM incident_ops.recipient r WHERE r.incident_id=%s
                               AND (%s OR r.team=%s) ORDER BY r.order_id""",
                            (who["incident_id"],who["role"]=="commander",who["name"])).fetchall()
        print(dump(rows))
    elif a.cmd=="board":
        panel=dispatch.board(t,a.order)
        print(dump(panel) if a.json else display(panel))
    elif a.cmd=="issue":
        print(dump(dispatch.issue(t,a.order,a.teams,a.vehicle,a.body,a.evidence,roads=a.road,mission=a.mission)))
    elif a.cmd in ("change","cancel"):
        print(dump(dispatch.revise(t,a.order,a.version,a.body,a.reason,a.evidence,
                                   cancel=a.cmd=="cancel",request_id=a.request_id)))
    elif a.cmd=="receive":
        print(dump(dispatch.receive(t,a.order)))
    elif a.cmd=="ack":
        print(dump(dispatch.acknowledge(t,a.order,a.version)))
    elif a.cmd=="reserve":
        print(dump(dispatch.reserve(t,a.order,a.version,a.request_id)))
    elif a.cmd=="release":
        print(dump(dispatch.release(t,a.order,a.request_id,a.reason)))
