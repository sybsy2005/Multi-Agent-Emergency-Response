"""An explicit exercise run with durable, version-specific citation snapshots."""
from datetime import datetime,timezone
import json
import hashlib
from utils.model_profiles import service_secret
from utils.agent_profiles import ROLE_NAMES as NAMES
import re
from threading import Lock,Thread
from time import perf_counter
from uuid import uuid4
from rag.knowledge_graph import database, document

CASE="地震 演练县 社区报告震感，部分居民已到集合点，需核实家庭会合地点、重点人员联系和安置点服务；震级、人数、路况未知（虚构演练）。"
_lock=Lock()
_active=None
_instance=uuid4().hex

def init(db):
    db.executescript("""
      CREATE TABLE IF NOT EXISTS assessment(id TEXT PRIMARY KEY,started TEXT,model TEXT,status TEXT,seconds REAL,error TEXT);
      CREATE TABLE IF NOT EXISTS assessment_input(run TEXT PRIMARY KEY REFERENCES assessment(id),scenario TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS assessment_agent(run TEXT REFERENCES assessment(id),name TEXT,body TEXT,PRIMARY KEY(run,name));
      CREATE TABLE IF NOT EXISTS assessment_proof(run TEXT REFERENCES assessment(id),id TEXT,body TEXT,PRIMARY KEY(run,id));
      CREATE TABLE IF NOT EXISTS map_request(
        run TEXT PRIMARY KEY REFERENCES assessment(id), owner TEXT NOT NULL, request_id TEXT NOT NULL,
        city TEXT NOT NULL, message TEXT NOT NULL, previous TEXT NOT NULL, port INTEGER NOT NULL,
        instance TEXT NOT NULL, UNIQUE(owner,request_id));
      CREATE TABLE IF NOT EXISTS map_location(
        run TEXT PRIMARY KEY REFERENCES map_request(run), point TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS map_options(
        run TEXT PRIMARY KEY REFERENCES map_request(run), options TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS map_site_result(
        run TEXT PRIMARY KEY REFERENCES map_request(run), site TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS assessment_map(
        run TEXT PRIMARY KEY REFERENCES assessment(id), body TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS map_intent(
        run TEXT PRIMARY KEY REFERENCES map_request(run), fingerprint TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS decision_review(
        run TEXT NOT NULL REFERENCES assessment(id), decision TEXT NOT NULL,
        disposition TEXT NOT NULL, reviewer TEXT NOT NULL, recorded TEXT NOT NULL,
        PRIMARY KEY(run,decision));
    """)
    from exercises.activities import schema
    schema(db)
    # Records created before input snapshots all ran this one fixed exercise.
    db.execute("INSERT INTO assessment_input SELECT id,? FROM assessment WHERE id NOT IN (SELECT run FROM assessment_input)",(CASE,))

def safe(obj):
    raw=json.dumps(obj,ensure_ascii=False)
    for name in ("DASHSCOPE_API_KEY","AMAP_API_KEY"):
        v=service_secret(name)
        if v:raw=raw.replace(v,"[已隐去]")
    return re.sub(r"(?i)([?&](?:api_key|key|token)=)[^&\s\"\\]+",r"\1[已隐去]",raw)

def runs(owner=None):
    with database() as db:
        init(db)
        return [dict(r) for r in db.execute("""SELECT a.*,m.city,x.id AS activity_id,x.title AS activity_title,x.kind AS activity_kind,
            CASE WHEN x.id IS NOT NULL THEN t.seq END AS round_seq
            FROM assessment a LEFT JOIN activity_round t ON t.run=a.id
            LEFT JOIN activity x ON x.id=t.activity AND x.owner=?
            LEFT JOIN map_request m ON m.run=a.id AND m.owner=? ORDER BY a.started DESC""",(owner,owner))]

def detail(key):
    with database() as db:
        init(db)
        r=db.execute("SELECT * FROM assessment WHERE id=?",(key,)).fetchone()
        if not r:raise ValueError("演练记录不存在")
        agents={n:json.loads(body) for n,body in db.execute("SELECT name,body FROM assessment_agent WHERE run=?",(key,))}
        scenario=db.execute("SELECT scenario FROM assessment_input WHERE run=?",(key,)).fetchone()[0]
        entry=db.execute("SELECT city,message FROM map_request WHERE run=?",(key,)).fetchone()
        return dict(r)|dict(city=entry["city"] if entry else None,message=entry["message"] if entry else None,
                            scenario=scenario,agents={k:agents[k] for k in NAMES if k in agents})

def evidence(key,pid):
    with database() as db:
        init(db)
        r=db.execute("SELECT body FROM assessment_proof WHERE run=? AND id=?",(key,pid)).fetchone()
        if not r:raise ValueError("本次研判中无此证据")
        p=json.loads(r[0])
    try:
        current=document(p["doc"])
    except ValueError:
        p["availability"]="研判时快照（当前资料状态未核实）"
        return p
    p["availability"]=("当前启用版本" if current and current["active"] and current["sha"]==p["sha"] and current["version"]==p["version"]
                       else "研判时快照（当前来源已修改或归档）")
    if p["availability"]=="当前启用版本" and p["meta"].get("document_id"):
        from rag.editions import today
        from rag.knowledge_graph import edition_states
        state=edition_states(today()).get(p["doc"],{})
        p["availability"]="研判时快照 · 今日版本状态："+state.get("state","待核")
    return p

def new(scenario=CASE, *, submission=None, options=None, site=None, fingerprint=None, activity=None):
    from model import factory
    factory.refresh_models()
    key=uuid4().hex
    with database() as db:
        init(db);db.commit();db.execute("BEGIN IMMEDIATE")
        if activity:
            from exercises.activities import check_append
            aid,stage,city_id=activity
            last=check_append(db,submission[0],aid,submission[4])
        db.execute("INSERT INTO assessment VALUES(?,?,?,'running',NULL,NULL)",
           (key,datetime.now(timezone.utc).isoformat(),factory.DEFAULT_CHAT_MODEL))
        db.execute("INSERT INTO assessment_input VALUES(?,?)",(key,scenario))
        if submission:
            db.execute("INSERT INTO map_request VALUES(?,?,?,?,?,?,?,?)",(key,*submission))
            db.execute("INSERT INTO map_options VALUES(?,?)",(key,json.dumps(options or {},ensure_ascii=False)))
            if site:
                db.execute("INSERT INTO map_site_result VALUES(?,?)",(key,json.dumps(site,ensure_ascii=False)))
            if fingerprint:
                db.execute("INSERT INTO map_intent VALUES(?,?)",(key,fingerprint))
        if activity:
            db.execute("INSERT INTO activity_round(run,activity,seq,stage) VALUES(?,?,?,?)",
                       (key,aid,last["seq"]+1 if last else 1,stage))
            db.execute("UPDATE activity SET city=?,city_id=COALESCE(NULLIF(?,''),city_id) WHERE id=?",(submission[2],city_id,aid))
    return key

def execute(key, *, runtime=None, on_report=None):
    token=revision_token=publisher_token=None
    start=perf_counter();status="failed";error=None
    try:
        from model.local_delivery import brief_runtime
        if runtime and set(runtime)-{"num_ctx","num_gpu","num_batch","use_mmap"}:
            raise ValueError("未知的本次演练硬件选项")
        token=brief_runtime.set(runtime)
        from incidents.report_input import parse_input
        from graph.state import create_initial_state
        from graph.graph import create_emergency_response_graph_v2
        graph=create_emergency_response_graph_v2()
        results={}
        record=detail(key)
        scenario=record["scenario"]
        with database() as db:
            activity=db.execute("SELECT x.kind,x.case_data,r.stage FROM activity_round r JOIN activity x ON x.id=r.activity WHERE r.run=?",(key,)).fetchone()
        info=parse_input(scenario)
        from incidents.situation import derive
        with database() as db:
            lineage=db.execute("""WITH RECURSIVE chain(run,previous,message,n) AS (
              SELECT run,previous,message,1 FROM map_request WHERE run=?
              UNION ALL SELECT p.run,p.previous,p.message,c.n+1 FROM map_request p JOIN chain c ON p.run=c.previous)
              SELECT c.*,COALESCE(json_extract(o.options,'$.pickup.coordinates'),
                json_extract(s.site,'$.coordinates')) origin, json_extract(a.body,'$.routes."伤员转运".facility') previous_hospital FROM chain c
              LEFT JOIN assessment_agent a ON a.run=c.previous AND a.name='path_planning'
              LEFT JOIN map_options o ON o.run=c.run LEFT JOIN map_site_result s ON s.run=c.run ORDER BY n DESC""",(key,)).fetchall()
            reports=[r["message"] for r in lineage] or [scenario]
            info["situation"]=derive(reports,[r["origin"] for r in lineage] if lineage else None)
            info["prior_hospitals"]={idx:r["previous_hospital"] for idx,r in enumerate(lineage,1) if r["previous_hospital"]}
        if activity and activity["kind"]=="replay":
            info.update(historical_clock=json.loads(activity["case_data"])["stages"][activity["stage"]]["clock"],
                        draft_only=True,report_site={"status":"historical","label":record["city"]})
        elif record["city"]:
            with database() as db:
                row=db.execute("""SELECT o.options,i.fingerprint FROM map_options o
                    LEFT JOIN map_intent i ON i.run=o.run WHERE o.run=?""",(key,)).fetchone()
                saved_site=db.execute("SELECT site FROM map_site_result WHERE run=?",(key,)).fetchone()
            options=json.loads(row[0]) if row else {}
            if options.get("site"):
                info["operator_site"]=options["site"]
            if row and row["fingerprint"]:
                # The accepted request owns its origin; an old origin can still occur in the quoted history.
                info.pop("rescue_origin_coordinates",None)
                info.pop("team_origin_coordinates",None)
                info.pop("team_staging",None)
                info.pop("pickup_label",None)
            if options.get("pickup"):
                info["rescue_origin_coordinates"]=options["pickup"]["coordinates"]
                info["pickup_label"]=options["pickup"]["label"]
                info["pickup_is_map_entrance"]=options["pickup"].get("source")=="高德目录入口"
            info["evacuation_exits"]=options.get("exits",[])
            if options.get("assembly"):
                info["team_origin_coordinates"]=options["assembly"]["coordinates"]
                info["team_staging"]=options["assembly"]
            if options.get("area"):
                from webconsole.maps.map_services import operation
                area=options["area"]
                try:
                    info["area_catalog"]={**area,"places":operation(dict(action="polygon",**area))}
                except ValueError as exc:
                    info["area_catalog"]={**area,"places":[],"error":str(exc)}
            mode=options.get("evacuation_mode","auto")
            if mode=="auto":
                mode="driving" if re.search(r"(?:安排|组织|采用|使用|统一|集中)(?:大巴|客车|车辆|乘车).{0,5}(?:疏散|转移)|(?:群众|居民)(?:统一|集中)?乘车(?:疏散|转移)",scenario) else "walking"
            info["evacuation_mode"]=mode
            info["draft_only"]=True
            info["workspace_city"]=record["city"]
            if info["location"]=="未知地点":
                info["location"]=record["city"]
            if info["type"]=="未知灾害" and any(w in scenario for w in ("内涝","积水","洪涝")):
                info["type"]="洪涝"
            from tools.report_site import resolve_site
            info["report_site"]=(json.loads(saved_site[0]) if saved_site else
                                 info.get("operator_site") or resolve_site(scenario,info,record["city"]))
            with database() as db:
                db.execute("INSERT OR REPLACE INTO map_site_result VALUES(?,?)",
                           (key,json.dumps(info["report_site"],ensure_ascii=False)))
        if activity and activity["kind"]=="exercise":
            scenario="【假想灾情演练，请编制预案】\n"+scenario
        from exercises.round_revision import active_revision,map_publisher
        first_map_seconds=None
        def publish_map(snapshot):
            nonlocal first_map_seconds
            if first_map_seconds is None:first_map_seconds=round(perf_counter()-start,3)
            with database() as db:
                db.execute("INSERT OR REPLACE INTO assessment_map VALUES(?,?)",(key,safe(dict(snapshot,first_map_seconds=first_map_seconds))))
        publisher_token=map_publisher.set(publish_map)
        revision=None
        if len(lineage)>1 and not info.get("historical_clock"):
            revision=prepare_revision(lineage[-2]["run"],key,record,info,reports,lineage,publish_map)
        revision_token=active_revision.set(revision)
        for update in graph.stream(create_initial_state(scenario,info),stream_mode="updates"):
            for name,node in update.items():
                if name not in NAMES:continue
                row=node["agent_results"][name];data=row.get("data",{})
                if data.get("inherited_from"):
                    rec=dict(revision["agents"][name],inherited_from=data["inherited_from"],tools=[],search_trace=[],seconds=0,model_timing={})
                    if name=="path_planning":
                        rec["map_focus"]=revision["map"]["map_focus"]
                    with database() as db:
                        db.execute("INSERT INTO assessment_agent VALUES(?,?,?)",(key,name,safe(rec)))
                    if on_report is not None:on_report(name,row)
                    results[name]=rec["success"]
                    continue
                trace=data.get("knowledge_trace",{})
                rec=dict(name=NAMES[name],success=row["success"],error=row.get("error"),output=row["output"],
                         seconds=data.get("elapsed_s"),queries=trace.get("queries",[]),citations=trace.get("citations",[]),
                         professional_review=trace.get("professional_review",{}),runtime=data.get("brief_runtime"),action_evidence=data.get("action_evidence",[]),actions=data.get("verification_priorities",[]),upstream_success=data.get("success_count"),
                         tools=data.get("tool_evidence",[]))
                rec["search_trace"]=data.get("search_trace",[])
                audit_fields={"model_draft","knowledge_trace","route_evidence","routes","facilities","route_conflicts",
                             "map_focus","fact_check","tool_evidence","search_trace","brief_runtime","route_receipts",
                             "action_evidence","professional_review","verification_priorities","elapsed_s","model_timing"}
                rec["model_timing"]=data.get("model_timing",{})
                rec["snapshot_data"]={k:v for k,v in data.items() if k not in audit_fields}
                if revision and name in ("path_planning","supervisor") and revision["road_update"] and row["success"]:
                    rec["output"]=revision["summary"]+"\n\n"+rec["output"]
                    row["output"]=rec["output"]
                if name=="path_planning" and revision and revision["road_update"]:
                    rec["route_receipts"]=revision["map"]["route_receipts"]
                    rec["tools"]=revision["calls"]+rec["tools"]
                if data.get("execution_instructions"):
                    rec["execution_instructions"]=data["execution_instructions"]
                if data.get("damage_areas"):
                    rec["damage_areas"]=data["damage_areas"]
                if data.get("facility_leads"):
                    rec["facility_leads"]=data["facility_leads"]
                if name=="disaster_perception":
                    rec["report_site"]=node["disaster_info"].get("report_site",{})
                    rec["evacuation_search"]=node["disaster_info"].get("search_scope",{}).get("evacuation",True)
                    from tools.assessment_routes import hazard_markers
                    rec["hazards"]=hazard_markers(data.get("hazard_areas",{}),info["situation"],data.get("coordinates"))
                if name=="path_planning":
                    rec["facilities"]=data.get("facilities",[])
                    rec["map_focus"]=data.get("map_focus",[])
                    rec["route_conflicts"]=data.get("route_conflicts",[])
                if name in ("path_planning","supervisor"):
                    rec["routes"]=data.get("routes",{})
                if data.get("judgment"):
                    rec["judgment"]=data["judgment"]
                if data.get("fact_check"):
                    rec["fact_check"]=data["fact_check"]
                if "model_draft" in data:
                    rec["model_draft"]=data["model_draft"]
                if data.get("decision_plan"):
                    rec["decision_plan"]=data["decision_plan"]
                with database() as db:
                    db.execute("INSERT INTO assessment_agent VALUES(?,?,?)",(key,name,safe(rec)))
                    db.executemany("INSERT OR IGNORE INTO assessment_proof VALUES(?,?,?)",
                                   [(key,pid,safe(p)) for pid,p in trace.get("proofs",{}).items()])
                if on_report is not None:
                    on_report(name, row)
                results[name]=rec["success"]
        status="completed" if set(results)==set(NAMES) and all(results.values()) else "partial"
    except Exception as exc:
        error=type(exc).__name__+"：工作流未完成，请检查本地服务日志"
        raise
    finally:
        if publisher_token is not None:map_publisher.reset(publisher_token)
        if revision_token is not None:active_revision.reset(revision_token)
        if token is not None:
            brief_runtime.reset(token)
        with database() as db:
            db.execute("UPDATE assessment SET status=?,seconds=?,error=? WHERE id=?",
                       (status,round(perf_counter()-start,3),error,key))
    return detail(key)


def prepare_revision(previous,key,record,info,reports,lineage,publish):
    from incidents.response_points import map_priorities
    from incidents.situation import derive
    from exercises.round_revision import RETRY,dependent_roles,revise_routes,road_names,route_changes_text,select_mode
    from tools.assessment_routes import route_conflicts
    from tools.langchain_tools import RoutePlanningTool
    prior=detail(previous)
    if record["city"]!=prior["city"] or (record["message"]!=RETRY and record["model"]!=prior["model"]):
        return None
    with database() as db:
        for table,column in (("map_site_result","site"),("map_options","options")):
            values=[json.loads(r[0]) for r in db.execute(f"SELECT {column} FROM {table} WHERE run IN (?,?)",(previous,key))]
            if len(values)!=2 or values[0]!=values[1]:return None
    agents=prior["agents"]
    path=agents.get("path_planning",{})
    receipts={**path.get("routes",{}),**path.get("route_receipts",{})}
    info["situation"]=derive(reports,[r["origin"] for r in lineage],road_names(receipts))
    roles=select_mode(record["message"],info,agents)
    if not roles:
        # This is a full reassessment at the same site. Keep directory locations
        # visible, but withhold previous routes and dynamic facility statuses.
        publish(dict(facilities=[{k:v for k,v in p.items() if k!="receiving_note"} for p in path.get("facilities",[])
                                 if p.get("kind")!="team_staging"],routes={},route_conflicts=[]))
        return None
    road_update="path_planning" in roles
    if road_update and not receipts:return None
    hazards=agents["disaster_perception"].get("hazards",[])
    snapshot={k:path.get(k,default) for k,default in (("routes",{}),("facilities",[]),("route_conflicts",[]))}
    snapshot.update(map_focus=map_priorities(info),hazards=hazards)
    summary="【本轮修订】\n"+record["message"]
    calls=[]
    if road_update:
        situation=info["situation"]
        routes,_,changed,_=revise_routes(path,situation)
        def show(routes):
            snapshot.update(routes=routes,route_conflicts=route_conflicts(routes,hazards))
            publish(snapshot)
        show(routes)
        tool=RoutePlanningTool()
        routes,receipts,changes,calls=revise_routes(path,situation,lambda **params:tool.invoke(params))
        dependent_roles(roles,changed,routes)
        subjects=[f["subject"] for f in situation["facts"].values() if f["kind"]=="access" and f["version"]==situation["version"]]
        for role,prior_record in agents.items():
            opinion=prior_record["output"].partition("【本轮可追溯资料】")[0]
            if any(any(subject in line for subject in subjects) and re.search("沿|经|通行|转运|调运|绕行|撤离|进场|疏散",line)
                   for line in opinion.splitlines()):
                roles.add(role)
        snapshot["route_receipts"]=receipts
        snapshot["revision_notice"]=route_changes_text(changes,routes) or "未匹配到需更换的现有路线，请现场复核所指路段。"
        summary+="\n"+snapshot["revision_notice"]
        kept=[name for name,r in routes.items() if name not in changed and r.get("status")=="map_candidate"]
        if kept:summary+="\n沿用地图候选："+"、".join(kept)+"；现场通行待核。"
        show(routes)
    else:publish(snapshot)
    carried=[NAMES[n] for n in NAMES if n not in roles]
    summary+="\n沿用上轮岗位意见："+"、".join(carried)+"。"
    with database() as db:
        db.execute("INSERT OR IGNORE INTO assessment_proof SELECT ?,id,body FROM assessment_proof WHERE run=?",(key,previous))
    return dict(previous=previous,agents=agents,roles=roles,road_update=road_update,map=snapshot,summary=summary,calls=calls)

def _start(key,kind):
    global _active
    thread=Thread(target=execute,args=(key,),daemon=True)
    _active=(key,thread,kind)
    try:
        thread.start()
    except RuntimeError:
        with database() as db:
            db.execute("UPDATE assessment SET status='failed',error='后台任务未启动' WHERE id=?",(key,))
        raise
    return {"id":key}

def launch():
    with _lock:
        if _active and _active[1].is_alive():
            if _active[2]=="quake":return {"id":_active[0]}
            raise ValueError("另一次研判正在运行，请稍后再试")
        return _start(new(),"quake")

# A destination or patient's whereabouts is not a correction of the event site.
_SITE_CORRECTION = re.compile(
    r"(?:事发(?:地(?:点)?|位置)|灾情(?:地点|位置)|险情(?:地点|位置)|事故(?:地点|位置)|(?:刚才|此前|原先|之前)(?:报的|的)?地点)"
    r"(?:填错|报错|写错|有误|不对|错误|变更|更改|更正|纠正|改为|改成|应为|应在|不是|其实[在是]|实际[是在为])"
    r"|(?:更正|纠正|修改|更改|变更)(?:一下)?(?:事发地点|事发地|事发位置|灾情地点|事故地点)"
    r"|(?:^|[，。；！：:\s])(?:地点|位置)(?:报错|写错|填错|有误|改为|改成|应为)"
    r"|(?:^|[，。；！：:\s])(?:实际事发[在地]|事发点实际在|实际地点[是在为])"
    r"|^实际在(?=[^，。；]{1,50}(?:号|园|区|路|街|学校|医院))"
)


def _existing_map_request(db, owner, request_id, fingerprint, message, city, previous, options):
    row=db.execute("""SELECT m.*,i.fingerprint,o.options FROM map_request m
        LEFT JOIN map_intent i ON i.run=m.run LEFT JOIN map_options o ON o.run=m.run
        WHERE m.owner=? AND m.request_id=?""",(owner,request_id)).fetchone()
    if not row:
        return None
    same=(row["fingerprint"]==fingerprint if row["fingerprint"] else
          (row["city"],row["message"],row["previous"])==(city,message,previous)
          and json.loads(row["options"] or "{}")==options)
    if not same:
        raise ValueError("该请求编号已用于另一条险情或选点")
    return {"id":row["run"]}


def launch_map(owner, data, port):
    from tools.report_site import resolve_site
    from webconsole.maps.map_services import validate_options
    options=validate_options(data.get("options", {}))
    confirmed=validate_options({"site":data["confirmed_site"]})["site"] if data.get("confirmed_site") else None
    entrance=None
    if confirmed and data.get("confirmed_entrance"):
        entrance=validate_options({"pickup":{"coordinates":data["confirmed_entrance"],
                                             "label":confirmed["label"][:155]+"入口"}})["pickup"]
    city,message,request_id,previous=(data.get(k,"") for k in ("city","message","request_id","previous"))
    if not all(isinstance(v,str) for v in (city,message,request_id,previous)):
        raise ValueError("城市、险情和请求编号格式有误")
    city,message=city.strip(),message.strip()
    if not 1<=len(city)<=60 or not 1<=len(message)<=2000 or not re.fullmatch("[a-f0-9]{32}",request_id):
        raise ValueError("请选择城市并输入 1 至 2000 字的险情")
    change=bool(data.get("change_site")) or bool(previous and _SITE_CORRECTION.search(message))
    aid=data.get("activity","")
    city_id=data.get("city_id","")
    if not isinstance(city_id,str) or len(city_id)>80:raise ValueError("城市编号格式有误")
    advance=data.get("advance",False)
    if not isinstance(aid,str) or not isinstance(advance,bool):raise ValueError("活动参数错误")
    parts=[city,message,previous,options,change,confirmed,entrance]
    if aid:parts.extend([aid,advance])
    signature=json.dumps(parts,ensure_ascii=False,sort_keys=True)
    digest=hashlib.sha256(signature.encode()).hexdigest()
    submitted=dict(options)
    scenario=message
    prior_site={}
    prior_options={}
    with database() as db:
        init(db)
        old=_existing_map_request(db,owner,request_id,digest,message,city,previous,submitted)
        if old:return _with_packet(db,old)
        from exercises.activities import check_append,owned
        activity=owned(db,owner,aid) if aid else None
        stage=0
        historical=activity and activity["kind"]=="replay"
        if aid:
            last=check_append(db,owner,aid,previous)
            stage=last["stage"] if last else 0
            if historical:
                case=json.loads(activity["case_data"])
                city=case["city"]
                city_id=case["city_id"]
                if advance:
                    if not last or not db.execute("SELECT 1 FROM assessment_agent WHERE run=? AND name='supervisor' AND json_extract(body,'$.success')=1",(previous,)).fetchone():
                        raise ValueError("请先完成本阶段预案")
                    stage+=1
                if stage>=len(case["stages"]):raise ValueError("已到最后阶段")
                packet=case["stages"][stage]
                if not last or advance:
                    message=f"【历史简报 {packet['clock']}】{packet['facts']}"+("\n推演补充："+message if message!="生成阶段预案" else "")
                else:message="推演补充："+message
                scenario=message
        elif previous and db.execute("SELECT 1 FROM activity_round WHERE run=?",(previous,)).fetchone():
            raise ValueError("请从所属活动继续补报")
        if previous:
            row=db.execute("""SELECT i.scenario,o.options,COALESCE(s.site,json_extract(a.body,'$.report_site')) site
                FROM map_request m JOIN assessment_input i ON i.run=m.run JOIN assessment r ON r.id=m.run
                LEFT JOIN map_options o ON o.run=m.run LEFT JOIN map_site_result s ON s.run=m.run
                LEFT JOIN assessment_agent a ON a.run=m.run AND a.name='disaster_perception'
                WHERE m.run=? AND m.owner=? AND (m.city=? OR ?!='') AND r.status!='running'""",(previous,owner,city,aid)).fetchone()
            if not row:raise ValueError("可补充的上一轮研判不存在")
            scenario=row["scenario"]+"\n补充信息："+message
            if len(scenario)>10000:raise ValueError("本场累计报文已满，请先归档，再开始新活动")
            prior_options=json.loads(row["options"] or "{}")
            prior_site=prior_options.get("site") or json.loads(row["site"] or "{}")
            cross_city=bool(aid and activity["city"]!=city)
            if cross_city:
                prior_options={};prior_site={};options={};change=False
    selected_change=(previous and options.get("site") and prior_site.get("coordinates")
                     and prior_site["coordinates"]!=options["site"]["coordinates"])
    change=bool(change or selected_change)
    def same_pick(field):
        current=options.get(field)
        prior=prior_options.get(field)
        if isinstance(current,dict) and isinstance(prior,dict):
            return all(current.get(k)==prior.get(k) for k in ("coordinates","label"))
        return current==prior
    for field in ("assembly","exits"):
        if change and same_pick(field):
            options.pop(field,None)
        elif not change and field not in options and field in prior_options:
            options[field]=prior_options[field]
    if historical:
        options={};site={"status":"historical","label":city}
    elif confirmed:
        site=confirmed
        options["site"]=site
        if change and same_pick("pickup"):
            options.pop("pickup",None)
        if entrance and not options.get("pickup"):
            options["pickup"]={**entrance,"source":"高德目录入口"}
    elif not change and options.get("site"):
        site=options["site"]
        if site["coordinates"]==prior_site.get("coordinates") and "pickup" not in options and prior_options.get("pickup"):
            options["pickup"]=prior_options["pickup"]
    elif not change and prior_site.get("status")=="map_candidate" and prior_site.get("coordinates"):
        site=prior_site
        if prior_site.get("source")=="值班员选点":
            options["site"]=site
        if "pickup" not in options and prior_options.get("pickup"):
            options["pickup"]=prior_options["pickup"]
    else:
        from incidents.report_input import parse_input
        report=message if previous and cross_city else scenario
        if change:
            parts=re.split(r"实际(?:事发地点|位置)?(?:是在|位于|在)|更正为|纠正为|改为|改成|应为",message)
            report=parts[-1].strip(" ，。；：:") or message
        site=options["site"] if selected_change else resolve_site(report,parse_input(report),city)
        if change or site.get("status")!="map_candidate" or not site.get("coordinates"):
            return dict(needs_site=True,site=site,message=scenario,city=city,changing=change,
                        previous_label=prior_site.get("label",""),previous_coordinates=prior_site.get("coordinates",""))
    if not historical:
        from incidents.response_points import reported_points
        updates=reported_points(message)
        for field in ("assembly","pickup"):
            point=options.get(field)
            prior=prior_options.get(field)
            inherited=not change and point and prior and same_pick(field)
            if inherited:
                options[field]=prior
            if field in updates and (not point or inherited or point.get("source")=="高德目录入口"):
                if updates[field]:
                    options[field]=updates[field]
                else:
                    options.pop(field,None)
    with _lock:
        with database() as db:
            old=_existing_map_request(db,owner,request_id,digest,message,city,previous,submitted)
            if old:return _with_packet(db,old)
        if _active and _active[1].is_alive():raise ValueError("另一次研判正在运行，请稍后再试")
        key=new(scenario,submission=(owner,request_id,city,message,previous,port,_instance),
                options=options,site=site,fingerprint=digest,activity=(aid,stage,city_id) if aid else None)
        result=_start(key,"map")
        if historical:result["packet"]=dict(stage=stage,clock=packet["clock"],facts=packet["facts"])
        return result

def _with_packet(db,result):
    row=db.execute("SELECT r.stage,x.case_data FROM activity_round r JOIN activity x ON x.id=r.activity WHERE r.run=? AND x.kind='replay'",(result["id"],)).fetchone()
    if row:
        packet=json.loads(row["case_data"])["stages"][row["stage"]]
        result["packet"]=dict(stage=row["stage"],clock=packet["clock"],facts=packet["facts"])
    return result


def map_progress(owner,key,port):
    with database() as db:
        init(db)
        row=db.execute("""SELECT m.city,m.message,m.port,m.instance,a.status,a.error FROM map_request m
            JOIN assessment a ON a.id=m.run WHERE m.run=? AND m.owner=?""",(key,owner)).fetchone()
        if not row:raise ValueError("未找到本账号的地图研判记录")
        status,error=row["status"],row["error"]
        if status=="running" and row["port"]==port and row["instance"]!=_instance:
            status,error="failed","工作台已重启，本轮研判中断。"
            db.execute("UPDATE assessment SET status=?,error=? WHERE id=?",(status,error,key))
        early=db.execute("SELECT site FROM map_site_result WHERE run=?",(key,)).fetchone()
        preview=db.execute("SELECT body FROM assessment_map WHERE run=?",(key,)).fetchone()
        agents=[];routes={};site=json.loads(early[0]) if early else {};plan={}
        snap=json.loads(preview[0]) if preview else {}
        routes=snap.get("routes",{})
        hazards=snap.get("hazards",[]);facilities=snap.get("facilities",[]);conflicts=snap.get("route_conflicts",[])
        targets=[];evacuation_search=True;map_focus=snap.get("map_focus",[])
        for role,body in db.execute("SELECT name,body FROM assessment_agent WHERE run=? ORDER BY rowid",(key,)):
            a=json.loads(body)
            if role=="path_planning":
                routes=a.get("routes",{})
                facilities=a.get("facilities",[])
                map_focus=a.get("map_focus",[])
                conflicts=a.get("route_conflicts",[])
            if role=="disaster_perception":
                site=a.get("report_site",{})
                hazards=a.get("hazards",[])
                evacuation_search=a.get("evacuation_search",True)
            if role=="risk_assessment":
                for group,items in (("新增区域核查",a.get("damage_areas",[])),("具名设施核查",a.get("facility_leads",[]))):
                    targets.extend(dict(kind="hazard",name=t["name"],coordinates=t["coordinates"],category=group,
                                        field_report=t["quote"],type="同城具名地点候选") for t in items if t["coordinates"])
            if role=="supervisor":plan=a.get("decision_plan",{})
            agents.append(dict(role=role,name=a["name"],success=a["success"],output=a["output"] if a["success"] else "",
                               inherited_from=a.get("inherited_from")))
        opts=db.execute("SELECT options FROM map_options WHERE run=?",(key,)).fetchone()
        options=json.loads(opts[0]) if opts else {}
        if status=="running" and options.get("assembly") and not any(p["kind"]=="team_staging" for p in facilities):
            from incidents.response_points import team_marker
            staging=team_marker(options["assembly"])
            if staging:
                facilities.append(staging)
        by_point={(p["name"],p["coordinates"]):p for p in hazards}
        for t in targets:
            by_point.setdefault((t["name"],t["coordinates"]),t)["field_report"]=t["field_report"]
        hazards=list(by_point.values())
        from exercises.activities import comparison
        history=[dict(item) for item in db.execute("""WITH RECURSIVE chain(id,prev,message,n) AS (
            SELECT run,previous,message,0 FROM map_request WHERE run=? AND owner=?
            UNION ALL SELECT m.run,m.previous,m.message,c.n+1 FROM map_request m JOIN chain c
            ON m.run=c.prev WHERE m.owner=?)
            SELECT c.id,c.message,a.started,a.status FROM chain c JOIN assessment a ON a.id=c.id ORDER BY c.n DESC""",
            (key,owner,owner))]
        from incidents.situation import derive, LABELS
        scene=derive([item["message"] for item in history])
        facts=[dict(f,label=LABELS.get(f["kind"],f["subject"])) for f in scene["facts"].values()]
        return dict(id=key,city=row["city"],message=row["message"],status=status,error=error,agents=agents,comparison=comparison(db,key),
                    history=history,facts=facts,changes=scene["changes"],cautions=scene["cautions"],
                    routes=routes,site=site,hazards=hazards,facilities=facilities,route_conflicts=conflicts,evacuation_search=evacuation_search,
                    options=options,plan=plan,map_focus=map_focus,revision_notice=snap.get("revision_notice",""),
                    first_map_seconds=snap.get("first_map_seconds"),
                    map_ready=bool(preview or any(a["role"]=="path_planning" for a in agents)),
                    reviews=[dict(r) for r in db.execute("SELECT * FROM decision_review WHERE run=?",(key,))])


def review_decision(owner, key, decision, disposition):
    if disposition not in ("采纳建议","暂缓"):raise ValueError("未知审核操作")
    with database() as db:
        init(db)
        db.commit()
        db.execute("BEGIN IMMEDIATE")
        if db.execute("SELECT 1 FROM activity_round r JOIN activity x ON x.id=r.activity WHERE r.run=? AND x.ended IS NOT NULL",(key,)).fetchone():
            raise ValueError("已归档的活动只可回看")
        row=db.execute("""SELECT s.body FROM map_request m JOIN assessment a ON a.id=m.run
            JOIN assessment_agent s ON s.run=m.run AND s.name='supervisor'
            WHERE m.owner=? AND m.run=? AND a.status IN ('completed','partial')""",(owner,key)).fetchone()
        if not row:raise ValueError("未找到可审核的本账号草案")
        if not any(d["key"]==decision for d in json.loads(row[0]).get("decision_plan",{}).get("decisions",[])):
            raise ValueError("本版没有该项建议")
        prior=db.execute("SELECT disposition FROM decision_review WHERE run=? AND decision=?",(key,decision)).fetchone()
        if prior:
            if prior[0]==disposition:return {"disposition":prior[0]}
            raise ValueError("此项已审核，如需变更请提交续报")
        if db.execute("SELECT 1 FROM map_request WHERE previous=?",(key,)).fetchone():
            raise ValueError("已有续报，请在新版本审核")
        db.execute("INSERT INTO decision_review VALUES(?,?,?,?,?)",
                   (key,decision,disposition,owner,datetime.now(timezone.utc).isoformat()))
    return {"disposition":disposition}

def map_markers(owner, key):
    from webconsole.maps.report_location import locate_report, venue_point
    from tools.report_site import named_venue
    with database() as db:
        init(db)
        rows=db.execute("""WITH RECURSIVE reports(run,previous,message,city,depth) AS (
            SELECT run,previous,message,city,0 FROM map_request WHERE run=? AND owner=?
            UNION ALL SELECT m.run,m.previous,m.message,m.city,r.depth+1
            FROM reports r JOIN map_request m ON m.run=r.previous WHERE m.owner=?)
            SELECT r.run,r.city,r.message,l.point,COALESCE(json_extract(o.options,'$.site'),e.site,
                   json_extract(a.body,'$.report_site')) site FROM reports r
            LEFT JOIN map_location l ON l.run=r.run
            LEFT JOIN map_site_result e ON e.run=r.run
            LEFT JOIN map_options o ON o.run=r.run
            LEFT JOIN assessment_agent a ON a.run=r.run AND a.name='disaster_perception'
            ORDER BY depth DESC""",(key,owner,owner)).fetchall()
    if not rows:
        raise ValueError("未找到本账号的地图研判记录")
    markers=[]
    unresolved=[]
    for row in rows:
        venue = named_venue(row["message"])
        site=json.loads(row["site"]) if row["site"] else {}
        if site and (site.get("status")=="map_candidate" or venue or named_venue(site.get("label",""))):
            point=venue_point(site,row["city"])
        elif row["point"] is None:
            point=locate_report(row["message"],row["city"])
            # Geocoding happens outside the write transaction. Concurrent reads converge.
            with database() as db:
                db.execute("INSERT OR IGNORE INTO map_location VALUES(?,?)",
                           (row["run"],json.dumps(point,ensure_ascii=False)))
                stored=db.execute("SELECT point FROM map_location WHERE run=?",(row["run"],)).fetchone()[0]
            point=json.loads(stored)
        else:
            point=json.loads(row["point"])
        if venue and point and point.get("precision") not in ("设施地图候选","人工确认点"):
            point=None
        if point:
            markers.append(dict(id=row["run"],message=row["message"],**point))
        elif site.get("status")=="pending" or venue or re.search("积水|内涝|淹没|塌方|封路|封闭",row["message"]):
            unresolved.append(row["run"])
    return {"markers":markers,"unresolved":unresolved}
