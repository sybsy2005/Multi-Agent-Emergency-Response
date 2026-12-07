"""Versioned, source-attributed quantities for decision support; reports are not dispatches."""
import re

# Keep approximate ranges. Only counts with an explicit operational meaning enter arithmetic.
NUMBER = r"(?P<low>\d{1,7})(?:\s*(?:至|到|[-~～—])\s*(?P<high>\d{1,7}))?"
VALUE = r"(?:人数|名额|容量|人员)?(?:经去重|经核实|经清点|目前|现有|现为|共计|大约|约为|约|仍有|共|为|有|是|剩|[:：\s])*"
METRICS = {
    "demand": r"(?:待转移|需转移|需要转移|待疏散)",
    "capacity": r"(?:尚可接收|可再接收|还能接收|还可接收|剩余名额|剩余容量)",
    "roster": r"(?:当班|应到|当日在岗)",
    "accounted": r"(?:已确认去向|已清点|已点名)",
    "other": r"(?:从其他出口(?:已)?撤出|另行撤出|其他出口已撤出)",
    "teams": r"(?:共有|共计|按|共)\s*",
    "per_team": r"(?:每(?:个)?班组|每组)",
    "injured":r"(?:需转运伤员|待转运伤员)",
    "available_vehicles":r"(?:可用转运车(?:辆)?|已确认可用车辆)",
    "seats":r"(?:每辆(?:车)?(?:核定)?可载|每车可载)",
    "supply_people":r"(?:需供水人数|需饮水保障人数)",
    "water_rate":r"(?:每人每日饮水定额|每人每天供水定额)",
    "supply_days":r"(?:供水保障天数|供水保障时长)",
    "ambulance_load":r"(?:每辆救护车单趟核定可转运|每辆救护车单趟可转运)",
    "shift_roster":r"园区工作日同班次排班",
    "attendance_pct":r"园区工作日同班次历史出勤率",
    "extra_visitors":r"园区工作日同班次另计去重访客",
    "shift_supply_pct":r"按工作日在场估算的供水保障比例",
    "area_supply_pct":r"按评估区昼间暴露估算的供水保障比例",
}
LABELS = {"demand":"待转移","capacity":"可用接收名额","roster":"当班人数","accounted":"已清点",
          "other":"另外去重撤出","teams":"班组数","per_team":"每组人数","access":"通道回报"}
LABELS.update(injured="待转运伤员",available_vehicles="可用转运车辆",seats="每车可载",area_km2="评估区面积",density="评估区人口密度")
LABELS.update(workday="同类工作日在场基数", supply_people="需供水人数",water_rate="报文饮水定额",supply_days="供水保障时长",ambulance_load="同类伤员单车转运能力")
LABELS.update(shift_roster="工作日同班次排班",attendance_pct="同班次历史出勤率",extra_visitors="同班次另计去重访客")
LABELS["shift_supply_pct"]="上报的工作日在场供水规划比例"
LABELS.update(day_density="评估区工作日昼间人口密度",area_supply_pct="上报的昼间暴露供水规划比例")
UNITS = {"teams":r"(?:个)?班组","available_vehicles":r"辆","water_rate":"升","supply_days":"天","attendance_pct":"[%％]"}
PATTERNS = {k:re.compile(v+VALUE+NUMBER+r"\s*"+UNITS.get(k,r"[人名位]")) for k,v in METRICS.items()}
for percent_metric in ("attendance_pct","shift_supply_pct","area_supply_pct"):
    PATTERNS[percent_metric]=re.compile(METRICS[percent_metric]+VALUE+
        r"(?P<low>\d{1,3})(?:\s*[%％]?\s*(?:至|到|[-~～—])\s*(?P<high>\d{1,3}))?\s*[%％]")
SITE = re.compile(r"((?:安置点|避难点|接收点)[A-Z甲乙丙一二三]|[A-Z甲乙丙]点|[\w·-]{1,18}?(?:安置点|避难点|接收点))")
COHORT = re.compile(r"(?:全园区?|全厂|全楼|(?:[东西南北中甲乙丙A-Z一二三四五六七八九\d]+(?:侧|区|号)?)?(?:车间|生产楼|办公楼|厂房)|[A-Z甲乙丙一二三四\d]+班组)")
GATE = re.compile(r"(?P<subject>(?:原|当前|本轮|原定)?(?:接应入口|接应点)|[东西南北]门|[\w·-]{1,24}?(?:辅路|隧道|大桥|公路|大道|路段|路|街|桥))"
                  r"(?:入口|路段|路面)?(?:目前|现已|已经|已|仍|临时|暂时|暂|双向|现|重新|确认|实施|出现|发生|\s){0,6}"
                  r"(?P<status>解除封闭|解除限行|恢复通行|恢复开放|禁止通行|无法通行|不可通行|不能通行|通行受限|限制通行|封闭|封锁|封路|限行|受限|损坏|受损|开裂|裂缝|塌陷|中断|可通行|通行(?!情况|能力|条件|状态)|开放)")
HYPOTHETICAL = re.compile(r"如果|假如|假设|若|是否|可能|尚待|拟接收|能否|待确认|未核实|过去曾|昨日曾|曾经|补传旧|已过期")
NEGATED = re.compile(r"未(?:曾|能)?|没有|并非|不再|并未")


def quantity(low, high):
    return str(low) if low==high else f"{low}～{high}"


def water_from_population(low, high, coverage, rate, days):
    """Round the number served up before applying the reported per-person allowance."""
    import math
    people_low=math.ceil(low*coverage["low"]/100)
    people_high=math.ceil(high*coverage["high"]/100)
    return people_low*rate["low"]*days["low"], people_high*rate["high"]*days["high"]


def site_name(name):
    alias=re.fullmatch(r"(?:安置点([A-Z甲乙丙])|([A-Z甲乙丙])点)",name)
    return (alias[1] or alias[2])+"安置点" if alias else name


def subject_for(text, metric):
    # Do not combine separate buildings into a single site-wide total.
    prefix=re.split(r"报告[:：]?|回报[:：]?|反馈[:：]?|演练[:：]?|[，,：:]",text)[-1]
    if metric=="capacity":
        match=SITE.search(prefix)
        return site_name(match[1]) if match else ""
    match=COHORT.search(prefix)
    if match and match[0] not in ("全园","全园区","全厂"):
        return match[0]
    if not match and metric in {"accounted","other","per_team","seats"}:
        # A continuation of the same sentence can refer to its sole named cohort.
        groups=set(COHORT.findall(re.split(r"[:：]",text)[-1]))-{"全园","全园区","全厂","班组"}
        if len(groups)==1:return groups.pop()
    return "本事件"


def derive(reports, origins=None, road_names=()):
    facts={}; statements=[]; changes=[]; cautions=[]
    for version,report in enumerate(reports,1):
        changes=[]
        def record(kind,subject,quote,**values):
            key=kind+"/"+subject
            old=facts.get(key)
            observed=re.search(r"(?:截至|观测于|观测时间|回报时点)[：:\s]*(\d{1,2})[:：时](\d{2})",quote)
            clock=(int(observed[1])*60+int(observed[2]) if observed and
                   int(observed[1])<24 and int(observed[2])<60 else None)
            if old and clock is not None and old.get("observed_minute") is not None and clock<old["observed_minute"]:
                cautions.append(subject+"的带时点回报可能早于此前记录，保留原值，须核对日期和时序。")
                return
            item=dict(kind=kind,subject=subject,quote=quote,version=version,observed_minute=clock,**values)
            if not old or any(old.get(k)!=v for k,v in values.items()):
                changes.append(dict(key=key,before=old,after=item))
            facts[key]=item
        for index,part in enumerate(re.finditer(r"([^。！？?；;\n]*)([。！？?；;\n]|$)",report),1):
            sentence=part[1].strip()
            if not sentence:continue
            statements.append(dict(id=f"R{version}.{index}",version=version,text=sentence))
            if part[2] in ("？","?"):
                statements[-1]["question"]=True
                continue
            pending_capacity=re.search(r"("+SITE.pattern+r")[^，。；]{0,10}(?:剩余名额|剩余容量)(?:改为|现为|目前|尚)?(?:未知|待核|无法确认)",sentence)
            if pending_capacity and not re.search(r"若|如果|是否",sentence):
                record("capacity",site_name(pending_capacity[1]),sentence,status="待核")
            if not re.search("若|如果|假设|是否",sentence):
                for metric in (
                        "shift_roster","attendance_pct","extra_visitors","supply_people","supply_days",
                        "water_rate","ambulance_load","injured","demand","seats","shift_supply_pct","area_supply_pct"):
                    withdrawal=re.search(METRICS[metric]+r"(?:数据|人数|定额|记录)?(?:已|仍|现|尚)?(?:作废|待核|未知|撤回)",sentence)
                    if withdrawal:
                        facts.pop(metric+"/"+subject_for(sentence[:withdrawal.start()],metric),None)
                if re.search(r"工作日.{0,8}(?:门禁|在场清点).{0,6}(?:作废|待核|未知|撤回)",sentence):
                    facts.pop("workday/本事件",None)
                for metric,label in (("day_density","评估区工作日昼间人口密度"),("area_km2","评估区面积"),("density","评估区人口密度")):
                    if re.search(label+r"(?:数据)?(?:已|现|尚)?(?:作废|待核|未知|撤回)",sentence):
                        facts.pop(metric+"/评估区",None)
            if HYPOTHETICAL.search(sentence) or re.search("听说|网传|未经核实|未证实|据传|作废|撤回",sentence):continue
            # A comparable on-site headcount, not a group's total workforce or resident census.
            baseline=re.search(r"(?:本园区|园区|本厂)(?:同期|同班次|同类)?工作日(?:白天|日班|同班次)?(?:去重门禁|门禁去重|去重在场|在场清点)(?:记录|统计|人数)?"+VALUE+NUMBER+r"\s*人",sentence)
            if baseline:
                low,high=int(baseline["low"]),int(baseline["high"] or baseline["low"])
                if low<=high:
                    record("workday","本事件",sentence,low=low,high=high,approximate=True)
            for pattern,metric in ((r"评估区面积(?:为|约为|约)?\s*(\d+(?:\.\d+)?)\s*平方(?:公里|千米)","area_km2"),
                (r"评估区工作日昼间人口密度(?:为|约为|约)?\s*(\d+(?:\.\d+)?)\s*人[/／]平方(?:公里|千米)","day_density"),
                (r"评估区人口密度(?:为|约为|约)?\s*(\d+(?:\.\d+)?)\s*人[/／]平方(?:公里|千米)","density")):
                measurement=re.search(pattern,sentence)
                if measurement:
                    val=float(measurement[1])
                    record(metric,"评估区",sentence,low=val,high=val,approximate=True)
            for kind,pattern in PATTERNS.items():
                for match in pattern.finditer(sentence):
                    if NEGATED.search(sentence[max(0,match.start()-3):match.start()]):continue
                    if kind=="other" and not re.search("不重复|已去重|互不重叠",sentence):continue
                    subject=subject_for(sentence[:match.start()],kind)
                    if not subject and kind=="capacity":
                        sites=SITE.findall(sentence[:match.start()])
                        subject=site_name(sites[-1]) if len(set(sites))==1 else ""
                    if not subject:continue
                    low=int(match["low"]);high=int(match["high"] or low)
                    if high>=low:
                        record(kind,subject,sentence,low=low,high=high,
                               approximate=low!=high or bool(re.search("约|估计|预计|估算",match[0]+sentence[:match.start()][-3:])))
            other=re.search(r"(\d{1,6})人(?:已)?(?:由|从|经)其他出口(?:已)?撤出",sentence)
            if other and re.search(r"不重复|互不重叠|另计且已去重",sentence):
                record("other",subject_for(sentence[:other.start()],"other"),sentence,
                       low=int(other[1]),high=int(other[1]),approximate=False)
            reverse=re.search(NUMBER+r"\s*人(?:需要|需|待)(?:转移|疏散)",sentence)
            if reverse and not NEGATED.search(sentence[max(0,reverse.start()-3):reverse.start()]):
                lo=int(reverse["low"]);hi=int(reverse["high"] or lo)
                if hi>=lo:
                    record("demand",subject_for(sentence[:reverse.start()],"demand"),sentence,low=lo,high=hi,
                           approximate=lo!=hi or "约" in sentence[:reverse.start()][-3:])
            for match in GATE.finditer(sentence):
                if NEGATED.search(sentence[max(0,match.start()-3):match.end()]):continue
                status=("可通行" if match["status"] in ("通行","开放","可通行","恢复通行","恢复开放","解除封闭","解除限行")
                        else "封闭" if match["status"] in ("封闭","封路","封锁","禁止通行","无法通行","不可通行","不能通行","中断")
                        else "限制通行" if match["status"] in ("限行","受限","限制通行","通行受限") else "受损待核")
                subject=re.split(r"回报|报告|上报|反馈|确认|发现|续报",match["subject"])[-1]
                subject=max((road for road in road_names if road and subject.endswith(road)),key=len,default=subject)
                origin=(origins[version-1] if origins else "") or ""
                if "接应" in subject:subject="接应入口"
                record("access",subject,sentence,status=status,origin=origin)
            # A subsequent closure or withdrawal supersedes a previously reported capacity.
            for match in re.finditer(r"([\w·-]{1,16}(?:安置点|避难点|接收点)[A-Z甲乙丙]?)(?:现已|已|目前|临时)?(?:关闭|停用|停止接收)",sentence):
                record("capacity",site_name(match[1]),sentence,low=0,high=0,approximate=False)
    estimates=[]
    def add(code,title,lo,hi,method,keys,unit="人"):
        estimates.append(dict(code=code,title=title,low=lo,high=hi,unit=unit,method=method,
                              approximate=any(facts[k].get("approximate") for k in keys),
                              sources=[dict(key=k,version=facts[k]["version"],quote=facts[k]["quote"]) for k in keys]))
    subjects=sorted({f["subject"] for f in facts.values()})
    for subject in subjects:
        keys={k:k+"/"+subject for k in METRICS if k+"/"+subject in facts}
        if {"roster","accounted"}<=keys.keys():
            a=facts[keys["roster"]];b=facts[keys["accounted"]];other={}
            used=[keys["roster"],keys["accounted"]]
            if "other" in keys:
                separate=facts[keys["other"]]
                if separate["version"]==b["version"]:
                    other=separate;used.append(keys["other"])
                else:
                    cautions.append(subject+"已有新清点数，旧版另行撤出人数是否含在新清点数中待核。")
                    continue
            if a["low"]>=b["high"]+other.get("high",0):
                add("missing/"+subject,subject+"去向待确认",a["low"]-b["high"]-other.get("high",0),
                    a["high"]-b["low"]-other.get("low",0),"同组当班数减已清点数，再减明确不重复的另外撤出数；未联系不等于被困",used)
            else:
                cautions.append(subject+"清点与当班数量不一致，暂停差额计算，复核名单及统计时点。")
        if {"teams","per_team"}<=keys.keys():
            a=facts[keys["teams"]];b=facts[keys["per_team"]]
            add("occupancy/"+subject,subject+"班组在场规模初估",a["low"]*b["low"],a["high"]*b["high"],
                "班组数 × 每组人数；前提为这些班组同时在场，待用去重名册复核",[keys["teams"],keys["per_team"]])
        if {"available_vehicles","seats"}<=keys.keys():
            a=facts[keys["available_vehicles"]];b=facts[keys["seats"]]
            add("transport/"+subject,subject+"单趟座位能力初估",a["low"]*b["low"],a["high"]*b["high"],
                "可用车辆 × 每车核定可载人数；假定车辆未另行占用、车型相同且路线可用，不用于推定医疗转运能力",
                [keys["available_vehicles"],keys["seats"]])
    demand=facts.get("demand/本事件")
    if "workday/本事件" in facts:
        w=facts["workday/本事件"]
        add("workday","同类工作日园区在场参考",w["low"],w["high"],
            "沿用报文给定的同园区去重门禁或清点基数；仅当事发班次、访客口径相当时适用，待实到名册校正",
            ["workday/本事件"])
    shift_keys=["shift_roster/本事件","attendance_pct/本事件","extra_visitors/本事件"]
    if all(k in facts for k in shift_keys):
        staff,rate,visitors=(facts[k] for k in shift_keys)
        if rate["high"]<=100:
            add("workday_shift","工作日同班次在场情景估算",
                staff["low"]*rate["low"]//100+visitors["low"],
                (staff["high"]*rate["high"]+99)//100+visitors["high"],
                f"排班 {quantity(staff['low'],staff['high'])} 人 × 同班次历史出勤率 {quantity(rate['low'],rate['high'])}% + 不重复访客 {quantity(visitors['low'],visitors['high'])} 人，区间向外取整；假设本班次与历史样本可比",
                shift_keys)
    seats=facts.get("seats/本事件")
    if demand and seats and seats["low"]>0:
        add("evac_trips","普通人员疏散所需车次",
            (demand["low"]+seats["high"]-1)//seats["high"],(demand["high"]+seats["low"]-1)//seats["low"],
            f"待转移 {quantity(demand['low'],demand['high'])} 人 ÷ 每车核定 {quantity(seats['low'],seats['high'])} 人，向上取整；假定同批人员均乘车，不等于同时所需车辆或救护车",
            ["demand/本事件","seats/本事件"],"车次")
    injured=facts.get("injured/本事件")
    load=facts.get("ambulance_load/本事件")
    if injured and load and load["low"]>0:
        add("medical_trips","同类伤员转运所需车次",
            (injured["low"]+load["high"]-1)//load["high"],(injured["high"]+load["low"]-1)//load["low"],
            f"上报待转运 {quantity(injured['low'],injured['high'])} 人 ÷ 医疗转运单车单趟 {quantity(load['low'],load['high'])} 人，向上取整；仅适用于医护确认可采用同类转运条件的伤员，另核车组、道路及接诊回执",
            ["injured/本事件","ambulance_load/本事件"],"车次")
    water_keys=["supply_people/本事件","water_rate/本事件","supply_days/本事件"]
    if all(k in facts for k in water_keys):
        people,rate,days=(facts[k] for k in water_keys)
        add("water","饮水筹备需求",people["low"]*rate["low"]*days["low"],people["high"]*rate["high"]*days["high"],
            f"需供水 {quantity(people['low'],people['high'])} 人 × 报文定额 {quantity(rate['low'],rate['high'])} 升/人/天 × {quantity(days['low'],days['high'])} 天；实际申调量另扣同一批次可兑现库存",
            water_keys,"升")
    elif all(k in facts for k in ("shift_supply_pct/本事件",*water_keys[1:])):
        # A comparable gate count supersedes a roster-based scenario for this calculation.
        base=next((e for e in estimates if e["code"] in ("workday","workday_shift")),None)
        coverage=facts["shift_supply_pct/本事件"]
        if base and coverage["high"]<=100:
            rate,days=(facts[k] for k in water_keys[1:])
            lo,hi=water_from_population(base["low"],base["high"],coverage,rate,days)
            add("workday_water","工作日情景饮水筹备量",lo,hi,
                f"{base['title']} {quantity(base['low'],base['high'])} 人 × 上报保障比例 {quantity(coverage['low'],coverage['high'])}%（人数向上取整）× {quantity(rate['low'],rate['high'])} 升/人/天 × {quantity(days['low'],days['high'])} 天；为备勤情景，不是当前缺口",
                [s["key"] for s in base["sources"]]+["shift_supply_pct/本事件",*water_keys[1:]],"升")
    caps=[(k,f) for k,f in facts.items() if f["kind"]=="capacity" and "low" in f]
    if demand and caps:
        low=sum(f["low"] for _,f in caps);high=sum(f["high"] for _,f in caps)
        add("placement_gap","已报名额覆盖后的安置缺口",max(0,demand["low"]-high),max(0,demand["high"]-low),
            f"待转移 {quantity(demand['low'],demand['high'])} 减已报各点剩余名额 {quantity(low,high)}，最低取零；假定同批次、名额未另行占用",
            ["demand/本事件",*[k for k,_ in caps]])
    if "area_km2/评估区" in facts and "density/评估区" in facts:
        area=facts["area_km2/评估区"]["low"];density=facts["density/评估区"]["low"]
        exposure=round(area*density)
        add("exposure","评估区人口暴露规模初估",exposure,exposure,
            f"评估区面积 {area:g} 平方公里 × 同区人口密度 {density:g} 人/平方公里；假定密度与事发时段适用，不代表被困或伤亡",
            ["area_km2/评估区","density/评估区"])
    daytime_keys=["area_km2/评估区","day_density/评估区"]
    if all(k in facts for k in daytime_keys):
        area,density=(facts[k]["low"] for k in daytime_keys)
        exposure=round(area*density)
        add("day_exposure","评估区工作日昼间暴露参考",exposure,exposure,
            f"同一评估区 {area:g} 平方公里 × 该区工作日昼间密度 {density:g} 人/平方公里；仅适用于相应时段，不能作为园区员工数或伤亡数",daytime_keys)
        inputs=[*daytime_keys,"area_supply_pct/本事件",*water_keys[1:]]
        if "supply_people/本事件" not in facts and all(k in facts for k in inputs):
            coverage,rate,days=(facts[k] for k in inputs[2:])
            if coverage["high"]<=100:
                lo,hi=water_from_population(area*density,area*density,coverage,rate,days)
                add("day_exposure_water","昼间暴露情景饮水筹备量",lo,hi,
                    f"{area:g} 平方公里 × {density:g} 人/平方公里 × 上报供水保障比例 {quantity(coverage['low'],coverage['high'])}%（人数向上取整）× {quantity(rate['low'],rate['high'])} 升/人/天 × {quantity(days['low'],days['high'])} 天；与门禁方案为不同测算，不能相加",inputs,"升")
    return dict(version=len(reports),statements=statements,facts=facts,changes=changes,estimates=estimates,cautions=cautions)


def affected_routes(routes, situation, origin_label):
    """Apply reported restrictions to dependent plans without modifying the map response in place."""
    output={}
    for purpose,record in routes.items():
        r=dict(record)
        reasons=[]
        def matches_step(place,step):
            road=step.get("road") or ""
            return place==road if road else place in (step.get("instruction") or "")
        for fact in situation.get("facts",{}).values():
            if fact["kind"]!="access" or fact["status"]=="可通行":continue
            place=fact["subject"]
            endpoint=r.get("destination") if purpose=="救援进场" else r.get("origin")
            linked_pickup="接应" in place and (fact.get("origin")==endpoint if fact.get("origin")
                                             else r.get("pickup_related",True))
            endpoint_label=r.get("facility","") if purpose=="救援进场" else r.get("origin_label",origin_label)
            if linked_pickup or ("接应" not in place and place in endpoint_label) or any(matches_step(place,s) for s in r.get("steps",[])):
                reasons.append(f"第{fact['version']}报（{fact['status']}）：{fact['quote']}")
        if reasons:
            r.update(status="withheld",reason="原候选暂停使用，需确认新起点或重新核路。"+"；".join(reasons))
            for k in ("distance_m","duration_s","alternatives","steps"):r.pop(k,None)
        elif r.get("alternatives"):
            closed=[f["subject"] for f in situation.get("facts",{}).values() if f["kind"]=="access" and f.get("status")!="可通行"]
            r["alternatives"]=[p for p in r["alternatives"] if not any(
                matches_step(name,step) for name in closed for step in p.get("steps",[]))]
        output[purpose]=r
    return output
