"""Amap facility and route snapshots for one assessment (GCJ-02 throughout)."""
import math
import re
from itertools import combinations

from shapely.geometry import LineString, MultiLineString, Point
from shapely.ops import linemerge
from incidents.situation import affected_routes
from incidents.response_points import STATIONS, matches_station, team_marker
from tools.amap_services import detail_place
from tools.observations import coordinate, matches_destination, route_evidence


def hazard_markers(groups, situation, center):
    markers = {}
    for group, pois in groups.items():
        if group not in ("化工厂","油气设施","仓储设施"):
            continue
        for p in pois:
            if not coordinate(p.get("location")) or not p.get("name"):
                continue
            # Report the source wording, including negations, drills and corrections.
            notes = [s["text"] for s in situation.get("statements", []) if p["name"] in s["text"]
                     and re.search("泄漏|受损|异味|异常|火情|起火|解除|排除", s["text"])]
            note = notes[-1] if notes else ""
            # A question or a resolved report must never turn the directory icon into an alert.
            after_name = note.partition(p["name"])[2]
            abnormal = bool(re.search(r"^(?:处|现场)?[：:，,\s]*(?:现场|巡查|反馈|上报|确认|发现|发生|报告|存在|有|疑似|闻到)*"
                                      r"(?:燃气泄漏|泄漏|受损|异味|异常|火情|起火)",after_name)
                            and not re.search("是否|未|无异常|解除|排除|假设|如果|若|没有",note))
            marker = public_poi(p, "hazard", center)
            marker.update(category=group, field_report=note, abnormal_reported=abnormal)
            markers[marker["coordinates"], marker["name"]] = marker
    return list(markers.values())


def public_poi(p, kind, center):
    return dict(kind=kind, name=p["name"], poi_id=p.get("id"), coordinates=coordinate(p["location"]),
                type=p.get("type") or "", address=p.get("address") if isinstance(p.get("address"),str) else "",
                distance_m=p.get("distance"), search_center=center)


def open_space(p):
    types = str(p.get("type") or "").split(";")
    return (coordinate(p.get("location")) and p.get("name") and "公园广场" in types
            and types[-1] in ("公园", "城市广场") and not re.search("商场|购物|停车|商业|公交",p["name"]))


def plan_routes(call, info, coordinates, *, detail=detail_place, trace=None):
    site = info.get("report_site", {})
    origin = coordinate(info.get("rescue_origin_coordinates") or
                        ("" if info.get("epicenter_coordinates") else site.get("coordinates",coordinates)))
    center = coordinate(site.get("coordinates")) or origin
    pickup = {"coordinates":origin, "label":info.get("pickup_label") or site.get("label") or "接应点"}
    exits = info.get("evacuation_exits") or ([pickup] if origin else [])
    situation = info.get("situation", {})
    catalog, routes = {}, {}

    from incidents.search_scope import derive_scope
    scope = info.get("search_scope")
    if scope is None:
        scope=derive_scope(info,info.get("prior_hospitals"))
    trace = trace if trace is not None else []

    def search(word, kind, radius, search_center):
        if not search_center:
            return [],False
        response = call("poi_search",keywords=word,location=search_center,radius=radius,raw=True)
        data = response.get("data")
        entries = []
        for p in data.get("pois",[]) if response.get("success") and isinstance(data,dict) else []:
            try:
                distance = float(p["distance"])
            except (KeyError,ValueError,TypeError):
                continue
            match = (matches_station(kind,p) if kind in STATIONS else open_space(p) if kind=="assembly" else
                     matches_destination("伤员转运" if kind=="hospital" else "群众疏散",p))
            if not match or not 0<=distance<=radius:
                continue
            item = public_poi(p,kind,search_center)
            if kind=="hospital" and item["name"] in scope.get("refused",{}):
                item["receiving_note"]="上报拒收，本轮不选为转运目的地"
            item["distance_m"] = distance
            ident = (kind, item["coordinates"], item["name"])
            if ident not in catalog:
                catalog[ident] = item
            entries.append(item)
        return sorted(entries,key=lambda row:row["distance_m"]),bool(response.get("success") and isinstance(data,dict))

    def query_path(start, end, mode):
        if not start or not end or start==end:
            return None
        return call("route_planning",origin=start,destination=end,mode=mode,raw=True)

    def candidate(key, start, place, end, mode):
        reply = query_path(start["coordinates"],end,mode)
        record = route_evidence(start["coordinates"],dict(name=place["name"],location=end),reply,
                                source="高德步行路径" if mode=="walking" else "高德驾车路径")
        record.update(mode=mode,origin_label=start["label"],kind=place["kind"],poi_id=place.get("poi_id"),
                      facility_type=place.get("type"),facility_address=place.get("address"),
                      facility_coordinates=place["coordinates"])
        record["pickup_related"]=start["coordinates"]==origin or key=="救援进场"
        data=(reply or {}).get("data") if (reply or {}).get("success") else None
        if not isinstance(data,dict):
            return affected_routes({key:record},situation,start["label"])[key]
        valid=[]
        blocked=None
        for provider_path in [data,*(data.get("alternatives") or [])]:
            if not isinstance(provider_path,dict):
                continue
            receipt=route_evidence(start["coordinates"],{"name":place["name"],"location":end},
                                   {"success":True,"data":provider_path},source=record["source"])
            if receipt["status"]!="map_candidate" or not usable_geometry(provider_path["steps"],start["coordinates"],end):
                continue
            path={**record,**receipt,"steps":provider_path["steps"]}
            path=affected_routes({key:path},situation,start["label"])[key]
            if path["status"]=="withheld":
                blocked=path
            else:
                valid.append(path)
        if valid:
            first,*rest=valid
            first["alternatives"]=[dict(steps=p["steps"],distance=p["distance_m"],duration=p["duration_s"]) for p in rest]
            return first
        if blocked:
            return blocked
        record.update(status="unknown",reason="高德折线不完整或未衔接所选起终点")
        for field in ("distance_m","duration_s"):record.pop(field,None)
        return record

    pedestrian_sites=set()
    departures=0

    def independent(left,right):
        if left["destination"]==right["destination"]:
            return False
        return not any(n["kind"]=="overlap" for n in route_conflicts({"a":left,"b":right},[]))

    hospital_words=("烧伤医院","医院") if scope.get("burn_care") else ("医院",)
    tasks=[("伤员转运",hospital_words,"hospital",[pickup] if origin else [],"driving",1)]
    if scope.get("evacuation",True):
        tasks.extend([("群众疏散",("避难所",),"shelter",exits,"driving" if info.get("evacuation_mode")=="driving" else "walking",2),
                      ("临时集结",("公园","广场"),"assembly",exits,"walking",2)])
    else:
        trace.append(dict(purpose="群众疏散",reason="楼层火灾优先核查被困位置和楼外接应",outcome="无外围疏散回报，不查全区避难所或公园"))
    for purpose,words,kind,starts,mode,limit in tasks:
        count=0
        used=set()
        tried=set()
        accepted=[]
        rings=scope.get("hospital_rings" if kind=="hospital" else "evac_rings",[5000])
        if starts and all(affected_routes({"核查":{"origin":p["coordinates"],"pickup_related":p["coordinates"]==origin}},
                            situation,p["label"])["核查"].get("status")=="withheld" for p in starts):
            start=starts[0]
            routes[purpose]=affected_routes({purpose:{"origin":start["coordinates"],"origin_label":start["label"],
                        "pickup_related":start["coordinates"]==origin}},situation,start["label"])[purpose]
            trace.append(dict(purpose=purpose,reason="本任务可用起点均有封闭回报",outcome="暂停旧线，等待新接应点"))
            continue
        for radius in rings:
            if not starts:
                if center:
                    for word in words:search(word,kind,radius,center)
                trace.append(dict(purpose=purpose,reason="缺少可定位的出发点",
                                  outcome="仅查已选地点周边目录，等待接应坐标" if center else "等待定位，不以城市中心检索"))
                break
            places=[]
            received=False
            for start_point in dict.fromkeys(p["coordinates"] for p in starts):
                for word in words:
                    candidates,ok=search(word,kind,radius,start_point)
                    places.extend(candidates)
                    received=received or ok
            if not received:
                trace.append(dict(purpose=purpose,keywords=words,radius_m=radius,
                                  reason="查询本轮任务所需目录",outcome="接口未返回有效回执，停止扩大范围"))
                break
            places.sort(key=lambda p:p["distance_m"])
            if kind=="assembly" and places:
                use=places[0]["type"].split(";")[-1]
                different=next((p for p in places if p["type"].split(";")[-1]!=use),None)
                if different:
                    places.remove(different)
                    places.insert(1,different)
            def enough():
                if count<limit:return False
                if not scope or kind=="hospital":return True
                return any(independent(a,b) for a,b in combinations(accepted,2))
            for place in places:
                if enough():break
                if kind=="hospital" and "拒收医院名称待核" in scope.get("refused",{}):
                    continue  # preserve directory candidates; do not reissue an unidentified refused route
                identity=place.get("poi_id") or place["coordinates"]
                if identity in tried:continue
                tried.add(identity)
                if place["name"] in scope.get("refused",{}):
                    continue
                end=place["coordinates"]
                if purpose=="临时集结":
                    # A park centroid does not establish a walkable entrance.
                    try:
                        full=detail(place["poi_id"]) if place["poi_id"] else None
                    except (OSError,ValueError):
                        full=None
                    end=coordinate((full or {}).get("entrance"))
                    if not end:
                        continue
                identity=place.get("poi_id") or place["coordinates"]
                if end in used or (purpose!="伤员转运" and (identity in pedestrian_sites or end in pedestrian_sites)):
                    continue
                key=purpose if count==0 else purpose+" · 备选"+str(count)
                for offset in range(len(starts)):
                    start=starts[(departures+offset)%len(starts)]
                    screened=dict(origin=start["coordinates"],destination=end,origin_label=start["label"],
                                  pickup_related=start["coordinates"]==origin,status="unknown",facility=place["name"])
                    precheck=affected_routes({key:screened},situation,start["label"])[key]
                    if precheck["status"]=="withheld":
                        if key not in routes:routes[key]=precheck
                        continue
                    r=candidate(key,start,place,end,mode)
                    if r["status"]=="map_candidate":
                        if count>=limit and not any(independent(r,existing) for existing in accepted):
                            continue
                        routes[key]=r
                        accepted.append(r)
                        used.add(end)
                        if purpose!="伤员转运":
                            pedestrian_sites.update((identity,end))
                            departures+=1
                        count+=1
                        break
                    if key not in routes or r["status"]=="withheld":
                        routes[key]=r
            satisfied=enough()
            reason=("接收方拒收或原候选不再适用" if scope.get("refused") and kind=="hospital" else
                    "核实可达的医疗接收候选" if kind=="hospital" else "从可用出口寻找不同方向的分流候选")
            outcome=("找到可达候选，接收和通行待回报" if satisfied
                     else "未找到足够的可达或分流候选，扩大目录检索" if radius!=rings[-1] else "已达本轮检索上限，剩余条件待回报")
            trace.append(dict(purpose=purpose,reason=reason,keywords=words,centers=[p["coordinates"] for p in starts],
                              radius_m=radius,outcome=outcome))
            if satisfied:break
        if purpose not in routes:
            reason="缺少已定位起点、匹配接收点或有效高德路线回执"
            if kind=="hospital" and "拒收医院名称待核" in scope.get("refused",{}):
                reason="请先确认拒收方名称及替代医院接诊回执"
            routes[purpose]=dict(status="unknown",reason=reason)
    station_center=coordinate(site.get("coordinates")) or coordinate(info.get("rescue_origin_coordinates"))
    if station_center:
        for kind,label in STATIONS.items():
            for radius in scope.get("hospital_rings",[2000,6000]):
                places,ok=search(label,kind,radius,station_center)
                trace.append(dict(purpose=label,reason="查找可联络的支援站点",radius_m=radius,keywords=[label],centers=[station_center],
                                  outcome=f"匹配到{len(places)}处，队伍和车辆状态待调度回报" if ok else "地图服务未返回有效回执"))
                if places or not ok:
                    break
    assembly=coordinate(info.get("team_origin_coordinates"))
    if assembly:
        point=team_marker({**(info.get("team_staging") or {}),"coordinates":assembly})
        label=point["name"]
        catalog["team_staging",assembly,label]=point
    if assembly and coordinate(info.get("rescue_origin_coordinates")) and not info.get("pickup_is_map_entrance"):
        r=candidate("救援进场",{"coordinates":assembly,"label":label},
                    dict(name=pickup["label"],kind="ingress",coordinates=origin),origin,"driving")
        routes["救援进场"]=r
    else:
        routes["救援进场"]=dict(status="unknown",reason="需提供救援队集结点和现场接应点，并核对门岗放行")
    return routes,list(catalog.values())


def shape(step):
    raw=step.get("polyline")
    if not isinstance(raw,str):
        return []
    points=[coordinate(c) for c in raw.split(";")]
    if not all(points):
        return []
    return [tuple(map(float,p.split(","))) for p in points]


def usable_geometry(steps, origin, destination):
    parts=[pts for s in steps if len(pts:=shape(s))>=2]
    if not parts:
        return False
    def gap(a,b):
        return math.hypot((a[0]-b[0])*111320*math.cos(math.radians(a[1])),(a[1]-b[1])*110574)
    # Allow provider snapping to a nearby network node, not a route for another endpoint.
    return (gap(tuple(map(float,origin.split(","))),parts[0][0])<=120
            and gap(parts[-1][-1],tuple(map(float,destination.split(","))))<=120
            and all(gap(a[-1],b[0])<=120 for a,b in zip(parts,parts[1:])))


def route_conflicts(routes, hazards):
    active={k:r for k,r in routes.items() if r.get("status")=="map_candidate"}
    if not active:
        return []
    lon,lat=map(float,next(iter(active.values()))["origin"].split(","))
    sx,sy=111320*math.cos(math.radians(lat)),110574
    def xy(p): return ((p[0]-lon)*sx,(p[1]-lat)*sy)
    def coord(p): return f"{lon+p.x/sx:.6f},{lat+p.y/sy:.6f}"
    lines={}
    for key,r in active.items():
        pieces=[list(map(xy,pts)) for s in r.get("steps",[]) if len(pts:=shape(s))>=2]
        if pieces:
            lines[key]=MultiLineString(pieces)
    notes=[]
    for a,b in combinations(lines,2):
        start_a=Point(xy(tuple(map(float,active[a]["origin"].split(",")))))
        start_b=Point(xy(tuple(map(float,active[b]["origin"].split(",")))))
        if start_a.distance(start_b)<=15:
            same=active[a]["origin"]==active[b]["origin"]
            notes.append(dict(kind="origin",routes=[a,b],coordinates=active[a]["origin"],
                              text=("共用地图起点" if same else "地图起点相邻，可能使用同一出口")+"，请门岗核实能否分口或分时通行。"))
        for incoming,outgoing,out_start in ((a,b,start_b),(b,a,start_a)):
            if active[incoming].get("kind")=="ingress" and active[outgoing].get("kind")!="ingress":
                gate=active[incoming]["destination"]
                if Point(xy(tuple(map(float,gate.split(","))))).distance(out_start)<=15:
                    notes.append(dict(kind="gate",routes=[incoming,outgoing],coordinates=gate,
                                      text="进场接应点与出发点相同或相邻，请门岗核对进出方向和使用时段。"))
        near=lines[a].intersection(lines[b].buffer(6))
        if isinstance(near,MultiLineString):
            near=linemerge(near)
        parts=[near] if isinstance(near,LineString) else list(getattr(near,"geoms",[]))
        longest=max((g for g in parts if isinstance(g,LineString)),key=lambda g:g.length,default=None)
        if longest is not None and longest.length>=30:
            notes.append(dict(kind="overlap",routes=[a,b],coordinates=coord(longest.interpolate(.5,normalized=True)),
                              text="地图折线存在共线或贴近路段，请核实道路宽度、上下层和人车分隔。"))
        else:
            intersection=lines[a].intersection(lines[b])
            points=[intersection] if isinstance(intersection,Point) else getattr(intersection,"geoms",[])
            endpoints={active[a]["origin"],active[a]["destination"]} & {active[b]["origin"],active[b]["destination"]}
            common_points=[Point(xy(tuple(map(float,v.split(","))))) for v in endpoints]
            for point in points:
                if isinstance(point,Point) and not point.is_empty and all(point.distance(p)>12 for p in common_points):
                    notes.append(dict(kind="crossing",routes=[a,b],coordinates=coord(point),
                                      text="地图折线在此交叉，同层通行及现场人车冲突待核。"))
                    break
    for key,line in lines.items():
        for p in hazards:
            distance=line.distance(Point(xy(tuple(map(float,p["coordinates"].split(","))))))
            if distance<=100:
                notes.append(dict(kind="nearby",routes=[key],coordinates=p["coordinates"],
                                  text=p["name"]+"在路线附近（折线图距约"+str(round(distance))+"米）；设施状态及现场间隔待核。"))
    return notes
