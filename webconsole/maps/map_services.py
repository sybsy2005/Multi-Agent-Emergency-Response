"""Authenticated map tools used by the city workspace."""
import re
from functools import lru_cache
from urllib.parse import parse_qsl
import requests
from utils.config_handler import CONFIG_DIR, load_yaml
from utils.model_profiles import service_secret
from tools.observations import coordinate
from tools import amap_services as amap

@lru_cache(maxsize=1)
def districts():
    """One Amap administrative tree per process; never expose the Web Service key."""
    from eviltransform import gcj2wgs
    result=amap.query("/v3/config/district",keywords="100000",subdistrict=3,extensions="base")
    rows=[]
    def walk(node,province="",city=""):
        name=node["name"];level=node["level"]
        if level=="province":province=name
        if level=="city":city=name
        metro=province in ("北京市","天津市","上海市","重庆市","香港特别行政区","澳门特别行政区")
        if metro:city=province
        if level in ("province","city","district","street") and coordinate(node.get("center")):
            lon,lat=map(float,node["center"].split(","))
            lat,lon=gcj2wgs(lat,lon)
            if not (metro and level=="city" and name!=province):
                rows.append(dict(id="amap-"+node["adcode"]+(name if level=="street" else ""),name=name,
                                 province=province,city=city or name,level=level,lat=lat,lon=lon))
        for child in node.get("districts",[]):walk(child,province,city)
    for root in result["districts"]:walk(root)
    if not rows:raise ValueError("高德未返回行政区目录")
    return rows

def js_config():
    path=CONFIG_DIR/"amap.yml"
    return (load_yaml(path) or {}) if path.exists() else {}

def sdk_proxy(path, query, origin):
    cfg=js_config()
    if not cfg.get("js_key") or not cfg.get("security_js_code"):
        raise ValueError("请填写 config/amap.yml 的 JS Key 和安全密钥")
    if not re.fullmatch(r"/v[0-9]+/(?:[a-zA-Z0-9_-]+/)*[a-zA-Z0-9_-]+",path):
        raise ValueError("不支持的地图请求")
    params=[(k,v) for k,v in parse_qsl(query) if k not in {"key","jscode"}]
    params.extend([("key",cfg["js_key"]),("jscode",cfg["security_js_code"])])
    host="webapi.amap.com" if path.startswith("/v4/map/styles") else "restapi.amap.com"
    r=requests.get("https://"+host+path,params=params,headers={"Referer":origin+"/"},timeout=12,allow_redirects=False)
    content_type=r.headers.get("Content-Type","application/octet-stream")
    if "html" in content_type.lower() or r.is_redirect:raise ValueError("地图鉴权响应无效")
    return r.status_code,r.content,content_type

def point(raw):
    p=coordinate(raw)
    if not p:raise ValueError("请选择有效地图坐标")
    return p

def short(value,limit=100):
    if not isinstance(value,str) or not 0<len(value.strip())<=limit:raise ValueError("请填写有效的地点或关键词")
    return value.strip()

def selected_place(p):
    if not isinstance(p,dict):raise ValueError("选点格式错误")
    result=dict(coordinates=point(p.get("coordinates")),label=short(p.get("label"),160),
                status="map_candidate",source="值班员选点",reason="值班员确认的地图点，现场情况待核")
    if p.get("poi_id"):
        result["poi_id"]=short(p["poi_id"],40)
    return result

def validate_options(options):
    if not isinstance(options,dict):raise ValueError("地图选点格式错误")
    clean={}
    for kind in ("site","pickup","assembly"):
        if kind not in options:continue
        clean[kind]=selected_place(options[kind])
    if "exits" in options:
        if not isinstance(options["exits"],list) or len(options["exits"])>12:
            raise ValueError("每轮最多选择十二个疏散出口")
        clean["exits"]=[]
        seen=set()
        for item in options["exits"]:
            exit_point=selected_place(item)
            if exit_point["coordinates"] not in seen:
                clean["exits"].append(exit_point)
                seen.add(exit_point["coordinates"])
    if "evacuation_mode" in options:
        if options["evacuation_mode"] not in ("auto","driving","walking"):raise ValueError("疏散方式无效")
        clean["evacuation_mode"]=options["evacuation_mode"]
    if "area" in options:
        area=options["area"]
        if not isinstance(area,dict):raise ValueError("圈选范围格式错误")
        clean["area"]=dict(points=polygon_points(area.get("points")),keyword=short(area.get("keyword")))
    return clean

def polygon_points(points):
    if not isinstance(points,list) or not 3<=len(points)<=20:raise ValueError("圈选范围需要 3 至 20 个顶点")
    points=[point(p) for p in points]
    from shapely.geometry import Polygon
    shape=Polygon([tuple(map(float,p.split(","))) for p in points])
    if not shape.is_valid or not shape.area:raise ValueError("请按边界顺序选择顶点，范围不能交叉或重合")
    return points

def operation(data):
    action=data.get("action")
    if action in ("text","tips"):
        args=(short(data.get("keyword")),short(data.get("city"),60))
        return (amap.search_places if action=="text" else amap.input_tips)(*args)
    if action=="detail":
        result=amap.detail_place(short(data.get("id"),40))
        if not result:raise ValueError("该地点没有可核实的坐标")
        return result
    if action=="reverse":
        loc=point(data.get("location"))
        data=amap.query("/v3/geocode/regeo",location=loc,extensions="base").get("regeocode") or {}
        return dict(label=data.get("formatted_address") or loc,coordinates=loc)
    if action=="polygon":
        pts=polygon_points(data.get("points"))
        return amap.places("polygon",polygon="|".join(pts+[pts[0]]),keywords=short(data.get("keyword")),page_size=25)
    if action=="route":
        return amap.routes(point(data.get("origin")),point(data.get("destination")),data.get("mode"),short(data.get("city"),60))
    if action=="ip":
        result=amap.query("/v3/ip")
        return {k:result.get(k) or "" for k in ("city","adcode","rectangle")}
    raise ValueError("未知地图操作")

def static_map(loc,zoom,routes=None):
    params=dict(location=point(loc),size="850*500",zoom=max(3,min(17,int(zoom))),
                markers="mid,0x136d88,A:"+point(loc),key=service_secret("AMAP_API_KEY"))
    paths=[];markers=[]
    for name,route in (routes or {}).items():
        if route.get("status")!="map_candidate":continue
        coords=[coordinate(c) for s in route.get("steps",[]) for c in str(s.get("polyline","")).split(";") if coordinate(c)]
        if len(coords)<2:continue
        stride=max(1,(len(coords)+49)//50)
        line=coords[::stride]
        if line[-1]!=coords[-1]:line.append(coords[-1])
        color,letter={"hospital":("0xCE4A38","H"),"ingress":("0x385EB0","R"),"assembly":("0x7744A0","P")}.get(
            route.get("kind") or ("hospital" if name=="伤员转运" else "ingress" if name=="救援进场" else "shelter"),("0x007F80","S"))
        paths.append("5,"+color+",1,,:"+ ";".join(line))
        markers.append("mid,"+color+","+letter+":"+route["destination"])
    if paths:
        params.pop("location");params.pop("zoom")
        params.update(paths="|".join(paths),markers="|".join(markers))
    r=requests.get(amap.ROOT+"/v3/staticmap",params=params,timeout=12)
    if not r.ok or not r.headers.get("Content-Type","").startswith("image/"):
        raise ValueError("高德未返回静态地图，请检查该服务配额")
    return r.content,r.headers["Content-Type"]
