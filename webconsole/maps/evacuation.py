"""Screen pedestrian routes against the reported streets, in a local metre projection."""
import math
import re

import requests
from eviltransform import gcj2wgs_exact, wgs2gcj
from shapely.geometry import LineString, Point
from shapely.ops import unary_union

from tools.amap_tool import AmapTool, amap_json
from tools.observations import route_evidence
from webconsole.maps.report_location import directory, road_names


def _coords(raw):
    if not isinstance(raw, str):
        raise ValueError("地图缺少坐标")
    lon, lat = map(float, raw.split(","))
    if not (0 < lat < 55 and 72 < lon < 138):
        raise ValueError("地图坐标超出范围")
    return lon, lat


def _line(raw):
    if not isinstance(raw, str) or not raw:
        raise ValueError("地图缺少路段形状")
    return [_coords(pair) for pair in raw.split(";")]


def _gcj(lat, lon):
    y, x = wgs2gcj(lat, lon)
    return x, y


def _wgs(line):
    return [gcj2wgs_exact(lat, lon) for lon, lat in line]


def _parameter(point):
    return "%.6f,%.6f" % point


def _street(report):
    if report.get("city") and report.get("street"):
        return report["city"], re.sub(r"\d+号$", "", report["street"])
    # Older geocoding snapshots have only the full administrative address.
    label = report["label"]
    for city in directory()[1]:
        if city in label:
            tail = re.split(r"[区县旗]", label.split(city,1)[1])[-1]
            roads = road_names(tail)
            if len(roads) == 1:
                return city, re.sub(r"\d+号$", "", roads[0])
    raise ValueError("请补充积水路段的完整路名，再规划路线")


def _get(tool, endpoint, params):
    result = amap_json(tool.base_url + endpoint, params={**params, "key":tool.api_key},timeout=(4,8))
    if result.get("status") != "1":
        raise ValueError("地图服务暂未返回可用数据，请稍后重试")
    return result


def _hazards(tool, reports, project):
    areas, shapes, roads = [], [], {}
    for report in reports:
        city, name = _street(report)
        center = Point(project(_gcj(report["lat"], report["lon"])))
        areas.append(center.buffer(100))
        if (city,name) not in roads:
            result = _get(tool, "/traffic/status/road", {"city":city,"name":name,"extensions":"all"})
            lines = [_line(r.get("polyline")) for r in result.get("trafficinfo",{}).get("roads",[])
                     if r.get("name") == name]
            if not lines or any(len(line)<2 for line in lines):
                raise ValueError(f"地图缺少{name}的道路形状，暂不能校验绕行")
            roads[city,name] = unary_union([LineString([project(p) for p in line]) for line in lines])
            areas.append(roads[city,name].buffer(45))
            shapes.extend(_wgs(line) for line in lines)
        if roads[city,name].distance(center) > 150:
            raise ValueError(f"{name}的道路形状与报文位置不一致，请核对地点")
    return unary_union(areas), shapes, sorted({name for _,name in roads})


def _candidate(path, origin, site, project, blocked, names):
    info = route_evidence(_parameter(origin),site,{"success":True,"data":path},source="高德步行路径")
    if info["status"] != "map_candidate":
        return None
    points = []
    for step in path["steps"]:
        if not isinstance(step,dict):
            return None
        description = str(step.get("road","")) + str(step.get("instruction",""))
        if any(name in description for name in names) or any(x in description for x in ("轮渡","涉水","地下通道")):
            return None
        try:
            part = _line(step.get("polyline"))
        except ValueError:
            return None
        if points and math.dist(project(points[-1]),project(part[0])) > 5:
            return None
        points.extend(part)
    end = _coords(site["location"])
    if len(points)<2 or math.dist(project(origin),project(points[0]))>40 or math.dist(project(end),project(points[-1]))>50:
        return None
    geometry = LineString([project(p) for p in [origin,*points,end]])
    if blocked.intersects(geometry) or geometry.length < 1:
        return None
    return dict(line=_wgs(points),distance=round(info["distance_m"]),minutes=max(1,round(info["duration_s"]/60)),
                shelter=site["name"])


def _walk(tool,start,end):
    from tools.amap_services import routes
    return routes(_parameter(start),_parameter(end),"walking")


def _detour(tool,start,sites,blocked,project,unproject,names):
    # Probe beyond either end of the local obstruction. A probe is only a routing
    # hint. Both pedestrian legs must pass all checks, including their actual join.
    left,bottom,right,top=blocked.bounds
    middle_x,middle_y=(left+right)/2,(bottom+top)/2
    probes=([(left-90,middle_y),(right+90,middle_y)] if right-left>=top-bottom else
            [(middle_x,bottom-90),(middle_x,top+90)])
    for probe in sorted(probes,key=lambda p:math.hypot(*p)):
        if math.hypot(*probe)>4000:
            continue
        via=unproject(probe)
        waypoint={"location":_parameter(via),"name":"绕行中间点"}
        for first in _walk(tool,start,via):
            if not _candidate(first,start,waypoint,project,blocked,names):
                continue
            join=_line(first["steps"][-1]["polyline"])[-1]
            for _,site in sites[:2]:
                for second in _walk(tool,join,_coords(site["location"])):
                    if not _candidate(second,join,site,project,blocked,names):
                        continue
                    combined={"distance":float(first["distance"])+float(second["distance"]),
                              "duration":float(first["duration"])+float(second["duration"]),
                              "steps":[*first["steps"],*second["steps"]]}
                    candidate=_candidate(combined,start,site,project,blocked,names)
                    if candidate:
                        return candidate
    return None


def plan(history, report_id, origin):
    if not isinstance(origin,list) or len(origin)!=2 or not all(type(n) in (float,int) and math.isfinite(n) for n in origin):
        raise ValueError("请在地图上选择人员出发点")
    lat,lon=origin
    if not (0 < lat < 55 and 72 < lon < 138):
        raise ValueError("所选出发点超出地图服务范围")
    reports=history["markers"]
    selected=next((r for r in reports if r["id"]==report_id),None)
    if not selected or selected["precision"]!="道路附近":
        raise ValueError("请先补充具体的积水道路")
    precise=[r for r in reports if r["precision"]=="道路附近"]
    if history.get("unresolved"):
        raise ValueError("本轮含位置不明的险情，无法校验全部路段。请在新研判中列明受影响的道路。")
    for i,report in enumerate(reports):
        if report["precision"]!="道路附近" and not any(
                p["precision"]=="道路附近" and report["label"] in p["label"] for p in reports[i+1:]):
            raise ValueError("本次研判还有未定位到道路的险情，请补充路名后重新规划")
    start=_gcj(lat,lon)
    lon_scale=111320*math.cos(math.radians(lat))
    def project(p):
        return (p[0]-start[0])*lon_scale,(p[1]-start[1])*111320
    def unproject(p):
        return start[0]+p[0]/lon_scale,start[1]+p[1]/111320
    if math.hypot(*project(_gcj(selected["lat"],selected["lon"])))>10000:
        raise ValueError("请在所报险情附近选择人员出发点（10 公里以内）")
    tool=AmapTool()
    if not tool.api_key:
        raise ValueError("工作台尚未配置高德地图服务")
    try:
        blocked,shapes,names=_hazards(tool,precise,project)
        if blocked.intersects(Point(0,0)):
            raise ValueError("出发点位于报文风险路段附近，无法从此处给出绕行路线。请核实人员实际位置。")
        sites=tool._poi_search("应急避难场所",_parameter(start),radius=3000)
        if not sites.get("success"):
            raise ValueError("附近避险场所查询失败，请稍后重试")
        options=[]
        for site in sites["data"]["pois"]:
            title=site.get("name") or ""
            if not str(site.get("type","")).startswith("公共设施;"):
                continue
            if not re.search("避难场所|避护场所|应急避难所|应急避险场所",title) or re.search("指示牌|标识牌|管理处|办公室|体验馆",title):
                continue
            try:
                end=_coords(site.get("location"))
            except ValueError:
                continue
            location=Point(project(end))
            if location.distance(Point(0,0))<=3000 and not blocked.intersects(location):
                options.append((location.distance(Point(0,0)),site))
        if not options:
            raise ValueError("出发点周边 3 公里内未找到位于风险路段外的避险场所")
        options.sort(key=lambda item:item[0])
        for _,site in options:
            for path in _walk(tool,start,_coords(site["location"])):
                candidate=_candidate(path,start,site,project,blocked,names)
                if candidate:
                    return {**candidate,"roads":names,"avoided":shapes}
        detour=_detour(tool,start,options,blocked,project,unproject,names)
        if detour:
            return {**detour,"roads":names,"avoided":shapes}
    except requests.RequestException:
        raise ValueError("地图服务暂时不可用，请稍后重试") from None
    raise ValueError("返回的步行方案均未通过绕行校验，请核实现场通行情况")
