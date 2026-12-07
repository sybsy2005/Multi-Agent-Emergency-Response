"""Durable exercise sessions and frozen, time-bounded historical case packets."""
import json
from datetime import datetime, timezone
from uuid import uuid4

from rag.knowledge_graph import database

LUDING = "https://news.youth.cn/jsxw/202209/t20220905_13976467.htm"
JISHI = "https://m.12371.gov.cn/content/2023-12/19/content_454677.html"
CASES = {
    "luding": dict(title="2022 年四川泸定地震",city="四川省 甘孜藏族自治州 泸定",city_id="101271803", stages=[
        dict(clock="2022-09-05 13:12", facts="泸定县12:52发生6.8级地震，13:03又发生3.1级地震。震中周边有磨西镇、得妥镇等乡镇。伤亡及道路通行情况待核。",
             decision="13:17消息：消防部门调派泸定县前突力量核查灾情，另调七个支队增援。调派记录不能视为已到场。",source=LUDING),
        dict(clock="2022-09-05 13:42", facts="县城有老旧房屋受损，磨西镇通信中断。消防人员在赶赴震中途中发现大坝村附近G318发生滑坡、道路中断。",
             decision="13:57消息：泸定交警配合武警抢通S211，目标是恢复通往磨西镇的救援通道。",source=LUDING)]),
    "jishishan": dict(title="2023 年甘肃积石山地震",city="甘肃省 临夏回族自治州 积石山",city_id="101161107", stages=[
        dict(clock="2023-12-19 01:45", facts="积石山县于18日23:59发生6.2级地震，震源深度10公里。大河家镇有房屋倒塌及人员被困的初报。村级人数、夜间安置和转运条件待核。",
             decision="04:54公开报道：截至02:30，甘肃省卫健委抽调173名医护人员，调派33辆医疗救援和防疫等车辆。",source=JISHI),
        dict(clock="2023-12-19 06:28", facts="G310大河家黄河大桥出现裂缝。06:28交通部门情况更新时，其他路段仍在排查，铁路设施所受影响也在调查。",
             decision="06:28公开的桥梁通行安排区分车型：应急车辆和小型车辆可通行，大型车辆禁行。",source=JISHI)])
}


def schema(db):
    db.executescript("""
        CREATE TABLE IF NOT EXISTS activity(
            id TEXT PRIMARY KEY, owner TEXT NOT NULL, kind TEXT NOT NULL, title TEXT NOT NULL,
            city TEXT NOT NULL, city_id TEXT NOT NULL, case_data TEXT NOT NULL, started TEXT NOT NULL, ended TEXT);
        CREATE UNIQUE INDEX IF NOT EXISTS active_per_owner ON activity(owner) WHERE ended IS NULL;
        CREATE TABLE IF NOT EXISTS activity_round(run TEXT PRIMARY KEY REFERENCES assessment(id),
            activity TEXT NOT NULL REFERENCES activity(id), seq INTEGER NOT NULL, stage INTEGER NOT NULL,
            verdict TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '', UNIQUE(activity,seq));
    """)


def setup(db):
    from exercises.quake_run import init
    init(db)
    db.commit()


def owned(db,owner,key):
    row=db.execute("SELECT * FROM activity WHERE owner=? AND id=?",(owner,key)).fetchone()
    if not row:raise ValueError("未找到该活动")
    return row


def latest(db,key):
    return db.execute("""SELECT r.*,a.status FROM activity_round r JOIN assessment a ON a.id=r.run
        WHERE activity=? ORDER BY seq DESC LIMIT 1""",(key,)).fetchone()


def summary(db,row):
    last=latest(db,row["id"])
    result={k:row[k] for k in ("id","kind","title","city","city_id","started","ended")}
    result.update(last=last["run"] if last else "", rounds=last["seq"] if last else 0,
                  status=last["status"] if last else "", stage=last["stage"] if last else 0)
    case=json.loads(row["case_data"])
    if case:
        packet=case["stages"][result["stage"]]
        result.update(clock=packet["clock"],facts=packet["facts"],stages=len(case["stages"]))
    return result


def state(owner):
    with database() as db:
        setup(db)
        row=db.execute("SELECT * FROM activity WHERE owner=? AND ended IS NULL",(owner,)).fetchone()
        return dict(active=summary(db,row) if row else None,cases=[dict(id=k,title=c["title"]) for k,c in CASES.items()])


def create(owner,data):
    kind=data.get("kind")
    if kind not in ("exercise","replay"):raise ValueError("请选择演练或历史案例推演")
    case=CASES.get(data.get("case","")) if kind=="replay" else None
    if kind=="replay" and not case:raise ValueError("请选择历史案例")
    title=data.get("title","")
    if not isinstance(title,str):raise ValueError("活动名称格式有误")
    title=title.strip() or (case["title"] if case else "")
    city,city_id=(case["city"],case["city_id"]) if case else (data.get("city",""),data.get("city_id",""))
    if not (0<len(title)<=80 and isinstance(city,str) and 0<len(city)<=60 and isinstance(city_id,str) and 0<len(city_id)<=80):raise ValueError("请填写活动名称并选择城市")
    with database() as db:
        setup(db);db.execute("BEGIN IMMEDIATE")
        old=db.execute("SELECT * FROM activity WHERE owner=? AND ended IS NULL",(owner,)).fetchone()
        if old:
            if (kind,title,city)!=(old["kind"],old["title"],old["city"]):raise ValueError("已有进行中的活动，请先结束")
            return summary(db,old)
        key=uuid4().hex
        db.execute("INSERT INTO activity VALUES(?,?,?,?,?,?,?,?,NULL)",(key,owner,kind,title,city,city_id,
                   json.dumps(case,ensure_ascii=False),datetime.now(timezone.utc).isoformat()))
        return summary(db,owned(db,owner,key))


def check_append(db,owner,key,previous):
    row=owned(db,owner,key)
    if row["ended"]:raise ValueError("活动已结束，只可回看")
    last=latest(db,key)
    if (last["run"] if last else "")!=previous:raise ValueError("活动已更新，请刷新后继续")
    return last


def finish(owner,key,expected,port):
    from exercises.quake_run import map_progress
    if expected:map_progress(owner,expected,port)
    with database() as db:
        setup(db);db.execute("BEGIN IMMEDIATE")
        row=owned(db,owner,key)
        if not row["ended"]:
            last=check_append(db,owner,key,expected)
            if last and last["status"]=="running":raise ValueError("本轮正在生成预案，完成后即可归档")
            db.execute("UPDATE activity SET ended=? WHERE id=?",(datetime.now(timezone.utc).isoformat(),key))
        return summary(db,owned(db,owner,key))


def comparison(db,run):
    row=db.execute("""SELECT r.stage,r.verdict,r.note,x.case_data,s.body FROM activity_round r
        JOIN activity x ON x.id=r.activity JOIN assessment_agent s ON s.run=r.run AND s.name='supervisor'
        JOIN assessment a ON a.id=r.run WHERE r.run=? AND x.kind='replay' AND a.status IN ('partial','completed')""",(run,)).fetchone()
    if not row:return None
    agent=json.loads(row["body"])
    if not agent.get("success") or not agent.get("output"):return None
    stage=json.loads(row["case_data"])["stages"][row["stage"]]
    return dict(clock=stage["clock"],decision=stage["decision"],source=stage["source"],
                verdict=row["verdict"],note=row["note"])


def save_verdict(owner,data):
    with database() as db:
        setup(db);db.execute("BEGIN IMMEDIATE")
        activity=owned(db,owner,data["id"])
        run=data["run"]
        if activity["ended"] or not db.execute("SELECT 1 FROM activity_round WHERE activity=? AND run=?",(activity["id"],run)).fetchone() or not comparison(db,run):
            raise ValueError("本轮暂不可记录对照结论")
        verdict,note=data.get("verdict"),data.get("note","")
        if verdict not in ("一致","部分一致","有差异","资料不足") or not isinstance(note,str) or len(note)>2000:
            raise ValueError("请检查对照结论与说明")
        db.execute("UPDATE activity_round SET verdict=?,note=? WHERE run=?",(verdict,note,run))
        return {"ok":True}


def archive(owner,kind,key=None):
    with database() as db:
        setup(db)
        if not key:
            return [summary(db,r) for r in db.execute("SELECT * FROM activity WHERE owner=? AND kind=? AND ended IS NOT NULL ORDER BY ended DESC",(owner,kind))]
        row=owned(db,owner,key)
        if not row["ended"]:raise ValueError("活动尚未归档")
        case=json.loads(row["case_data"])
        rounds=[]
        for r in db.execute("""SELECT t.run,t.seq,t.stage,m.message,a.status,s.body FROM activity_round t
            JOIN assessment a ON a.id=t.run JOIN map_request m ON m.run=t.run
            LEFT JOIN assessment_agent s ON s.run=t.run AND s.name='supervisor'
            WHERE t.activity=? ORDER BY t.seq""",(key,)):
            body=json.loads(r["body"] or "{}")
            packet=case["stages"][r["stage"]] if case else {}
            plan=body.get("decision_plan") or {}
            rounds.append(dict(id=r["run"],seq=r["seq"],stage=r["stage"],clock=packet.get("clock"),
                               facts=packet.get("facts"),message=r["message"],status=r["status"],
                               changes=[c["after"]["quote"] for c in plan.get("changes",[])
                                        if (c.get("after") or {}).get("quote")],
                               revisions=[f"{item['key']} · {item['status']}" for item in plan.get("delta",[])
                                          if item.get("key") and item.get("status") and item["status"]!="沿用"],
                               draft=body.get("output","") if body.get("success") else "",comparison=comparison(db,r["run"])))
        return dict(activity=summary(db,row),rounds=rounds)


def historical_reply(role,state):
    """Use the graph's normal role ordering, with only this cutoff's inputs."""
    from Agent.base_agent import AgentResult
    from langchain_core.messages import HumanMessage, SystemMessage
    from model.factory import get_model_for_agent
    from model.local_delivery import generate_report,is_local_report_model
    from exercises.quake_run import NAMES
    from utils.agent_profiles import role_prompt
    upstream=[NAMES[k]+"："+v["output"] for k,v in state.get("agent_results",{}).items()
              if k in NAMES and v.get("success")]
    clock=state["disaster_info"]["historical_clock"]
    task="汇总各岗位意见并形成可审核的分组行动预案" if role=="supervisor" else "给出本岗位的判断、行动建议、责任分工与回报条件"
    prompt=(f"你是{NAMES[role]}。历史案例盲推，业务时间为北京时间{clock}。{task}。"
                "仅用已释放的报文及本轮岗位意见。用户补充属于推演条件。不得引用事后记忆、真实指挥决策、当前地图或天气。"
                "区分已知、待核和建议。未提供的数据保持未知。")
    messages=[SystemMessage(content=role_prompt(prompt,state,role)),
              HumanMessage(content=state["user_input"]+"\n本轮已有岗位意见：\n"+"\n".join(upstream))]
    model=get_model_for_agent(role)
    if is_local_report_model(model):
        text,_=generate_report(model,messages,supervisor=role=="supervisor")
    else:text=model.invoke(messages).content
    if not isinstance(text,str) or not text.strip():raise ValueError("模型未返回本轮意见")
    return AgentResult(success=True,agent_name=role,output=text.strip())
