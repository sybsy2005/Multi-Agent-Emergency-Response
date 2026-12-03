"""Convert reported operational constraints into proposed, never dispatched, tasks."""
from datetime import datetime, timedelta, timezone
import re


def epicenter(text):
    """Read a labelled lat/lon pair next to 震中, keeping its verbatim source."""
    axis=r"(北纬|南纬|东经|西经)\s*(\d{1,3}(?:\.\d+)?)(?![\d.])\s*[度°]?"
    pattern=r"震中(?:位置|坐标)?\s*[：:（(为在于]*\s*"+axis+r"[，,、\s]+"+axis
    for m in re.finditer(pattern,text):
        coords={}
        for label,value in (m.group(1,2),m.group(3,4)):
            key="lat" if label in ("北纬","南纬") else "lon"
            number=float(value)*(-1 if label in ("南纬","西经") else 1)
            if abs(number) <= (90 if key=="lat" else 180):
                coords[key]=("-" if number<0 else "")+value
        if len(coords)==2:
            return f"{coords['lon']},{coords['lat']}",m[0]
    return None,None


def reported_quakes(text):
    """Observation time must immediately describe an event, not the time of a bulletin."""
    records=[]
    for m in re.finditer(r"(?<!\d)([01]?\d|2[0-3])(?:时|[:：])([0-5]?\d)分?\s*"
                         r"(?:县内|当地)?(?:又|再次)?(?:发生|记录到|测得)\s*(\d(?:\.\d+)?)级地震",text):
        record=dict(time=f"{int(m[1]):02d}:{int(m[2]):02d}",magnitude=m[3],source=m[0])
        depth=re.match(r"[，,]\s*震源深度\s*(\d+(?:\.\d+)?)\s*(?:公里|千米)",text[m.end():])
        if depth:
            record.update(depth_km=depth[1],source=m[0]+depth[0])
        records.append(record)
    return records


def decision_level(info):
    """Only a verified local decision can supply a local response level."""
    record=info.get("response_decision") or {}
    if (isinstance(record,dict) and record.get("verified") is True
            and record.get("jurisdiction")==info.get("location") and record.get("jurisdiction")
            and record.get("hazard")==info.get("type") and record.get("system") in ("灾害应急响应",f"{info.get('type')}应急响应")
            and all(isinstance(record.get(k),str) and record[k].strip() for k in ("issuer","source","decided_at"))
            and record.get("level") in ("一级响应","二级响应","三级响应","四级响应")):
        zone=timezone(timedelta(hours=8))
        cutoff=briefing_clock(info.get("description") or "")
        try:
            signed=datetime.fromisoformat(record["decided_at"])
        except ValueError:
            return "待核"
        if signed.tzinfo is None or signed>(cutoff.replace(tzinfo=zone) if cutoff else datetime.now(zone)):
            return "待核"
        return record["level"]
    return "待核"


def briefing_clock(text):
    match=re.search(r"(?:研判时点|研判时间|截至)(?:为)?\s*(?:北京时间)?\s*(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2})[时:：](\d{1,2})",text)
    if match:
        try:
            return datetime(*map(int,match.groups()))
        except ValueError:
            pass
    return None


def operational_tasks(text, clock=None):
    at=briefing_clock(text)
    if not at and clock:
        try:
            at=datetime.fromisoformat(str(clock)[:19])
        except ValueError:
            pass
    tasks=[]
    def add(kind,owner,source,action,condition,minutes,fallback):
        deadline=at+timedelta(minutes=minutes) if at else None
        due=(deadline.strftime("%H:%M" if deadline.date()==at.date() else "%m-%d %H:%M")
             if deadline else f"接报后{minutes}分钟内")
        tasks.append(dict(kind=kind,owner=owner,source=source,action=action,condition=condition,
                          report_by=due,no_receipt=fallback,status="拟办，未派单"))

    for part in re.split(r"[，,；;。！？\n]",text):
        part=re.sub(r"^.*?(?:消息|初报|通报)[：:]","",part.strip()).strip()
        if not part or any(t["source"]==part for t in tasks):
            continue
        if re.search(r"(?:已受调派|受调派|已调派|已派出|已调集)",part) and not re.search(r"是否|尚未|未经|拟调派|未受调派",part):
            add("增援点名","消防调度联络席，向县指挥部值班长回报",part,
                "按队建账，向原调派单位和带队负责人逐队点名，登记当前位置、出发、受阻、抵达及可用力量。",
                "接到调派消息即追踪。仅凭队伍报到地点、时间及接应确认登记到场；分派搜救前按队名和已接任务去重。",10,
                "未获回执则保留最后有据状态，转原调派单位追踪并报值班长；不重复派遣、不计入现场可用力量。")
        if re.search(r"(?:通信|通讯|手机).{0,8}(?:不通|中断|失联|断联)",part) and not re.search(r"是否|若|可能|已恢复|演练假设",part):
            add("失联联络","通信保障席会同属地联络员",part,
                "向所报失联区域建立双向报灾联络，优先试用可用的政务或消防无线电、卫星终端，约定回叫时间。",
                "移动网不能送达时从县端尝试替代信道；需派联络员时先核实安全通道。对端复述位置、时间及消息后登记该点呼通。",15,
                "未呼通则转邻近联络点中继，同时请州级值班机构协调应急通信力量；持续标记失联，不能按零灾情汇总。")
        if re.search(r"(?:国道|省道|公路|高速|路段|[GＳSG]\d{2,4}).{0,28}(?:管制|只出不进|封闭|限行)",part) and not re.search(r"解除|是否|拟实施|可能|未实施",part):
            add("管制核通","公安交警联络席核放行，交通运输席核路况",part,
                "向交警索取管制区段、方向、接洽点和救援车辆放行办法；另请现场核实路面、桥梁与边坡，向值班长回报两项结果。",
                "救援车辆获准通过、途经各段安全均有回执，才向指定队伍提出行程。备选线逐段同样核验。",25,
                "许可或路况缺一项，车辆在已核安全处待令；催报交警与现场核查人。余震、落石或桥损新报即暂停该段并复核。")
        if re.search(r"(?:房屋|老屋|楼房|建筑).{0,9}(?:受损|倒塌|坍塌)",part) and not re.search(r"是否|可能|若|未发现",part):
            add("生命搜救","属地搜救联络席、消防现场负责人",part,
                "先查紧迫呼救和受损建筑人员线索，核对最后地点、回拨人及已接单队伍；有可信生命线索立即上报并重排最近可用专业力量。",
                "属地可安全开展联络与警戒时立即行动。专业队评估进入条件，出现余震或新的结构异常即撤出、清点并复评。",10,
                "未联点交乡镇逐点追踪并标为待核；不推定被困人数，也不因增援未到而推迟安全区域的救助。")

    tasks.sort(key=lambda task:task["kind"]!="生命搜救")
    return tasks


def render_tasks(tasks,scenario):
    if not tasks:
        return ""
    lines=["【首轮拟办｜报当班指挥员核准】生命救助优先；各席并行核验。以下回报时限为建议，紧急变化即报。"]
    for task in tasks:
        lines.extend([f"【{task['kind']}】简报依据：{task['source']}",
                      f"责任：{task['owner']}。行动：{task['action']}",
                      f"执行条件：{task['condition']} 首报：{task['report_by']}。逾时或变化：{task['no_receipt']}"])
    end=re.search(r"(?:至|到)(?:当日|当天)?\s*([01]?\d|2[0-3])(?:时|:|：)([0-5]\d)?",scenario)
    if end:
        lines.append(f"【交接】{int(end[1]):02d}:{end[2] or '00'} 值班长汇总未联地点、未到队伍和待放行车辆，向上级续报缺口；"
                     "夜班逐项复述责任人和下一次回报时间，接班确认前由原岗跟进。")
    return "\n".join(lines)
