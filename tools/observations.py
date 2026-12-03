"""Normalize tool evidence before caching, sharing or publishing it."""
import math
import re

SIMULATIONS = {
    "public_opinion_analysis": "舆情样本", "signal_location": "信号定位",
    "evolution_simulation": "灾害演化", "base_station_status": "基站状态",
    "road_loss_analysis": "道路损毁", "material_inventory": "物资库存",
    "vehicle_dispatch": "车辆调度", "vital_signs_monitor": "生命体征",
    "notification_publish": "通知回执", "rumor_refutation": "辟谣公告草稿",
}


def coordinate(value):
    if not isinstance(value, str):
        return ""
    pair = value.strip().split(",")
    if len(pair) != 2:
        return ""
    try:
        x, y = map(float, pair)
    except ValueError:
        return ""
    if not (-180 <= x <= 180 and -90 <= y <= 90):
        return ""
    return f"{x:.6f},{y:.6f}"


def normalize(tool, params, raw):
    kind = "api"
    text = str(raw)
    detail = ""
    if isinstance(raw, dict) and raw.get("success") is False:
        detail = raw.get("error") or "查询失败"
    elif re.search(r"(?:^|\n)[^\n：:]{0,20}(?:失败|未配置|未找到地点|网络连接超时|无法解析)", text):
        detail = next((s for s in text.splitlines() if any(w in s for w in ("失败", "未配置", "未找到地点", "超时", "无法解析"))), text)
    if tool == "geocoding" and not detail:
        m = re.search(r"^坐标：([^\n]+)", text, re.M)
        raw = coordinate(m[1] if m else raw.get("location") if isinstance(raw, dict) else raw)
        if not raw:
            detail = "地理编码未返回有效坐标"
    if detail:
        return dict(success=False, source="unavailable", data=None, error=detail)
    if (tool in SIMULATIONS or (tool == "medical_resource_query" and params.get("resource_type","hospital") != "hospital")
            or (tool == "video_analysis" and "【模拟" in text)):
        kind = "simulated"
    elif tool == "power_facility_query":
        kind = "mixed"
    elif tool == "situation_review":
        kind = "report"
    elif tool == "knowledge_search":
        kind = "reference"
    elif tool == "web_search":
        kind = "web_lead"
    if kind == "simulated" and "【模拟" not in text[:10]:
        raw = "【模拟数据｜非现场实测】\n" + text
    if kind == "mixed":
        raw = "【混合来源｜设施位置来自地图，运行状态为模拟】\n" + text
    return dict(success=True, source=kind, data=raw, error=None)


def route_evidence(origin, poi, reply=None, *, source="高德驾车路径"):
    start, end = coordinate(origin), coordinate(poi.get("location"))
    base = dict(status="unknown", origin=start, destination=end, facility=poi.get("name",""),
                source=source, field_passability="unknown")
    if not start or not end or start == end:
        return {**base, "reason":"缺少不同且有效的起终点"}
    if not reply or not reply.get("success"):
        return {**base, "reason": (reply or {}).get("error") or "地图尚未返回路线"}
    data = reply.get("data") or {}
    try:
        distance, seconds = float(data["distance"]), float(data["duration"])
        steps = data["steps"]
        if (not all(math.isfinite(v) and v > 0 for v in (distance, seconds))
                or not isinstance(steps, list)
                or not any(isinstance(s, dict) and (s.get("instruction") or s.get("road") or s.get("polyline")) for s in steps)):
            raise ValueError
    except (TypeError, ValueError, KeyError):
        return {**base, "reason":"地图缺少有效距离、时间或导航步骤"}
    return {**base, "status":"map_candidate", "distance_m":distance, "duration_s":seconds}


def describe_route(purpose, record):
    if record.get("status") == "map_candidate":
        mode={"walking":"步行","driving":"驾车"}.get(record.get("mode"),"")
        return (f"【地图候选｜现场通行待核实】{purpose} · {record['facility']}"+(f"（{mode}）" if mode else "")+"："
                f"{record['origin']} → {record['destination']}，地图估算"
                f"{record['distance_m']:g} 米 / {record['duration_s']:g} 秒；须现场核查。")
    return f"【路线待核实】{purpose}：{record.get('reason', '尚无可用路线证据')}；通行、里程和用时未知。"


def matches_destination(purpose, poi):
    name = poi.get("name") or ""
    kind = poi.get("type") or ""
    if not isinstance(name, str) or not isinstance(kind, str) or not coordinate(poi.get("location")):
        return False
    if purpose == "伤员转运":
        return bool(name and re.search("医院|急救中心", kind) and
                    re.search("医院|院区|急救中心|医疗中心",name) and
                    not re.search("卫生服务站|卫生服务中心|诊所|门诊部|药房|药店|停车|宿舍|颐康|养老|家属|便利店|公交|地铁", name))
    return (purpose == "群众疏散" and not re.search("停车场|公交站|便利店|售票处", name+" "+kind)
            and bool(re.search("避难|避险|应急庇护", name+" "+kind)))


def nearby_facilities(category, pois, radius):
    """Keep map records with an identifiable site, compatible use and a returned POI distance."""
    found = {}
    for poi in pois:
        name, kind = poi.get("name"), poi.get("type")
        if not isinstance(name, str) or not name or not isinstance(kind, str) or not coordinate(poi.get("location")):
            continue
        try:
            distance = float(poi["distance"])
        except (KeyError, ValueError, TypeError):
            continue
        if not 0 <= distance <= radius:
            continue
        if category == "化工厂" and not ("化工厂" in kind or ("工厂" in kind and name.endswith(("化工厂","化肥厂","化纤厂")))):
            continue
        if category == "油气设施" and not re.search("加油站|加气站|油库|储配站|储气站", kind):
            continue
        if category=="仓储设施" and not re.search("仓储|仓库|储罐",kind):
            continue
        key = poi.get("id") or (name, poi["location"])
        if key not in found or distance < found[key]["distance"]:
            found[key] = {**poi, "distance":distance}
    return sorted(found.values(), key=lambda p:p["distance"])[:5]
