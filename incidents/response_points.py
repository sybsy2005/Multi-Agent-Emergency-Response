"""Map priorities and reported locations for incoming responders."""
import re

from tools.observations import coordinate


STATIONS = {"fire_station":"消防救援站", "ems_station":"急救站"}


def team_marker(point):
    coords=coordinate((point or {}).get("coordinates"))
    if coords:
        return dict(kind="team_staging",name=point.get("label") or "救援队集结点",coordinates=coords,
                    source=point.get("source") or "现场报文",address=point.get("address") or "")


TEAM = r"(?:增援集结点|(?:(?:水域|专业|消防|应急)?救援队|搜救队|消防队|急救车组)(?:集结点|出发点))"
ENDPOINT = re.compile(r"(?P<team>"+TEAM+r")|(?P<pickup>实际接应点|接应点|救援起点)")
PAIR = re.compile(r"(?:[（(]\s*)?(\d{1,3}(?:\.\d+)?)\s*[,，]\s*(\d{1,2}(?:\.\d+)?)(?![\d.])")


def reported_points(text):
    """Latest explicit endpoint change per field. None withdraws a stale location."""
    updates={}
    for sentence in re.findall(r"[^。；;\n！？?]+[？?]?",text):
        if sentence.endswith(("？","?")) or re.search("如果|假设|是否|若|建议|计划|拟|可能|备选|待定方案",sentence):
            continue
        sentence=re.sub(r"((?:水域|专业|消防|应急)?救援队|搜救队|消防队)(?:已|正在)?在([^，,。；]{2,35})集结",r"\1集结点设在\2",sentence)
        matches=list(ENDPOINT.finditer(sentence))
        for i,m in enumerate(matches):
            key="assembly" if m.lastgroup=="team" else "pickup"
            tail=sentence[m.end():matches[i+1].start() if i+1<len(matches) else None]
            if (re.search(r"(?:取消|撤销|撤回)\s*$",sentence[:m.start()])
                or re.search(r"(?:^|[，,])\s*(?:已)?(?:取消|撤销|撤回|作废|待核|不明|尚待确认|尚未确认|未确认)",tail)):
                updates[key]=None
                continue
            point=re.match(r"(?:现已|已|现|坐标|调整为|更正为|改为|改至|移至|设在|设于|位于|在|为|[：:\s])*",tail)
            rest=tail[point.end():]
            # A named point can include its coordinates after the place name.
            pair=re.match(r"(?:([^\d,，；。:：（(][^,，；。:：（(]{0,34}?)(?:[，,]\s*(?:坐标[为：:\s]*)?|坐标[为：:\s]*|(?=[（(])))?"+PAIR.pattern,rest)
            if pair and not re.search("可能|假设|待核|拟|未确认|封闭",pair[1] or ""):
                coord=coordinate(",".join(pair.groups()[1:]))
                if coord:
                    name=(pair[1] or "").strip() or (m[0] if key=="assembly" else "接应点")
                    updates[key]=dict(label=name,coordinates=coord,source="现场报文")
            elif re.match(r"(?:已)?(?:调整为|更正为|改为|改至|移至|迁至|变更|撤离|设在|位于|在|为|[：:])",tail):
                updates[key]=None
    return updates


def map_priorities(info):
    hazard=info.get("type","")
    flags={"trapped":False,"damage":False,"medical":False}
    patterns={"trapped":"被困|失联|水域救援|全部脱困|全部获救","damage":"倒塌|坍塌|受损","medical":"伤员|伤者|受伤|烧伤|受重伤|需急救|医疗转运"}
    rows=info.get("situation",{}).get("statements") or [{"text":info.get("description","")}]
    for row in rows:
        if row.get("question"):continue
        for clause in re.split("[，,。；;]|但(?:仍|是)?",row["text"]):
            if re.search("是否|如果|若|假设|可能|待核|不详|未知",clause):continue
            for key,pattern in patterns.items():
                if re.search(pattern,clause):
                    flags[key]=not bool(re.search("暂无|无人员|无人|未发现|未见|无伤员|没有|未受伤|未倒塌|无被困|全部脱困|全部获救|均已转运|全部转运|未受损",clause))
    fire=hazard in ("火灾","火灾爆炸","爆炸")
    quake=hazard in ("地震","坍塌")
    water=hazard in ("洪水","洪涝","暴雨","内涝","台风")
    focus=[]
    if fire or quake and (flags["damage"] or flags["trapped"]):
        focus.append("fire_station")
    if flags["medical"] or fire and flags["trapped"]:
        focus.extend(("ems_station","hospital"))
    if fire or quake or water and flags["trapped"] or info.get("team_origin_coordinates"):
        focus.append("team_staging")
    if quake or water:
        focus.extend(("shelter","assembly"))
    return focus


def matches_station(kind, p):
    name=p.get("name")
    category=p.get("type")
    if not isinstance(name,str) or not isinstance(category,str) or not coordinate(p.get("location")):
        return False
    if re.search("培训|器材|体验|停车|宿舍|用品|商店|公交|地铁|消防设备|微型消防站|急诊科",name):
        return False
    if kind=="fire_station":
        return bool(re.search("消防(?:救援)?(?:站|大队|中队|特勤站)|消防救援.{1,12}站",name)
                    and re.search("消防|政府机构|政府机关",category))
    return bool(re.search("急救(?:中心|分中心|分站|站)|急救医疗指挥中心|120急救",name,re.I)
                and re.search("急救|医疗|医院|卫生",category))
