"""Turn chronological field reports into map questions. Distances here are lookup windows in metres."""
import re


BUILDING = re.compile(r"楼|层|栋|大厦|住宅|建筑内|公寓|厂房|宿舍")
FACILITIES = {"油气设施":r"加油站|加气站|燃气站|油库", "仓储设施":r"危险品仓库|危化品仓库|储存区|储罐区|仓储区",
              "化工厂":r"化工厂|化工车间","待辨明设施":r"危险设施|危险品设施|危险源"}
CLEAR = re.compile(r"解除|排除|恢复正常|未发现|未见|不涉及|没有.{0,10}(?:受热|泄漏|异常)|未受热|未受影响|未受波及|未发生泄漏|无异常")
UNCERTAIN = re.compile(r"假如|如果|是否|若|网传|听说")
REFUSAL = r"拒收|拒绝接收|停止接诊|无法接收|无法接诊|暂停接诊|已满床"
REOPEN = r"恢复接诊|恢复接收|可重新接收"
AREA = r"[\u4e00-\u9fffA-Za-z0-9·]{1,18}?(?:街区|片区|街道|社区|村|乡|镇)"
FACILITY_WORDS = re.compile("|".join(FACILITIES.values())+"|危化|易燃易爆|油气设施|化工企业|燃气泄漏|储罐")


def subject(prefix):
    return re.split(r"据报|确认|门岗续报|续报|回报|上报|反馈|报告|通知|核实|[：:，,；;。\s]",prefix)[-1]


def derive_scope(info, prior_hospitals=None):
    rows=info.get("situation",{}).get("statements",[])
    first="。".join(s["text"] for s in rows if s["version"]==1)
    hazard=info.get("type")
    if hazard=="地震":
        mode="quake"
    elif hazard in ("火灾","火灾爆炸") and BUILDING.search(first):
        mode="building_fire"
    else:
        return {}
    leads, damage, refused = {}, {}, {}
    outside_evac=False
    magnitude=None
    burn_care=False
    withdrawn=[]
    current_version=info.get("situation",{}).get("version",1)
    for s in rows:
        for clause in re.split("[，,；;]",s["text"]):
            if s.get("question") or UNCERTAIN.search(clause):
                continue
            number=r"(10(?:\.0)?|[0-9](?:\.\d+)?|[一二三四五六七八九十])"
            m=re.search(number+r"\s*级地震",clause) or re.search(r"震级(?:修订为|更正为|调整为|变为|为|[:：])?\s*"+number,clause)
            if m and not re.search("历史|预估|预测|举例",clause):
                value=m[1]
                magnitude=float(value) if value[0].isdigit() else "一二三四五六七八九十".index(value)+1
            if re.search("烧伤伤员|严重烧伤|重度烧伤|烧伤救治",clause):
                burn_care=not bool(re.search("未发现|排除|无烧伤|无需",clause))
            for category,pattern in FACILITIES.items():
                facility=re.search(pattern,clause)
                if not facility:
                    continue
                # Preserve separate named sites of the same type across updates.
                prefix=subject(clause[:facility.start()])
                adjacency=r"紧邻的?|毗邻的?|相邻的?|紧挨的?|紧靠的?|隔壁的?|附近的?|旁边的?|蔓延至|蔓延到|逼近|波及|楼旁|火场旁"
                name=re.split(adjacency,prefix)[-1]+facility[0]
                named=name!=facility[0] and not re.search("某|几公里|公里外|附近",name)
                adjacent=re.search(r"(?:相邻|紧邻|毗邻|紧挨|紧靠|隔壁|楼旁|火场旁|蔓延至|蔓延到|逼近|波及)(?!.*(?:公里外|以外)).{0,12}$",prefix)
                affected=re.match(r"(?:现场|确认|报告|反馈|发现|已经|正在|疑似|已|发生|存在|有|外壁|罐体|燃气|办公楼|库房|火势)*"
                                  r"(?:受热|泄漏|起火|着火|异常|异味|受损|被波及|紧邻火场|与火场相邻)",clause[facility.end():])
                if CLEAR.search(clause):
                    if leads.pop(name,None) and s["version"]==current_version:
                        withdrawn.append(("设施",s["text"]))
                elif adjacent or affected:
                    leads[name]=dict(category=category,keyword=name,named=named,quote=clause,ref=s["id"])
            hospital=re.search(r"医院(?:目前|现已|已|表示|回报|反馈|确认|现|暂时|：|:|\s)*("+REFUSAL+"|"+REOPEN+")",clause)
            if hospital:
                name=subject(clause[:hospital.start()])+"医院"
                name=re.sub(r"^(?:原先选定的|原候选的|近处的|就近的)","",name)
                if name in ("医院","原医院","收治医院","近处医院","就近医院","原候选医院","附近医院"):
                    if re.fullmatch(REOPEN,hospital[1]) and len(refused)==1:
                        name=next(iter(refused))
                    else:
                        name=(prior_hospitals or {}).get(s["version"]) or "拒收医院名称待核"
                if re.fullmatch(REOPEN,hospital[1]):
                    if refused.pop(name,None) and s["version"]==current_version:
                        withdrawn.append(("接收",s["text"]))
                else:
                    refused[name]=dict(quote=clause,ref=s["id"])
            area=re.search("("+AREA+r")(?:内|另有|多处|多栋|部分|有|出现|报告|回报|现场|建筑|房屋|房屋建筑|新增|也|已|损伤回报)*"
                           r"(受损|损伤|倒塌|开裂|未受损|排除损伤)",clause)
            if area:
                name=subject(area[1])
                if area[2] in ("未受损","排除损伤") or CLEAR.search(clause):
                    if damage.pop(name,None) and s["version"]==current_version:
                        withdrawn.append(("区域",s["text"]))
                else:
                    damage[name]=dict(quote=clause,ref=s["id"])
            if re.search("(?:取消|无需|不需|停止|结束).{0,8}(?:集中安置|疏散)",clause):
                outside_evac=False
            elif re.search(r"(?:外围|周边|社区|跨区)(?:居民|群众)?(?:需要|需|组织|启动)?疏散|需集中安置",clause):
                outside_evac=True
    widespread=len(damage)>1 or bool(re.search("多地受损|跨区支援|大范围受损",first))
    large=magnitude is not None and magnitude>=8
    # A high reported magnitude broadens the fallback search, never a damage boundary.
    hazard_rings=([3000,10000] if widespread or large else [2000,5000]) if mode=="quake" else [500]
    hospital_rings=[1500,4000,8000] if mode=="building_fire" else [3000,6000,12000]
    if refused or re.search("跨区医疗支援|大量伤员待转运",first):
        hospital_rings=[hospital_rings[1],hospital_rings[2],20000]
    return dict(mode=mode, leads=list(leads.values()),damage=damage,refused=refused,withdrawn=withdrawn,
                quake_catalog=mode=="quake" and (bool(damage) or widespread or (magnitude is not None and magnitude>=6)),
                burn_care=burn_care,
                evacuation=mode=="quake" or outside_evac, hazard_rings=hazard_rings,
                hospital_rings=hospital_rings,evac_rings=[1200,3000,6000] if mode=="building_fire" else [2000,5000,10000])


def scope_instruction(scope, role="supervisor"):
    if scope["mode"]=="building_fire":
        text=("本轮以楼栋和楼层为核查单元。优先联系报警人、物业及现场消防，核对起火楼层、被困者最后位置、"
              "楼梯间烟情和楼外消防接应入口。地图仅用于楼外；楼内通道状态和行动听现场消防回报。")
    elif role in ("supervisor","risk_assessment","personnel_location","disaster_perception"):
        text="先按楼栋对照未清点人员与可见损伤；检索窗口不能作为烈度带或重灾边界。"
    else:
        text="按本岗任务核对现场回报，使用本轮实际回执；地图搜索范围不代表灾害影响范围。"
    for lead in scope["leads"] if role in ("risk_assessment","disaster_perception","path_planning","supervisor") else ():
        text+=f" 据{lead['ref']}「{lead['quote']}」，请风险席核实具体设施、相邻关系及是否影响当前行动。"
    for hospital,report in scope["refused"].items() if role in ("medical_rescue","path_planning","resource_scheduling","supervisor") else ():
        text+=f" 据{report['ref']}「{report['quote']}」，医疗席另找接收方；{hospital}暂不作为已可用目的地。"
    for area,report in scope["damage"].items() if role in ("risk_assessment","personnel_location","disaster_perception","supervisor") else ():
        text+=f" 据{report['ref']}「{report['quote']}」，将{area}列入定向排查，请当地联络员回传位置、损伤和人员清点情况。"
    if role=="supervisor":
        for kind,quote in scope.get("withdrawn",[]):
            text+=f" 本轮修订：据「{quote}」撤下此前的{kind}专项限制，按最新回报复核。"
    return text


def map_request(scope, role, tool, params):
    """Apply task ownership before legacy tools run; raw POI queries are the planned searches."""
    if not scope:
        return None
    if tool in ("facility_search","medical_resource_query") and params.get("resource_type","hospital")=="hospital":
        return "设施和医疗候选由路径岗按接应点、路线及接收回报统一查询；其余岗位复用地图结果。"
    if tool=="poi_search" and not params.get("raw"):
        return "由灾情感知或路径岗按本轮任务查询；本岗无需重复周边普查。"
    if tool=="danger_zone_search":
        return "本轮仅按现场线索或震情目录任务查询设施。"
    if tool=="medical_resource_query":
        return "车组运力取车队回报，模拟值不能用于确认接收能力。"
    if tool in ("road_loss_analysis","power_facility_query","base_station_status"):
        return "跨区模拟状态不能说明当前通道、建筑或队伍是否受影响；优先取得本次现场回报。"
    if scope["mode"]=="building_fire" and tool in ("evolution_simulation","public_opinion_analysis"):
        return "楼内火烟、通道和被困情况须现场回报。"
    return None


def locate_targets(targets, info, trace, purpose, search=None):
    from tools.amap_services import search_places
    from tools.observations import coordinate
    search=search or search_places
    city=info.get("admin_city") or info.get("workspace_city","").split(" ")[-1]
    locations=[]
    for name, report in targets.items():
        center=""
        ambiguous=re.search("另[一外]|另一|某|其他|附近|周边|别的",name)
        if city and name and not ambiguous:
            try:
                matches={coordinate(p.get("location")) for p in search(name,city)
                         if p.get("name")==name and p.get("city")==city and coordinate(p.get("location"))}
                if len(matches)==1:
                    center=matches.pop()
            except (OSError,ValueError):
                pass
        outcome="取得同城唯一同名地图点，损伤边界仍待现场回报" if center else "地名不明确或未唯一匹配，向属地核实位置"
        locations.append(dict(name=name,coordinates=center,**report))
        trace.append(dict(purpose=purpose,reason=report["quote"],target=name,outcome=outcome))
    return locations


def locate_damage_areas(scope, info, trace, search=None):
    return locate_targets(scope["damage"],info,trace,"新增区域核查",search)


def publish_scope(role, scope, state, output, data):
    """Keep unverified directory points on the map; surface only actionable field leads."""
    from tools.observations import describe_route
    info=state["disaster_info"]
    body,tag,appendix=output.partition("【本轮可追溯资料】")
    if scope["mode"]=="building_fire":
        from Agent.quake_evidence import advice_only
        body,_=advice_only(body)
    from incidents.report_claims import review_line, conditional
    def check(line):
        if FACILITY_WORDS.search(line) and not (conditional(line) and any(lead["keyword"] in line for lead in scope["leads"])):
            return None  # Directory-only claims do not establish exposure.
        if scope["mode"]=="building_fire":
            interior=re.search("楼梯|楼道|电梯|楼层|室内|安全出口|防火门|走廊|楼内",line)
            checking=re.search("核对|核实|询问|索取|回报|待核",line)
            directing=re.search("沿|通过.{0,8}楼梯|可通行|可安全|从.{0,10}下楼|向屋顶|进入|穿过|跳下",line)
            if (interior and (not checking or directing)) or re.search("向屋顶|爬上屋顶|翻窗|跳下|跳窗|沿外墙",line):
                return None
            if not scope["evacuation"] and re.search("避难|集结场地|疏散半径|全区疏散",line):
                return None
        if any(name in line for name in scope["refused"]):
            return None
        return line
    kept=[text for line in body.splitlines() if (text:=review_line(line,check)) is not None]
    lead=[]
    if role=="supervisor" or (scope["mode"]=="building_fire" and role in ("disaster_perception","personnel_location","risk_assessment","path_planning")):
        lead.append(scope_instruction(scope,role))
    if role=="supervisor" and scope["mode"]=="building_fire":
        source=next((s for s in info["situation"]["statements"] if BUILDING.search(s["text"])),None)
        if source:
            lead.insert(0,f"接报线索（{source['id']}）：{source['text']}。")
    if role in ("risk_assessment","medical_rescue") and not lead:
        if (role=="risk_assessment" and (scope["damage"] or scope["leads"])) or (role=="medical_rescue" and scope["refused"]):
            lead.append(scope_instruction(scope,role))
    if role=="supervisor":
        risk=state.get("agent_results",{}).get("risk_assessment",{}).get("data",{})
    elif role=="risk_assessment":
        risk=data
    else:
        risk={}
    for target in [*risk.get("damage_areas",[]),*risk.get("facility_leads",[])]:
        lead.append(target["name"]+" · "+("同城地图候选点 "+target["coordinates"]+"，请现场复核。" if target["coordinates"] else "请补准确名称或坐标；排查任务保留。"))
    if scope["mode"]=="building_fire" and role in ("medical_rescue","path_planning","supervisor"):
        path_data=data if role=="path_planning" else state.get("agent_results",{}).get("path_planning",{}).get("data",{})
        routes=path_data.get("routes",{})
        if role=="supervisor" and not routes.get("救援进场",{}).get("distance_m"):
            lead.append("楼外接应：由门岗回报消防车入口及放行条件，向增援队索取集结坐标后再规划进场路线。")
        kept.extend(describe_route(k,v) for k,v in routes.items())
    return "\n".join([*lead,*kept]).rstrip()+("\n\n"+tag+appendix if tag else "")
