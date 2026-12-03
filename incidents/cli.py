import argparse
from datetime import datetime, timezone, timedelta
import json
from pathlib import Path

from incidents import store

TZ = timezone(timedelta(hours=8))
VALUES = {"closed":"封闭","open":"可通行","unknown":"未知"}
KINDS = {"report":"上报","verify":"现场核实","correct":"更正"}


def clock(dt):
    return dt.astimezone(TZ).strftime("%Y-%m-%d %H:%M:%S")


def describe(fact):
    if fact["status"] == "conflict":
        state = "同一观测时刻的核实证据冲突，待复核"
    elif fact["status"] == "verified":
        state = "已核实：" + VALUES.get(fact["value"],fact["value"])
    else:
        state = "待核实"
    pending = "、".join(f"#{p['seq']} {VALUES.get(p['value'],p['value'])}" for p in fact["pending"])
    refs = "、".join(f"#{n}" for n in fact["confirmed_evidence"])
    return (f"{fact['subject']} v{fact['version']} · {state}"
            + (f"（核实依据 {refs}）" if refs else "")
            + (f"；待核线索 {pending}" if pending else ""))


def display(snapshot):
    info = snapshot["incident"]
    lines = [f"{'【演练】' if info['exercise'] else ''}{info['title']} · {info['id']}",
             f"已接报 {snapshot['report_count']} 条；时间均为 UTC+8。"]
    for row in snapshot["timeline"]:
        decision = "更新态势" if row["changed"] else "仅归档，当前态势不变"
        who = f"；核实人 {row['verifier']}，引用 #{row['target']}" if row["verifier"] else ""
        lines.extend([f"#{row['seq']} {KINDS[row['kind']]} | 观测 {clock(row['observed_at'])} | 接收 {clock(row['received_at'])}",
                      f"  {row['source']} / {row['external_id']}{who}：{row['message']}",
                      f"  {decision} → {describe(row['fact_after'])}"])
    lines.append("当前态势")
    lines.extend(f"  {f['area']} / {describe(f)}" for f in snapshot["facts"])
    return "\n".join(lines)


def flood_messages():
    base = dict(area="东片区", subject="东桥", fact_type="road", source="现场一队")
    def t(hm):
        return datetime.fromisoformat("2026-11-26T"+hm+":00+08:00")
    first = dict(kind="report",value="closed",external_id="FD-01",message="桥头可见积水，疑似封路，正在前往核实。",
                 observed_at=t("09:10"),exercise_received_at=t("09:11"))
    second = dict(kind="verify",value="closed",external_id="FD-02",message="已到东桥入口，见封闭围挡，现场值守人员确认封路。",
                  verifier="现场一队·核查员甲（模拟）",target=1,observed_at=t("09:16"),exercise_received_at=t("09:17"))
    third = dict(kind="report",value="open",external_id="FD-03",message="补传离线记录：09:04 观察到车辆通过东桥，描述的是当时情况。",
                 observed_at=t("09:04"),exercise_received_at=t("09:23"))
    return [base | event for event in (first,second,third)]


def flood_demo():
    key = store.create("演练县洪水内涝","洪水","东片区",exercise=True)
    events = flood_messages()
    for event in events:
        store.submit(key, **event)
    duplicate = store.submit(key, **events[-1])
    snapshot = store.view(key)
    assert [r["fact_version"] for r in snapshot["timeline"]]==[1,2,2]
    assert snapshot["facts"][0]["confirmed_evidence"]==[2] and snapshot["facts"][0]["value"]=="closed"
    assert duplicate["duplicate"] and duplicate["report_count"]==3
    return snapshot, duplicate["seq"]


def parser():
    p = argparse.ArgumentParser(prog="main.py incident",description="事件接报、续报、核实与态势回放")
    sub = p.add_subparsers(dest="command",required=True)
    sub.add_parser("dispatch",help="指挥员工作台、队伍收件箱及车辆并发演练")
    sub.add_parser("placement",help="路线、安置容量与属地预案")
    sub.add_parser("field",help="队伍离线回执、安置登记接入与恢复对账")
    sub.add_parser("handover",help="交接班与事件未结事项")
    new = sub.add_parser("new",help="建立一场事件")
    for field in ("title","hazard","area"):
        new.add_argument("--"+field,required=True)
    new.add_argument("--exercise",action="store_true")
    area = sub.add_parser("add-area",help="为事件增加分区")
    area.add_argument("id"); area.add_argument("name")
    for kind, label in KINDS.items():
        a = sub.add_parser(kind,help=label)
        a.add_argument("id",help="事件 UUID")
        for field in ("area","subject","source","external-id","observed-at","value","message"):
            a.add_argument("--"+field,required=True)
        a.add_argument("--fact-type",default="road",choices=["road","headcount"])
        a.add_argument("--lon",type=float)
        a.add_argument("--lat",type=float)
        if kind != "report":
            a.add_argument("--target",required=True,type=int,help="原报告接报序号")
            a.add_argument("--verifier",required=True)
    show = sub.add_parser("show",help="查看时间线、证据及当前态势")
    show.add_argument("id")
    show.add_argument("--through",type=int,help="回放至某个接报序号（含）")
    show.add_argument("--json",action="store_true")
    demo = sub.add_parser("demo",help="新建独立洪涝演练并写入三条接报")
    demo.add_argument("--out",type=Path,help="保存此次实测时间线与 JSON")
    return p


def main(argv=None):
    if argv and argv[0]=="handover":
        from incidents.handover import main as shift_main
        store.initialize()
        return shift_main(argv[1:])
    if argv and argv[0]=="field":
        from incidents.field_cli import main as field_main
        return field_main(argv[1:])
    if argv and argv[0]=="placement":
        from incidents.placement_cli import main as placement_main
        return placement_main(argv[1:])
    if argv and argv[0]=="dispatch":
        from incidents.dispatch_cli import main as dispatch_main
        return dispatch_main(argv[1:])
    a = parser().parse_args(argv)
    store.initialize()
    if a.command=="new":
        print(store.create(a.title,a.hazard,a.area,a.exercise))
    elif a.command=="add-area":
        store.add_area(a.id,a.name)
        print("分区已登记")
    elif a.command=="demo":
        snapshot, seq = flood_demo()
        summary = display(snapshot)+f"\n重传校验：同一来源消息命中 #{seq}，没有产生第 4 条接报。"
        print(summary)
        if a.out:
            dest = a.out / str(snapshot["incident"]["id"])
            dest.mkdir(parents=True,exist_ok=False)
            (dest/"时间线.txt").write_text(summary+"\n",encoding="utf-8")
            (dest/"事件回放.json").write_text(json.dumps(snapshot,ensure_ascii=False,indent=2,default=str),encoding="utf-8")
    elif a.command=="show":
        snapshot=store.view(a.id,a.through)
        print(json.dumps(snapshot,ensure_ascii=False,indent=2,default=str) if a.json else display(snapshot))
    else:
        args = vars(a).copy()
        key, kind = args.pop("id"),args.pop("command")
        result = store.submit(key,kind=kind,**args)
        print(f"{'重复接报，引用原记录' if result['duplicate'] else '接报成功'} #{result['seq']}")
        for fact in result["facts"]:
            print(describe(fact))
