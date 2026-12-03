import argparse
import json
from pathlib import Path
from uuid import UUID,uuid4

from incidents import placement,store
from incidents.cli import flood_messages
from incidents.dispatch_cli import credentials,enroll,dump
from rag import territorial

EXAMPLE=Path(__file__).resolve().parents[1]/"examples/placement"


def display(p):
    lines=[f"{'【虚构演练】' if p['exercise'] else ''}{p['jurisdiction']} · {p['cohort']} · {p['as_of']}",
           f"事件 {p['incident_id']} · 方案 {p['id']} · 路网/容量修订 {p['revision']}",
           f"起点：{p['origin']}，已核实需求 {p['demand']} 人（接报 {p['demand_evidence']}）。"]
    edges={r["id"]:r for r in p["roads"]}
    for r in p["roads"]:
        if not r["eligible"]:
            lines.append(f"排除路段：{r['subject']} · {r['reason']}，证据 {r['evidence']}。")
    for s in p["sites"]:
        lines.append(f"\n{s['name']}：容量 {s['capacity']} − 已入住 {s['occupied']} − 既有外部预留 "
                     f"{s['external_reserved']} − 其他组本地预留 {s['other_holds']} → 剩余 {s['free']}；本组分配 {s['allocated']} 人。")
        if s["excluded"]: lines.append("排除原因："+"、".join(s["excluded"]))
        direct=s["map_shortest"]
        if direct and direct!=s["route"]:
            rejected=[edges[i]["subject"] for i in direct["edges"] if not edges[i]["eligible"]]
            lines.append(f"原地图短路 {' → '.join(direct['nodes'])}（{direct['metres']} 米）排除：{'、'.join(rejected)}。")
        if s["route"]:
            path=s["route"]
            lines.append(f"核实可达：{' → '.join(path['nodes'])}（{path['metres']} 米，演练路网计算）。")
        lines.append(f"容量来源：{s['source']}，观测 {s['observed_at']}，有效至 {s['valid_until']}。")
    lines.extend(["",f"需求 {p['demand']} = 分配 {p['assigned']} + 未安置 {p['unplaced']}。"
                      + ("当前已预留名额。" if p["current_hold"] else "此方案当前不占用名额。")
                      +"分配不等同于出发、到达或入住。"])
    if p["unplaced"]:
        lines.append(f"待指挥员决定：为余下 {p['unplaced']} 人协调增援名额，取得容量和安全路线回报后重算。")
    for r in p["citations"].values():
        lines.append(f"\n《{r['title']}》{r['edition']} 第 {r['clause']} 条（{r['source']} 第 {r['line_no']} 行）：{r['quote']}")
    return "\n".join(lines)


def demo(out=None):
    net=json.loads((EXAMPLE/"东桥演练路网.json").read_text(encoding="utf-8"))
    territorial.build(EXAMPLE/"policies.json",net["catalog"])
    key=store.create("东桥封路 · 洪涝转移安置","洪水",net["area"],exercise=True)
    token=enroll(key,"值班指挥员",["安置联络组"],"演练转运车")["值班指挥员"]
    for e in flood_messages():
        store.submit(key,**e)
    p=prepare_flood_plan(key,token,net)
    text=display(p)
    print(text)
    if out:
        dest=Path(out)/key;dest.mkdir(parents=True)
        (dest/"转移安排.txt").write_text(text+"\n",encoding="utf-8")
        (dest/"计算与条款.json").write_text(dump(p),encoding="utf-8")
    return p


def prepare_flood_plan(key,token,net):
    def evidence(subject,fact_type,value,source,location=None):
        geo={} if not location else dict(lon=location[0],lat=location[1])
        fields=dict(area=net["area"],subject=subject,fact_type=fact_type,value=value,source=source,
                    observed_at="2026-11-26T09:24:00+08:00",exercise_received_at=net["effective_at"],**geo)
        first=store.submit(key,kind="report",message=f"演练上报：{subject}，{value}",
                           external_id=subject+"-报",**fields)
        store.submit(key,kind="verify",target=first["seq"],verifier=source+"·模拟核查员",
                     message=f"演练核实：{subject}，{value}",external_id=subject+"-核",**fields)
    for road in net["roads"]:
        if road["subject"]!="东桥":
            evidence(road["subject"],"road","open","演练道路巡查队")
    cohort="东片区待转移组"
    evidence(cohort,"headcount","78","演练登记组",net["nodes"]["集合点"])
    placement.load_network(token,net)
    rid=uuid4()
    args=dict(exercise_as_of="2026-11-26T09:30:00+08:00",reserve=True,request_id=rid)
    p=placement.evaluate(token,cohort,**args)
    assert placement.evaluate(token,cohort,**args)==p
    assert placement.saved(token,rid)==p
    assert [s["allocated"] for s in p["sites"]]==[0,36] and p["unplaced"]==42
    assert "E2" in p["sites"][1]["map_shortest"]["edges"] and "E2" not in p["sites"][1]["route"]["edges"]
    assert all(r["edition"]=="2026.2" for r in p["citations"].values())
    return p


def main(argv):
    parser=argparse.ArgumentParser(prog="main.py incident placement")
    parser.add_argument("--profile");parser.add_argument("--as",dest="as_name")
    sub=parser.add_subparsers(dest="cmd",required=True)
    sub.add_parser("demo").add_argument("--out",type=Path)
    build=sub.add_parser("index-build");build.add_argument("catalog");build.add_argument("manifest",type=Path)
    build.add_argument("--stage-only",action="store_true")
    switch=sub.add_parser("index-switch");switch.add_argument("catalog");switch.add_argument("generation")
    sub.add_parser("load").add_argument("network",type=Path)
    run=sub.add_parser("plan");run.add_argument("cohort");run.add_argument("--exercise-as-of")
    run.add_argument("--reserve",action="store_true");run.add_argument("--request-id",type=UUID)
    for cmd in ("show","release"):
        sub.add_parser(cmd).add_argument("id",type=UUID)
    args=parser.parse_args(argv or ["--help"])
    store.initialize()
    if args.cmd=="demo": return demo(args.out)
    # Index management is local operator maintenance, like provisioning the DB.
    if args.cmd=="index-build":
        print(territorial.build(args.manifest,args.catalog,stage_only=args.stage_only));return
    if args.cmd=="index-switch":
        with store.connect() as db: territorial.activate(db,args.catalog,args.generation)
        print("已切换至指定索引");return
    token=credentials(args)
    if args.cmd=="load":
        print("路网与容量修订",placement.load_network(token,json.loads(args.network.read_text(encoding="utf-8"))));return
    result=(placement.evaluate(token,args.cohort,exercise_as_of=args.exercise_as_of,reserve=args.reserve,
                               request_id=args.request_id) if args.cmd=="plan" else
            placement.saved(token,args.id,release=args.cmd=="release"))
    print(display(result))
