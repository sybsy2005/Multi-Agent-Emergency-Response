"""Resolve the place named in a report, independently of model-generated advice."""
from functools import lru_cache
import json
import math
from pathlib import Path
import re

import requests

from tools.amap_tool import AmapTool
from tools.report_site import named_venue, resolve_site


@lru_cache(maxsize=1)
def directory():
    rows = json.loads((Path(__file__).with_name("static") / "map-cities.json").read_text("utf-8"))
    seats = {r["city"]: r for r in rows if r["city"] in
             (r["name"], r["name"]+"市", r["name"]+"特别行政区")}
    return rows, seats


ROAD = re.compile(r"[\u4e00-\u9fffA-Za-z0-9]{1,20}?(?:大道|大街|公路|胡同|路|街|巷)(?:东段|西段|南段|北段|中段|东|西|南|北|中)?(?:\d+号)?")
PREFIX = re.compile(r"位于|发生在|反映|报告|上报|接报|反馈|发现|称|在")
NOT_STREET = r"(?![东西南北中]?(?:大道|大街|公路|路|街|巷))"


def road_names(text):
    names = []
    for fragment in re.split(r"[^\u4e00-\u9fffA-Za-z0-9]+", text):
        for part in PREFIX.split(fragment):
            for match in ROAD.finditer(part):
                name = match.group().lstrip("的")
                if (len(name) >= 2 and not re.search("某|这条|那条|多条|一条|未知|不详|沿线|目前|附近|积水|被困|需要|现场", name)
                        and name not in {"道路", "公路", "街道", "大街", "大道", "路段"}):
                    names.append(name)
    return list(dict.fromkeys(names))


def street_point(city, district, street):
    from eviltransform import gcj2wgs_exact
    provider = AmapTool()
    if not provider.api_key:
        return None
    result = provider.geocode_candidates(city + district + street, city)
    if result.get("status") != "1":
        return None
    candidates = []
    for item in result.get("geocodes", []):
        address = item.get("formatted_address") or ""
        if (city not in (item.get("city"), item.get("province")) or
                (district and item.get("district") != district) or street not in address or
                item.get("level") not in {"道路", "道路交叉路口", "门牌号", "兴趣点"}):
            continue
        lon, lat = map(float, item["location"].split(","))
        if not (0 < lat < 55 and 72 < lon < 138):
            continue
        candidates.append((address,lat,lon))
    if not candidates:
        return None
    label, lat, lon = candidates[0]
    # Several segments may represent the same road. Reject distinct or distant matches.
    if any(a != label or math.hypot(y-lat,(x-lon)*math.cos(math.radians(lat))) > .045
           for a,y,x in candidates[1:]):
        return None
    lat, lon = gcj2wgs_exact(lat,lon)
    return dict(label=label, precision="道路附近",lat=lat,lon=lon,street=street,city=city)


def venue_point(site, workspace):
    if site.get("status") != "map_candidate":
        return None
    from eviltransform import gcj2wgs_exact
    lon,lat=map(float,site["coordinates"].split(","))
    lat,lon=gcj2wgs_exact(lat,lon)
    precision="人工确认点" if site.get("source")=="值班员选点" else "设施地图候选"
    return dict(label=site["label"],precision=precision,lat=lat,lon=lon,city=workspace)


def locate_report(message, workspace):
    if named_venue(message):
        return venue_point(resolve_site(message, {}, workspace),workspace)
    rows,seats = directory()
    # A city used as a road name (e.g. 北京路 in Guangzhou) is not a city mention.
    named = [c for c,s in seats.items() if re.search(
        re.escape(s["name"])+NOT_STREET, message)
        and not (s["name"]+"区" in message and c not in message)]
    if len(named)>1:
        return None
    city = named[0] if named else next((c for c in seats if c in workspace.split()), "")
    local = [r for r in rows if r["city"] == city and r != seats.get(city)]
    def district_name(row):
        name = re.escape(row["name"])
        suffix = "" if row["name"].endswith(("区","县","旗","市")) else "[区县旗市]"
        return re.search(name+suffix,message)
    districts = [(r,m[0]) for r in local if (m:=district_name(r))]
    if not districts and not named:
        districts = [(r,m[0]) for r in rows if r != seats.get(r["city"]) and (m:=district_name(r))]
    district = ""
    point = None
    if len(districts)==1:
        place,district = districts[0]
        city = place["city"]
        point = dict(label=city+district,precision="区县参考点",lat=place["lat"],lon=place["lon"])
    elif len(districts)>1:
        return None
    elif named:
        place=seats[city]
        point=dict(label=city,precision="城市参考点",lat=place["lat"],lon=place["lon"])
    if city:
        text=message
        if district:
            text=text.replace(district," ")
        if named:
            short=seats[city]["name"]
            text=text.replace(city," ")
            text=re.sub(re.escape(short)+NOT_STREET," ",text)
        roads=road_names(text)
        if len(roads)==1:
            try:
                return street_point(city,district,roads[0]) or point
            except (requests.RequestException, ValueError, KeyError, TypeError):
                pass
    return point
