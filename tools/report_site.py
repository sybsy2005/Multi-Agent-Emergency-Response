"""Resolve the reported site without promoting an administrative reference point."""
import re

from tools.amap_tool import AmapTool
from tools.observations import coordinate


_AFTER_PLACE = r"(?=发生|出现|发现|附近|内|有|突发|疑似|起火|着火|冒烟|地震|积水|被淹|爆炸|坍塌|人员|[，,。；;：:\s]|$)"
VENUE = re.compile(r"[\u4e00-\u9fffA-Za-z0-9·-]{2,64}?(?:科技园区?|工业园区?|产业园区?|园区|公园|校区|小区|工厂|大厦|医院|学校|大学|学院|广场|地铁站|火车站|体育馆|博物馆)" + _AFTER_PLACE)
NUMBERED_ADDRESS = re.compile(r"[\u4e00-\u9fffA-Za-z0-9·-]{1,50}?(?:路|街|巷|大道|大街)\s*\d+(?:-\d+)?号" + _AFTER_PLACE)


def named_venue(text):
    for part in reversed(re.split(r"位于|发生在|上报|接报|反映|报告|地点为|在|[，,。；;：:\n]",text)):
        matches=list(VENUE.finditer(part))
        if matches:return re.sub(r"^(?:(?:今天|今日|昨天|假设|假如|假想|目前|刚刚|据报|模拟|演练))+","",matches[-1].group())
    return ""


def resolve_site(text, info, city=""):
    venue = named_venue(text)
    numbers=list(NUMBERED_ADDRESS.finditer(text))
    address = venue or (numbers[-1].group().strip() if numbers else "") or info.get("epicenter_address") or info.get("location", "")
    pending = dict(status="pending", label=address, coordinates="", reason="事发点待核，请补充详细地址或实际接应坐标")
    if not venue and not re.search(r"\d+号|大楼|大厦|[园校小]区|大学|学院|医院|学校|科技园|工业园|工厂", address):
        return pending
    pending["reason"] = f"{address}定位待核，请复核名称、区县及实际接应点"
    city_hint = next((part for part in city.split() if part.endswith("市")),None) or info.get("admin_city") or (city.split()[-1] if city else None)
    district = re.search(r"([^\s，。；：市省]{2,12}[区县旗])$",text.rsplit(venue,1)[0].rstrip()) if venue else None
    keyword = re.sub(r"^.+?[区县旗](?=.{2,})","",venue)
    if city_hint and keyword==venue:
        keyword=keyword.removeprefix(city_hint)
        short=keyword.removeprefix(city_hint.removesuffix("市"))
        if short not in ("大学","学院","公园","医院","学校","广场","体育馆","博物馆","火车站"):
            keyword=short
    try:
        result = AmapTool().geocode_candidates(address, city_hint)
    except (ValueError, OSError):
        result = {}
    if result.get("status") != "1":
        result = {}
    # Preserve district and facility names, including homophones. Only tolerate
    # omission of province/city suffixes in the original report.
    def normalize(s):
        return re.sub(r"[\s省市]", "", s)
    candidates = {}
    for row in result.get("geocodes", []):
        label = row.get("formatted_address") or ""
        point = coordinate(row.get("location"))
        if not point or row.get("level") not in {"兴趣点","门牌号"}:
            continue
        if normalize(address) not in normalize(label) or (city and normalize(city) not in normalize(label)):
            continue
        if venue and not normalize(label).endswith(normalize(keyword)):
            continue
        # A separately written district is still a constraint on this facility.
        # Never silently correct a reported district to a similarly named district.
        if venue:
            returned_district = row.get("district")
            if district and (not isinstance(returned_district,str) or not returned_district
                             or not district[1].endswith(returned_district)):
                continue
        candidates[(label, point)] = dict(status="map_candidate", label=label, coordinates=point,
                                          reason="地图匹配到详细地点，实际接应点及现场通行仍待核")
    if len(candidates)==1:
        return next(iter(candidates.values()))
    if candidates:
        pending["candidates"]=[dict(name=label,location=point,address=point) for label,point in candidates]
    if not venue or not city_hint:
        return pending
    from tools.amap_services import search_places, detail_place
    # Check the complete reported name against the returned jurisdiction + POI.
    try:
        found=search_places(keyword,city_hint)
        def matches(p):
            # Amap may prefix the POI itself with its city (上海世纪公园).
            # Keep exact name and jurisdiction matching; exclude gates and stations.
            names={p["name"],p["name"].removeprefix(p["city"].removesuffix("市"))}
            jurisdiction=p["city"]+p["district"]
            return (p["city"]==city_hint and keyword in names
                    and any(normalize(address) in normalize(prefix+name)
                            for prefix in (jurisdiction,city.replace(" ","")+p["district"],city.replace(" ",""))
                            for name in names)
                    and (not district or district[1].endswith(p["district"]) and p["district"]))
        exact=[p for p in found if matches(p)]
        if len(exact)==1:
            p=detail_place(exact[0]["id"])
            if p and matches(p):
                return dict(status="map_candidate",label=p["city"]+p["district"]+p["name"],
                            coordinates=p["location"],poi_id=p["id"],entrance=p["entrance"],address=p["address"],
                            reason="高德地点名称及行政区匹配，接应点待现场核实")
        if found:
            pending["candidates"]=found
    except (ValueError,OSError):
        pass
    return pending
