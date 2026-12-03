"""Passage-level evidence for the briefing's closed catalogue of verification tasks."""
import re


FAMILY = "按家庭约定的会合地点和联络计划联系走散成员"

# Every group must occur in the body of a single sentence. Groups describe
# required subjects or operations, never preferred files, entities or proof IDs.
FACETS = {
    FAMILY: ("会合|会合点|集合地点|集合点", "约定|商定|约好", "家庭|家人|成员", "联络|联系"),
    "联系报告人复核人数与最后已知位置": ("报告人|报案人|上报人", "人数|数量", "最后.{0,8}位置|最后.{0,8}地点", "核实|核对|复核|确认"),
    "登记失联人员并去重": ("失联|失踪", "登记|名册", "去重|重复登记|重复记录"),
    "核查特殊人群的转移需求": ("老人|老年|残疾|行动不便|特殊人群|重点人员", "转移|疏散", "针对性|需求|逐人|特殊安排"),
    "复核转移对象及无障碍需求": ("行动不便|无障碍|残疾|重残", "转移|疏散", "针对性|需求|逐人|特殊安排"),
    "核对事发地点和上报时间": ("地点|位置", "上报时间|报告时间", "核对|核实|核查"),
    "请求现场测量水深及影响范围": ("测量|实测", "水深", "影响范围|淹没范围"),
    "向气象部门复核当地观测": ("气象部门|气象局", "观测", "复核|核实|核对"),
    "核对震感报告的时间与地点": ("震感", "时间|时刻", "地点|位置", "核对|核实|复核"),
    "请现场记录可见建筑损伤并上报": ("建筑|房屋", "损伤|损毁|受损|裂缝", "记录|登记", "上报|报告|报送"),
    "向地震主管部门核对地震信息": ("地震部门|地震局|地震主管部门", "核对|核实|复核|以.{0,12}发布.{0,6}为准"),
    "复核余震和受损建筑暴露风险": ("余震", "建筑|房屋", "排查|检查|评估|核查", "坍塌|受损|损伤"),
    "复核积水变化及次生风险": ("积水|水位", "变化|趋势", "复核|评估|监测", "次生"),
    "登记风险判断的观测时间和依据": ("风险", "记录|登记", "观测时间|监测时间", "依据|数据来源"),
    "核查关键设施受影响范围": ("设施|基础设施", "核查|检查|排查|评估", "影响范围|受损范围|受灾范围|损毁范围"),
    "向运营方复核基站运行状态": ("运营方|运营商", "基站", "运行|状态|故障", "核查|核实|核对|复核"),
    "通过备用渠道联系失联队伍": ("备用|备份|改用", "失联|联络中断|通信中断", "队伍|救援队|现场队"),
    "登记通信回执与盲区": ("通信|通讯", "回执", "盲区", "登记|记录"),
    "核实起点和候选目的地坐标": ("坐标", "起点|出发点", "终点|目的地", "核实|核查|核对"),
    "向交通或现场队伍核查道路通行": ("交通部门|交通管理|现场队|交警", "道路|路段", "通行|封闭", "核实|核查|确认|核对"),
    "联系接收设施核实开放情况": ("接收|安置点|避难场所", "开放|启用", "联系|核实|复核"),
    "核实伤员数量和现场分级": ("伤员|伤者", "数量|人数", "分级|分类", "核实|清点|统计|核对"),
    "联系接收医院核实容量": ("医院|医疗机构", "床位|接收容量|收治能力", "联系|核实|核对"),
    "向调度席复核车辆、路线和接收回执": ("调度", "车辆", "路线|线路", "接收回执|接收确认"),
    "核对实物库存和已预留数量": ("库存|实物", "预留|预占", "核对|核实|盘点|清点"),
    "核实可用车辆和驾驶员": ("车辆", "驾驶员|司机", "可用|可调度", "核实|确认|核查"),
    "确认物资出发点及接收单位": ("物资", "出发点|发运地|发货地", "接收单位|收货单位", "核实|确认|核对"),
    "核查安置点容量和开放状态": ("安置点|避难场所", "容量|名额|床位", "开放|启用", "核实|核查|确认"),
    "核对路线并逐队登记通知签收": ("路线|线路", "逐队|各队|每支队", "签收|回执", "登记|核对"),
    "指定现场责任人核验道路与接收点": ("现场责任人|指定专人", "道路|路段", "接收点|安置点", "核验|核查|核实"),
    "协调跨组核查资源冲突": ("跨组|跨部门|各组", "资源", "冲突|重复占用", "协调|核查"),
    "复核行动授权和未签收任务": ("授权", "未签收|未回执|未确认接收", "复核|核对|核查|检查"),
}

NAVIGATION = {"属于专题","参考来源","关联知识","包含","提及"}


def eligible(hits, action, hazard, proofs):
    """Return verbatim evidence options. Titles and linked neighbours cannot qualify a quote."""
    facets = FACETS.get(action)
    if not facets:
        return []
    options = []
    for h in hits:
        if h.get("metadata",{}).get("event_id"):
            continue  # Incident status is not a normative instruction.
        proof = proofs.get(h["id"])
        if not proof or proof["text"] != h["content"]:
            continue
        content = h["content"]
        if h["entity"].startswith(("专题:", "来源:")) or "本专题包含" in content:
            continue
        # Explicit scenario scopes in mixed-hazard manuals apply to the whole passage.
        scope = " ".join([h["source"], h["entity"], content.split("：",1)[0][:30],
                          h.get("metadata",{}).get("applicability","")])
        if hazard and any(x != hazard and x in scope and hazard not in scope
                          for x in ("危险化学品","洪水","地震","火灾","台风","滑坡")):
            continue
        for match in re.finditer(r"[^。！？；;\n]+[。！？；;]?", content):
            quote = match[0].strip()
            body = quote.split("：",1)[-1]
            if not all(re.search(f,body) for f in facets):
                continue
            if re.search(r"不得|尚不能|不应|无需|无须|未规定|不负责|禁止|是否|待编制|[？?]",body):
                continue
            edges = []
            for edge in h["paths"]:
                terms = [edge[k] for k in ("source","relation","target")]
                if (edge["relation"] not in NAVIGATION and edge["proof"] == h["id"]
                        and re.search(".*?".join(map(re.escape,terms)), quote)
                        and dict(zip(("source","relation","target"),terms)) in proof["assertions"]):
                    edges.append(edge)
            options.append(dict(hit=h,quote=quote,edges=edges))
    return sorted(options,key=lambda o:-o["hit"]["score"])[:5]


def resolve(checks, priorities, options, proposals):
    """Only publish model-selected pairs that passed passage and relationship checks."""
    citations = {}
    assessments = []
    for number in priorities:
        action = checks[number-1]
        available = options.get(number,[])
        reason = ("候选原文未通过模型的适用性核对" if available else "已检索的原文未同时说明本项所需的对象和操作")
        status = "insufficient"
        for proposal in proposals if isinstance(proposals,list) else []:
            if not isinstance(proposal,dict):
                continue
            a,r,e = (proposal.get(k) for k in ("action","ref","edge"))
            if any(type(v) is not int for v in (a,r,e)) or a!=number or not 1<=r<=len(available):
                continue
            item=available[r-1]
            if not 0<=e<=len(item["edges"]):
                continue
            h=item["hit"]
            citation=citations.setdefault(h["id"],dict(hit=h,uses=[]))
            citation["uses"].append(dict(action=action,quote=item["quote"],edge=item["edges"][e-1] if e else None))
            status,reason="direct",""
            break
        assessments.append(dict(action=action,status=status,reason=reason))
    return list(citations.values()),assessments
