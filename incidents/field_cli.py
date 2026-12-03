import argparse
import json
import os
from pathlib import Path
from threading import Event
from uuid import UUID

import requests
from incidents import field_device as device


def dump(data):
    return json.dumps(data,ensure_ascii=False,indent=2,default=str)


def compact(people):
    """Compact only contiguous IDs with the same prefix and width."""
    import re
    ranges=[]
    for person in sorted(people):
        m=re.fullmatch(r"(.*?)(\d+)",person)
        if ranges and m and ranges[-1][2]==(m[1],len(m[2]),int(m[2])-1):
            ranges[-1][1]=person;ranges[-1][2]=(m[1],len(m[2]),int(m[2]))
        else:
            ranges.append([person,person,(m[1],len(m[2]),int(m[2])) if m else None])
    return "、".join(a if a==b else f"{a} 至 {b}" for a,b,_ in ranges) or "无"


def display(r):
    lines=[f"{'【演练】' if r['exercise'] else ''}安置点恢复对账 · {r['plan_id']}",
           f"需转移 {r['demand']} 人，已安排 {r['assigned']} 人；队伍上报转移 {r['transferred_people']} 人。",
           f"安置点原始登记 {r['department_records']} 条，到计划安置点确认 {r['confirmed_at_target']} 人。"]
    labels={"matched":"队伍与安置点均有记录","site_only":"安置点已接收，待补队伍记录",
            "team_only":"只有队伍回执，待安置点确认","no_evidence":"已安排，双方均无记录",
            "unallocated":"无名额，尚无接收登记","other_site":"其他点有登记，待核对去向",
            "unassigned_arrived":"无预留但安置点有登记，待核","multiple_sites":"多个安置点登记，待核",
            "time_conflict":"登记早于队伍观测，待核","unlinked_arrival":"登记早于方案或对应多份名册，待核"}
    for key,label in labels.items():
        ids=r["groups"].get(key,[])
        if ids: lines.append(f"{label}：{len(ids)} 人 · {compact(ids)}")
    if r["unmatched_department"]:
        lines.append(f"本事件有 {len(r['unmatched_department'])} 条名册外接收记录，未计入本组。")
    return "\n".join(lines)


def source_token():
    t=os.getenv("ARRIVAL_SOURCE_TOKEN")
    if not t: raise ValueError("请通过 ARRIVAL_SOURCE_TOKEN 提供部门专用凭据。")
    return t


def main(argv):
    p=argparse.ArgumentParser(prog="main.py incident field")
    p.add_argument("--profile");p.add_argument("--as",dest="as_name")
    sub=p.add_subparsers(dest="cmd",required=True)
    sub.add_parser("demo").add_argument("--out",type=Path,default=Path("outputs/phase6"))
    sub.add_parser("serve").add_argument("--port",type=int,default=8766)
    for cmd in ("cache","status","record","sync"):
        s=sub.add_parser(cmd);s.add_argument("device",type=Path)
        if cmd=="cache": s.add_argument("plan",type=UUID)
        if cmd in ("cache","sync"): s.add_argument("--url",default="http://127.0.0.1:8766")
        if cmd=="record":
            s.add_argument("--people",nargs="+",required=True);s.add_argument("--observed-at",required=True)
        if cmd=="sync":s.add_argument("--resend",action="store_true")
    s=sub.add_parser("bind");s.add_argument("plan",type=UUID);s.add_argument("order",type=UUID);s.add_argument("roster",type=Path)
    s=sub.add_parser("authorize-source");s.add_argument("plan",type=UUID);s.add_argument("site");s.add_argument("department")
    s=sub.add_parser("import");s.add_argument("csv",type=Path);s.add_argument("--url",default="http://127.0.0.1:8766")
    s=sub.add_parser("show");s.add_argument("plan",type=UUID);s.add_argument("--json",action="store_true")
    a=p.parse_args(argv or ["--help"])
    if a.cmd=="record": print(dump(device.record(a.device,a.people,a.observed_at)));return
    if a.cmd=="status": print(dump(device.status(a.device)));return
    from incidents.dispatch_cli import credentials
    try:
        if a.cmd=="sync": print(dump(device.sync(a.device,a.url,credentials(a),resend=a.resend)));return
        if a.cmd=="cache": print(dump(device.cache(a.device,a.url,credentials(a),a.plan)));return
        if a.cmd=="import": print(dump(device.remote(a.url,"/department/arrivals",source_token(),a.csv.read_bytes())));return
    except requests.RequestException as exc:
        raise ValueError("接入端不可达或应答丢失；队伍端未确认的回执仍在本地。") from exc
    from incidents import store,transfers
    store.initialize()
    if a.cmd=="demo":
        from incidents.field_demo import demo
        return demo(a.out)
    if a.cmd=="serve":
        from incidents.field_http import gateway
        with gateway(a.port) as url:
            print("现场与部门接入端："+url,flush=True);Event().wait()
        return
    t=credentials(a)
    if a.cmd=="bind":
        transfers.bind(t,a.plan,a.order,json.loads(a.roster.read_text(encoding="utf-8-sig")))
        print("转移名册已绑定。")
    elif a.cmd=="authorize-source":
        transfers.authorize_source(t,a.plan,a.site,a.department,token=source_token());print("已登记限定事件与安置点的部门来源。")
    else:
        result=transfers.reconcile(t,a.plan)
        print(dump(result) if a.json else display(result))
