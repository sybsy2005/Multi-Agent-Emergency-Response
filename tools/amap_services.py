"""Additional read-only Amap Web Service endpoints. Coordinates are GCJ-02, lon,lat."""
from tools.amap_tool import amap_json
from tools.observations import coordinate
from utils.model_profiles import service_secret

ROOT = "https://restapi.amap.com"

def query(path, **params):
    key = service_secret("AMAP_API_KEY")
    if not key:
        raise ValueError("请先配置高德 Web 服务 Key")
    result = amap_json(ROOT + path, params={**params, "key": key}, timeout=10)
    if result.get("status") != "1":
        raise ValueError("高德查询失败：" + str(result.get("info", "未知错误"))[:80])
    return result

def places(path, **params):
    rows = query("/v5/place/" + path, show_fields="navi", **params).get("pois", [])
    return [dict(id=p.get("id"), name=p["name"], address=p.get("address") or "",
                 city=p.get("cityname") or "", district=p.get("adname") or "", adcode=p.get("adcode") or "",
                 location=coordinate(p["location"]), entrance=coordinate((p.get("navi") or {}).get("entr_location")))
            for p in rows if p.get("name") and coordinate(p.get("location"))]

def search_places(keyword, city):
    return places("text", keywords=keyword, region=city, city_limit="true", page_size=12)

def detail_place(poi_id):
    rows=places("detail", id=poi_id)
    return next((p for p in rows if p["id"]==poi_id), None)

def input_tips(keyword, city):
    rows=query("/v3/assistant/inputtips", keywords=keyword, city=city, citylimit="true").get("tips", [])
    return [dict(id=p["id"],name=p["name"],address=p.get("address") or "",district=p.get("district") or "")
            for p in rows if isinstance(p.get("id"),str) and p["id"] and p.get("name")][:12]

def routes(origin, destination, mode, city=""):
    if mode not in ("driving","walking","bicycling","transit"):
        raise ValueError("未知出行方式")
    if not coordinate(origin) or not coordinate(destination) or coordinate(origin)==coordinate(destination):
        raise ValueError("需要两个不同的有效起终点")
    params=dict(origin=origin,destination=destination,show_fields="cost,polyline")
    if mode=="transit":
        def citycode(loc):
            addr=query("/v3/geocode/regeo",location=loc,extensions="base").get("regeocode") or {}
            code=(addr.get("addressComponent") or {}).get("citycode")
            if not code:raise ValueError("无法确定公交路线的城市代码")
            return code
        data=query("/v5/direction/transit/integrated",city1=citycode(origin),city2=citycode(destination),**params)
        paths=[]
        for trip in (data.get("route") or {}).get("transits",[])[:3]:
            steps=[]
            for seg in trip.get("segments",[]):
                steps.extend((seg.get("walking") or {}).get("steps",[]))
                steps.extend((seg.get("bus") or {}).get("buslines",[])[:1])
            paths.append(dict(distance=trip.get("distance"),duration=(trip.get("cost") or {}).get("duration") or trip.get("duration"),steps=steps))
        return paths
    if mode=="driving":
        params.update(strategy=32,show_fields="cost,polyline,tmcs")
    paths=(query("/v5/direction/"+mode,**params).get("route") or {}).get("paths",[])
    return [dict(distance=p.get("distance"),duration=(p.get("cost") or {}).get("duration") or p.get("duration"),
                 steps=[dict(road=s.get("road_name",""),instruction=s.get("instruction",""),
                             polyline=s.get("polyline",""),tmcs=s.get("tmcs") or []) for s in p.get("steps",[])])
            for p in paths[:3]]
