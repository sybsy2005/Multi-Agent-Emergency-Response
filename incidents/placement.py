"""Road evidence, scoped plan clauses and shelter space, evaluated in one snapshot."""
from collections import defaultdict
from datetime import timedelta
from heapq import heappop, heappush
import json
import math
from uuid import uuid4
from zoneinfo import ZoneInfo

from psycopg.types.json import Jsonb
from incidents import dispatch, store
from rag import territorial


def coord(pair):
    if (not isinstance(pair,list) or len(pair)!=2 or
            any(type(v) not in (int,float) or not math.isfinite(v) for v in pair)
            or not -180<=pair[0]<=180 or not -90<=pair[1]<=90):
        raise ValueError("无效的 WGS84 经纬度")
    return pair


def load_network(token,payload):
    """Install one immutable incident input revision, with measured polyline length."""
    p=json.loads(json.dumps(payload))
    for k in ("jurisdiction","area","catalog","source"):
        store.required(p[k])
    effective=store.timestamp(p["effective_at"])
    nodes=p["nodes"]
    for name,point in nodes.items():
        store.required(name); coord(point)
    for group,node in p["cohorts"].items():
        if not store.required(group) or node not in nodes:
            raise ValueError("转移组必须关联登记的起点")
    with store.connect() as db:
        a=dispatch.actor(db,token,"commander");key=a["incident_id"]
        db.execute("SELECT id FROM incident_ops.incident WHERE id=%s FOR UPDATE",(key,))
        if p["exercise"] is not a["exercise"] or not db.execute(
            "SELECT 1 FROM incident_ops.area WHERE incident_id=%s AND name=%s",(key,p["area"])).fetchone():
            raise ValueError("演练标记或分区与事件不符")
        for key_name in ("roads","shelters"):
            ids=[store.required(obj["id"]) for obj in p[key_name]]
            if len(set(ids))!=len(ids):
                raise ValueError("设施或路段标识重复")
        for road in p["roads"]:
            start,end=road["start"],road["end"]
            if start not in nodes or end not in nodes or nodes[start]==nodes[end] or type(road["two_way"]) is not bool:
                raise ValueError("路段端点或方向无效")
            store.required(road["subject"])
            points=[nodes[start],*[coord(x) for x in road.get("via",[])],nodes[end]]
            geom=json.dumps(dict(type="LineString",coordinates=points))
            road["length_m"]=db.execute("SELECT ST_Length(ST_GeomFromGeoJSON(%s)::geography) AS m",(geom,)).fetchone()["m"]
        for site in p["shelters"]:
            if site["node"] not in nodes or type(site["accepting"]) is not bool:
                raise ValueError("安置点位置或接收状态无效")
            store.required(site["name"]);store.required(site["source"])
            for field in ("capacity","occupied","external_reserved"):
                if site.get(field) is not None and (type(site[field]) is not int or site[field]<0):
                    raise ValueError("容量字段必须为非负整数或 null（未知）")
            observed=store.timestamp(site["observed_at"])
            if observed>effective or observed>=store.timestamp(site["valid_until"]):
                raise ValueError("容量回报的观测、生效或截止时间无效")
        old=db.execute("SELECT * FROM incident_ops.placement_input WHERE incident_id=%s ORDER BY revision DESC LIMIT 1",
                       (key,)).fetchone()
        if old and old["payload"]==p:
            return old["revision"]
        if old and (store.timestamp(old["payload"]["effective_at"])>effective or
                    (old["payload"]["jurisdiction"],old["payload"]["area"])!=(p["jurisdiction"],p["area"])):
            raise ValueError("同一事件的数据修订不能倒序或更换辖区、分区")
        rev=old["revision"]+1 if old else 1
        db.execute("INSERT INTO incident_ops.placement_input(incident_id,revision,payload) VALUES (%s,%s,%s)",
                   (key,rev,Jsonb(p)))
        return rev


def segment(road,facts,as_of,max_age_minutes):
    f=facts.get(("road",road["subject"]))
    why="未取得现场核实"
    if f:
        if f["status"]=="verified" and f["value"]=="closed":
            why="现场已核实封闭"
        elif f["status"]=="conflict" or f["pending"]:
            why="有冲突或待核线索"
        elif f["status"]=="verified" and f["value"]=="open":
            why="已核实可通行" if as_of-f["observed_at"]<=timedelta(minutes=max_age_minutes) else "开放观测已过期"
    return {**road,"eligible":why=="已核实可通行","reason":why,
            "evidence":f["confirmed_evidence"] if f else [],"fact_version":f["version"] if f else None,
            "observed_at":f["observed_at"] if f else None}


def shortest(origin,roads,*,verified):
    adj=defaultdict(list)
    for r in roads:
        if verified and not r["eligible"]:
            continue
        adj[r["start"]].append((r["end"],r))
        if r["two_way"]:
            adj[r["end"]].append((r["start"],r))
    best={origin:0.0}; prev={}; queue=[(0.0,origin)]
    while queue:
        dist,node=heappop(queue)
        if dist!=best[node]:
            continue
        for dest,road in adj[node]:
            cost=dist+road["length_m"]
            if cost<best.get(dest,math.inf):
                best[dest]=cost; prev[dest]=(node,road["id"]); heappush(queue,(cost,dest))
    def path(dest):
        if dest not in best:
            return None
        nodes=[dest]; edges=[]
        while nodes[-1]!=origin:
            node,edge=prev[nodes[-1]]
            nodes.append(node);edges.append(edge)
        return dict(nodes=nodes[::-1],edges=edges[::-1],metres=round(best[dest],2))
    return path


def allocate(p, rows, cohort, as_of, holds, max_age_minutes):
    facts,_=store.replay(rows)
    facts={(f["fact_type"],f["subject"]):f for f in facts if f["area"]==p["area"]}
    f=facts.get(("headcount",cohort))
    if not f or f["status"]!="verified" or f["pending"] or cohort not in p["cohorts"]:
        raise ValueError("转移组缺少有效的核实人数或登记起点，暂停分配")
    demand=int(f["value"]); origin=p["cohorts"][cohort]
    roads=[segment(r,facts,as_of,max_age_minutes) for r in p["roads"]]
    mapped,allowed=shortest(origin,roads,verified=False),shortest(origin,roads,verified=True)
    sites=[]
    for s in p["shelters"]:
        candidate,route=mapped(s["node"]),allowed(s["node"])
        other=holds.get(s["id"],0)
        nums=[s.get(k) for k in ("capacity","occupied","external_reserved")]
        reasons=[]
        if not s["accepting"]: reasons.append("未开放接收")
        if not store.timestamp(s["observed_at"])<=as_of<store.timestamp(s["valid_until"]): reasons.append("容量回报过期或未生效")
        free=None
        if None in nums:
            reasons.append("容量未知")
        else:
            free=max(0,nums[0]-nums[1]-nums[2]-other)
            if not free: reasons.append("无剩余名额")
        if not route: reasons.append("无逐段核实可通行的路线")
        sites.append({**s,"other_holds":other,"free":free,"eligible":not reasons,"excluded":reasons,
                      "map_shortest":candidate,"route":route,"allocated":0})
    remaining=demand
    for s in sorted((s for s in sites if s["eligible"]),key=lambda s:(s["route"]["metres"],s["id"])):
        s["allocated"]=min(remaining,s["free"]); remaining-=s["allocated"]
    return dict(cohort=cohort,origin=origin,origin_wgs84=p["nodes"][origin],nodes_wgs84=p["nodes"],
                demand=demand,demand_evidence=f["confirmed_evidence"],roads=roads,sites=sites,
                assigned=demand-remaining,unplaced=remaining)


def evaluate(token,cohort,*,exercise_as_of=None,reserve=False,request_id=None):
    plan_id=request_id or uuid4()
    with store.connect() as db:
        a=dispatch.actor(db,token,"commander");key=a["incident_id"]
        incident=db.execute("SELECT * FROM incident_ops.incident WHERE id=%s FOR UPDATE",(key,)).fetchone()
        if not incident["exercise"] and (exercise_as_of or reserve):
            raise ValueError("注入演练时间和事件内预留仅用于演练；实况跨事件名额须由设施管理方预留")
        old=db.execute("SELECT * FROM incident_ops.placement_plan WHERE id=%s",(plan_id,)).fetchone()
        if old:
            if (old["incident_id"],old["cohort"],old["reserved"])!=(key,cohort,reserve) or (
                    exercise_as_of and store.timestamp(exercise_as_of)!=old["as_of"]):
                raise ValueError("请求编号已用于不同方案")
            return old["result"] | {"current_hold":old["current_hold"]}
        t=store.timestamp(exercise_as_of) if exercise_as_of else db.execute("SELECT clock_timestamp() AS t").fetchone()["t"]
        data=db.execute("""SELECT * FROM incident_ops.placement_input WHERE incident_id=%s
                         AND (payload->>'effective_at')::timestamptz<=%s ORDER BY revision DESC LIMIT 1""",(key,t)).fetchone()
        if not data:
            raise ValueError("没有已生效的本事件路网和安置点容量回报")
        p=data["payload"]
        previous=db.execute("""SELECT * FROM incident_ops.placement_plan WHERE incident_id=%s AND current_hold""",(key,)).fetchall()
        holds=defaultdict(int)
        for h in previous:
            if h["as_of"]>t:
                raise ValueError("存在晚于计算时刻的预留；回放请读取已保存方案")
            if (h["cohort"],h["area"])!=(cohort,p["area"]):
                for s in h["result"]["sites"]: holds[s["id"]]+=s["allocated"]
        refs=territorial.retrieve(db,p["catalog"],p["jurisdiction"],incident["hazard"],incident["exercise"],
                                  t.astimezone(ZoneInfo("Asia/Shanghai")).date())
        rules={topic:item["rule"] for topic,item in refs.items()}
        age=rules["route"].get("max_age_minutes")
        if (rules["route"].get("operator")!="verified_open_only" or type(age) is not int or age<=0 or
                rules["capacity"].get("operator")!="capacity_less_occupied_and_holds" or
                rules["shortfall"].get("operator")!="shortest_then_report_gap"):
            raise ValueError("条款尚未绑定本系统支持的计算规则，需人工核对")
        rows=db.execute(store.REPORTS+" AND received_at<=%s ORDER BY seq",(key,t)).fetchall()
        result=allocate(p,rows,cohort,t,holds,age)
        result.update(id=str(plan_id),incident_id=str(key),exercise=incident["exercise"],as_of=t,revision=data["revision"],
                      jurisdiction=p["jurisdiction"],area=p["area"],network_source=p["source"],
                      reserved=reserve,citations=refs,last_report=rows[-1]["seq"] if rows else None)
        result=json.loads(json.dumps(result,default=str,ensure_ascii=False))
        if reserve:
            db.execute("""UPDATE incident_ops.placement_plan SET current_hold=false
                       WHERE incident_id=%s AND area=%s AND cohort=%s AND current_hold""",(key,p["area"],cohort))
        db.execute("""INSERT INTO incident_ops.placement_plan(id,incident_id,revision,cohort,area,as_of,result,reserved,current_hold)
                   VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s)""",(plan_id,key,data["revision"],cohort,p["area"],t,Jsonb(result),reserve,reserve))
        return result | {"current_hold":reserve}


def saved(token,plan_id,*,release=False):
    with store.connect() as db:
        a=dispatch.actor(db,token,"commander")
        db.execute("SELECT id FROM incident_ops.incident WHERE id=%s FOR UPDATE",(a["incident_id"],))
        row=db.execute("SELECT * FROM incident_ops.placement_plan WHERE id=%s AND incident_id=%s",
                       (plan_id,a["incident_id"])).fetchone()
        if not row:
            raise ValueError("本事件无此安置方案")
        if release:
            db.execute("UPDATE incident_ops.placement_plan SET current_hold=false WHERE id=%s",(plan_id,))
        return row["result"] | {"current_hold":row["current_hold"] and not release}
