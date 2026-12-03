"""Publish earthquake quantities and geography from source records, separately from model advice."""
import re

from incidents.report_claims import conditional, plain, review_line
from incidents.situation import LABELS, derive, quantity, water_from_population
from tools.observations import describe_route


REPORT_INSTRUCTION = (
    "按原岗位的职责写完整方案：说明本轮判断、理由、可并行的准备、备选和改判条件。"
    "不用复述写作规则。地点、路线用途和终点须对应同一地图回执；引用数量须注明对象、来源或算法。"
    "区分上报、测算、模拟与现场确认。尚未核路只能说明启用待核；仍可联络接收方、核车或清点人员。"
)


# Quantitative claims and named geography have a separate renderer below. Even an
# identical number can be wrong when copied to another population or destination.
NUMBER = re.compile(r"[0-9０-９%％Ⅰ-Ⅻ]|[零〇一二两三四五六七八九十百千万半数几十余多]+(?:余|多|名|位|人|辆|台|套|箱|份|艘|米|公里|分钟|小时|成|度|级|栋|层|床)")
GEOGRAPHY = re.compile(r"路口|大街|大道|大桥|大厦|高速|广场|隧道|[A-Za-z甲乙丙][区栋楼座]|"
                       r"[\u4e00-\u9fff]{2,}(?:路|街|巷|医院|园区|厂区|停车场|加油站|化工厂|科技园|公司|社区|避难所|服务站|辖区|市|村)|"
                       r"工业园|产业园|科技园|(?:园|厂)区核心区|街道|家园|公园|化工[、）)]|"
                       r"(?:路线|通道|避难所|医院)[A-Z甲乙]|[东西南北]门|[\u4e00-\u9fff]{2,}(?:区中心站|通信中心站)|"
                       r"途经|途径|经由|前往|改道至|转运至|转运到|驶往|绕行|沿.{1,18}(?:走|通行|行驶|撤离)|→|坐标|经纬度")
ASSERTION = re.compile(r"绝对禁区|安全主干道|已(?:派|发现|到位|就绪|送达|签收|证实|启动|倒塌|泄漏)|"
                        r"多人被困|大量(?:被困|受伤|伤亡)|人员密集度高|(?:中断|倒塌|伤亡|泄漏)概率|"
                        r"(?:建筑|路段|道路|通信|设施|基站)(?:结构)?(?:已|完全)?(?:稳定|安全|畅通|正常|中断|阻断|倒塌)|"
                        r"(?:发生|出现|存在)(?:了)?(?:泄漏|火灾|大面积坍塌)|无人员伤亡|[红橙黄蓝]色预警|"
                        r"(?:必须|立即)(?:实施|启动)(?:单向通行|交通管制)|(?:根据|依据|基于)模拟数据|"
                        r"库存(?:充足|紧张|不足)|处于待命|已就位|可立即调(?:用|拨)|(?:参见|见)附件|信号中断区|结构稳固|绝对禁止.{0,8}伤员|"
                        r"(?:请走|应走|沿|改走|使用)(?:左侧|右侧|东侧|西侧|南侧|北侧)(?:通道|楼梯|出口)|少数民族语言[：:]\s*无|余震风险可控")
GENERIC = re.compile(r"接收医院|候选医院|联系医院|医院接收|园区负责人|园区管理方|园区内|疏散路线|转运路线|"
                     r"救援路线|候选路线|备用路线|路线|道路|通路|线路|网络|电路|短路")


def evidence_key(text):
    return re.sub(r"\s+","",plain(text)).strip("。；;，, ")


def advice_only(text, *, verified=(), routes=None, attributions=None):
    """Check concrete claims at clause boundaries; preserve role prose and its structure."""
    routes=routes or {}
    supported={evidence_key(v) for v in verified}
    attributions=attributions or {}
    places={r["facility"] for r in routes.values() if r.get("status")=="map_candidate" and r.get("facility")}
    candidates=any(r.get("status")=="map_candidate" for r in routes.values())

    def check(fragment):
        probe=plain(fragment)
        if evidence_key(fragment) in supported:
            return fragment
        attributed=attributions.get(evidence_key(fragment))
        if attributed:
            return attributed+"。"
        if not conditional(probe) and re.search(r"(?:所有|全部|各条)路线.{0,6}(?:不可通行|不通|禁用)|因(?:为)?(?:道路|路径|路线)不可通行",probe):
            return ("候选路线的灾后通行状态待现场核实。" if candidates else "请逐条核实路线通行状态。")
        # Conditional predicates may discuss outages or closures, but not invent
        # people, inventories or named routes, even under an “if” prefix.
        test=probe
        if conditional(probe):
            premise,consequence=re.split("[，,]",probe,maxsplit=1)
            premise=re.sub(r"(?:连续)?[0-9一二两三四五六七八九十]+次(?:回叫|呼叫|复呼)?(?:未应答|未接通|未签收)","未应答",premise)
            if not NUMBER.search(premise) and not GEOGRAPHY.search(GENERIC.sub(" ",premise)):
                test=consequence
        # A verified hospital can be contacted; this does not validate an assertion
        # about beds, passability or dispatch status.
        if re.search("联系|核对|核实|询问|索取|复核",test):
            for place in places:
                test=test.replace(place,"接收方")
        # An explicit proposed check-in interval is a procedure; it supplies no
        # evidence for arrival times, resource quantities or confirmed results.
        test=re.sub(r"(?:建议|请)?每[0-9一二两三四五六七八九十]+(?:分钟|小时)(?=(?:复呼|复核|回报|上报|核对|更新))","定期",test)
        geography=GEOGRAPHY.search(GENERIC.sub(" ",test))
        if NUMBER.search(test) or geography or ASSERTION.search(test):
            return None
        return fragment

    lines=[]
    held=0
    rejected_indent=None
    for original in text.splitlines():
        indent=len(original)-len(original.lstrip())
        if rejected_indent is not None and original.strip():
            if indent>rejected_indent and re.match(r"(?:用途|频率|编号|保障措施|数量)[：:]",plain(original)):
                held+=1
                continue
            if indent<=rejected_indent:
                rejected_indent=None
        checked=review_line(original,check)
        if checked!=original:
            held+=1
        if checked is None and re.match(r"^\s*[-*+]\s",original):
            rejected_indent=indent
        if checked is not None:
            lines.append(checked)
    return "\n".join(lines).strip(),held


def quantity_notes(situation):
    lines = []
    for fact in situation.get("facts", {}).values():
        if fact["kind"] in LABELS:
            lines.append(f"第{fact['version']}报 · {LABELS[fact['kind']]}：{fact['quote']}")
    for e in situation.get("estimates", []):
        evidence = "；".join(f"第{s['version']}报「{s['quote']}」" for s in e["sources"])
        lines.append(f"{e['title']}：{quantity(e['low'],e['high'])}{e['unit']}。算法及假设：{e['method']}。依据：{evidence}")
    return list(dict.fromkeys(lines))


def lookup_workday_reference(agent, info):
    """Accept one dated, site-specific gate/roll-call record from the local knowledge index."""
    site = info.get("report_site", {})
    if site.get("status") != "map_candidate":
        return None
    label, _, address = site.get("label","").partition(" · ")
    if not label:
        return None
    query = f"{label} {site.get('address') or address} 工作日同班次 去重门禁 在场清点 统计期 台账"
    start = len(agent._report_run["queries"])
    agent.call_tool("knowledge_search",query=query,k=5)
    records = {}
    poi_id = site.get("poi_id")
    street = site.get("address") or (address.split()[-1] if address else "")
    for search in agent._report_run["queries"][start:]:
        for hit in search.get("hits",[]):
            for line in hit.get("content","").splitlines():
                exact_site = ((poi_id and re.search(r"(?<![A-Za-z0-9])"+re.escape(poi_id)+r"(?![A-Za-z0-9])",line)) or
                              (label in line and street and re.search("路|街|号",street) and street in line))
                if not exact_site or not re.search(r"20\d{2}[年/-]\d{1,2}",line):
                    continue
                if re.search("示例|演练|全集团|样例|假设|作废|未核",line):
                    continue
                if not hit.get("source") or not hit.get("locator"):
                    continue
                fact=derive([line])["facts"].get("workday/本事件")
                if fact:
                    record=dict(low=fact["low"],high=fact["high"],quote=line,
                                source=hit["source"],locator=hit["locator"])
                    records[(hit["source"],hit["locator"],line)]=record
    if len(records)==1:
        return next(iter(records.values()))
    return None


def publish(role, state, result):
    info = state["disaster_info"]
    upstream = state.get("agent_results", {})
    site = info.get("report_site", {})
    lines = []
    path_data = result.data if role=="path_planning" else upstream.get("path_planning",{}).get("data",{})
    routes = path_data.get("routes", {})
    verified = []
    if site.get("status") == "map_candidate":
        lines.append(f"事发地点候选（{site.get('source') or '高德'}）：{site['label']}，{site['coordinates']}。震中和震源深度另据地震监测回报。")

    situation = info.get("situation", {})
    statements = situation.get("statements", [])
    reported = [s for s in statements if re.search(r"震级|级地震|地震.{0,8}级|被困|失联|伤亡|受伤|死亡|检伤|红色伤员",s["text"])]
    for s in reported:
        lines.append(f"第{s['version']}报原话（保留上报口径）：{s['text']}")
    if role in {"personnel_location","risk_assessment","resource_scheduling","medical_rescue","evacuation_guidance","supervisor"}:
        lines.extend(quantity_notes(situation))
        lines.extend(situation.get("cautions", []))
        codes={e["code"] for e in situation.get("estimates",[])}
        if not codes.intersection({"workday","workday_shift"}):
            reference=(result.data if role=="personnel_location" else upstream.get("personnel_location",{}).get("data",{})).get("workday_reference")
            if reference:
                lines.append(f"知识库历史工作日在场参考：{quantity(reference['low'],reference['high'])} 人；"
                             f"仅在时段、范围及门禁口径可比时采用。{reference['source']} {reference['locator']} 原句：{reference['quote']}")
                facts=situation.get("facts",{})
                keys=("shift_supply_pct/本事件","water_rate/本事件","supply_days/本事件")
                if role in {"resource_scheduling","supervisor"} and "water" not in codes and all(k in facts for k in keys):
                    coverage,rate,days=(facts[k] for k in keys)
                    if coverage["high"]<=100:
                        lo,hi=water_from_population(reference["low"],reference["high"],coverage,rate,days)
                        lines.append(f"工作日台账情景饮水筹备量：{quantity(lo,hi)} 升。取上述门禁基数 × "
                                     f"{quantity(coverage['low'],coverage['high'])}%（人数向上取整）× "
                                     f"{quantity(rate['low'],rate['high'])} 升/人/天 × {quantity(days['low'],days['high'])} 天。"
                                     "比例和定额来自上列报文；不作实际缺口，与区域密度法结果不相加。")
            elif not any(k.startswith("occupancy/") for k in codes):
                lines.append("工作日在场规模待核。请园区补同班次去重门禁区间，或排班人数、历史出勤率和另计访客；区域常住密度不能代替园区日班人数。")
        lines.append("在场、暴露、未清点、待转移、被困、伤亡和分级伤员分别统计。缺少对应回报或适用模型时，不按比例换算。")
    if role in {"medical_rescue","resource_scheduling","supervisor"}:
        lines.append("震情上报后可先联系车组、医院及物资负责人备勤。定量需求按同批服务人数、上报定额或核定运力核算；救治资源另需医护分级，缺少输入的项目暂不报数量。")

    if role in {"path_planning","medical_rescue","evacuation_guidance","resource_scheduling","supervisor"}:
        for purpose in dict.fromkeys([*routes,"伤员转运","群众疏散","救援进场"]):
            route = routes.get(purpose, {})
            if role=="medical_rescue" and purpose!="伤员转运":
                continue
            if role=="evacuation_guidance" and not purpose.startswith(("群众疏散","临时集结")):
                continue
            lines.append(describe_route(purpose, route))
            if route.get("status")=="map_candidate":
                verified.append(f"{purpose}至{route['facility']}，地图估算{route['distance_m']:g}米/{route['duration_s']:g}秒")

            if route.get("status")=="map_candidate":
                roads = [step.get("road") for step in route.get("steps",[]) if step.get("road")]
                if roads and role in ("path_planning","medical_rescue"):
                    ordered=[name for i,name in enumerate(roads) if not i or name!=roads[i-1]]
                    lines.append(f"{purpose} · 本回执具名路段顺序："+" → ".join(ordered))

        for note in path_data.get("route_conflicts",[]):
            if role=="supervisor" and info.get("search_scope") and note["kind"]=="nearby":
                continue
            if role=="path_planning" or (role=="supervisor" and note["text"] not in lines):
                lines.append(("、".join(note["routes"])+"：" if role=="path_planning" else "")+note["text"])
        if any(r.get("kind")=="assembly" for r in routes.values()):
            lines.append("临时集结路线终点为地图入口；开放、场内可用区域及容量须由现场确认，接收前不指定分流人数。")

    if role in {"disaster_perception","risk_assessment","path_planning","supervisor"}:
        perception = result.data if role=="disaster_perception" else upstream.get("disaster_perception",{}).get("data",{})
        weather=perception.get("weather_receipt")
        if isinstance(weather,str) and weather:
            region,marker,forecast=weather.partition("📅")
            current_day=region+marker+forecast.partition("📅")[0]
            lines.append("天气接口（以返回的地区和时段为准）："+current_day.strip())
        hazards = perception.get("hazard_areas",{})
        for pois in hazards.values():
            for poi in pois:
                if role=="supervisor" and info.get("search_scope") and not any(
                        poi["name"] in lead["quote"] for lead in info["search_scope"]["leads"]):
                    continue
                lines.append(f"高德周边目录 · {poi['name']}（{poi['type']}，坐标 {poi['location']}），距查询中心 {perception.get('coordinates') or '位置待核'} 的 POI 距离 {poi['distance']:g} 米；设施运行、受损和泄漏状态需另行核实。")
                for s in statements:
                    if poi["name"] in s["text"] and re.search("泄漏|火情|异常|受损",s["text"]):
                        lines.append(f"该设施现场情况 · 第{s['version']}报原话：{s['text']}")
        if not any(hazards.values()) and not (role=="supervisor" and info.get("search_scope")):
            lines.append("尚无可列出的带距离、坐标和匹配分类的周边危险设施回执；不能据此排除风险。")
    attributions={}
    for fact in situation.get("facts",{}).values():
        if fact["kind"] in LABELS:
            attributions[evidence_key(fact["quote"])]=f"第{fact['version']}报 · {LABELS[fact['kind']]}：{fact['quote']}"
    for estimate in situation.get("estimates",[]):
        name=estimate["title"]+"："+quantity(estimate["low"],estimate["high"])+estimate["unit"]
        attributions[evidence_key(name)]=name+"。算法及假设："+estimate["method"]
    body, held = advice_only(result.output, verified=[*lines,*verified], routes=routes, attributions=attributions)
    result.data["fact_check"] = {"withheld_lines":held, "evidence":lines}
    if not body.strip():
        body="本岗的自由文本没有可单独发布的定性意见；请根据以下回执核查。"
    evidence=list(dict.fromkeys(s for s in lines if s not in body))
    return "\n\n".join(item for item in (body, "【本轮可追溯资料】\n"+"\n".join(evidence) if evidence else "") if item)
