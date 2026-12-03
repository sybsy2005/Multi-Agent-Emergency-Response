"""Publish grounding-sensitive execution instructions from active leads and attributed receipts."""
import re
from incidents.report_claims import conditional, review_line


COMM = re.compile(r"通信|通讯|联络|网络|互联网|信道|链路|信号|基站|对讲|通话|公网|专网|断网|失联")
BROADCAST = re.compile(r"广播|播报|播发|播送|喊话")
STATUS = re.compile(r"中断|瘫痪|断网|失联|断联|失效|断开|受损|损毁|受阻|受限|故障|恢复|正常|稳定|畅通|畅顺|良好|盲区|覆盖不足|覆盖良好|不畅|无信号|信号弱|不可用|无法(?:使用|接通|呼通)|完全断绝")
PLAYED = re.compile(r"已|正在|成功|完成|及时|就绪|生效|到位|开启|开播|运行|启动|启用|播发|播放|播出")
UNVERIFIED = re.compile(r"模拟|举例|假如|如果|假设|是否|待核|尚待|预计|拟|若|"
                        r"(?:尚无|没有|未经|未做|未完成|未取得|未收到|缺少|待|无|未).{0,8}(?:回执|实测|拨测|通联测试)")
DEVICE_RECEIPT = re.compile(r"广播(?:控制台|控制室|设备|系统|平台|终端)?(?:播发|播放|执行|启动)?(?:回执|回传)|设备回传")
HEADING = re.compile(r"^\s*(?:#{1,6}\s*)?(?:\*\*)?【?(?:[（(]?[一二三四五六七八九十\d]+[）)、.．]\s*)?"
                     r"(风险评估|通信保障)(?:组|岗|席|Agent)(?:执行指令)?(?:\s*[（(][^）)]*[）)])?】?(?:\*\*)?\s*[：:]?\s*$")


def reported_status(statements, topic):
    """A skipped/simulated tool or an order to broadcast cannot attest to delivery."""
    latest = None
    for row in statements:
        if row.get("question"):
            continue
        for text in re.split("[，,；;]",row["text"]):
            if not topic.search(text):
                continue
            if re.search("撤回|作废|更正为未知",text):
                latest = None
                continue
            if UNVERIFIED.search(text):
                continue
            if topic is COMM:
                supported = re.search("实测|拨测|现场测试|通联测试",text) and STATUS.search(text)
            else:
                supported = (DEVICE_RECEIPT.search(text)
                             and re.search("已启动|已启用|已播发|播发成功|播发失败|未播发|启动失败|已停止",text))
            if supported:
                latest = f"据{row['id']}上报原文「{text}」。"
    return latest


def execution_blocks(scope, statements):
    blocks = {}
    if scope.get("mode")=="building_fire" and scope.get("leads"):
        instructions = []
        for lead in scope["leads"]:
            instructions.append(
                f"依据{lead['ref']}「{lead['quote']}」，风险评估岗牵头联系园区安全负责人、现场消防负责人和门岗。"
                f"请园区安全负责人按台账核对{lead['keyword']}的位置、用途及存放物品；"
                "请现场消防回报观察时点、烟热变化、现场警戒范围及其与现接应点、车辆进出通道的相对位置；"
                "门岗回报可用入口。将来源、时间、已核事项和仍未知项一并报总指挥。"
            )
        instructions.append("接应点调整条件：若现场消防确认烟热、警戒范围或通道封闭已影响现接应点或其进出通道，"
                            "风险岗立即提请总指挥暂停使用受影响的接应点。门岗回传备用入口坐标，现场消防确认可用后，"
                            "由路径岗重新核路，通信岗通知消防、医疗、疏散队并逐队索取回执。影响尚未核实时先联络核查，"
                            "不据单条受热回报宣布泄漏或指定新入口。")
        blocks["风险评估"]=instructions
    measured=reported_status(statements,COMM)
    receipt=reported_status(statements,BROADCAST)
    blocks["通信保障"]=[
        measured or "通信状态待核：尚无本轮现场通信实测回报。通信岗用现有方式逐队呼叫，记录队名、测试位置、时间、是否应答及指令复述结果。",
        receipt or "广播状态待核：尚无本轮广播设备播发回执。通信岗先与现场消防核对话术和覆盖对象，向广播控制室索取设备、播发时点及结果回执。",
        "向总指挥分别回报设备状态和队伍签收情况；对未应答队伍复呼或请联络员转达。"
    ]
    return blocks


def filter_status_claims(body, statements=()):
    lines=[]
    sections={}
    receipts={s for t in (COMM,BROADCAST) if (s:=reported_status(statements,t))}
    for line in body.splitlines():
        clean=line.translate(str.maketrans("","","*_`")).strip(" >-")
        heading=re.match(r"^\s*(#{1,6})\s+",line)
        if heading:
            level=len(heading[1])
            sections={k:v for k,v in sections.items() if k<level}
            sections[level]=(bool(COMM.search(clean)),bool(BROADCAST.search(clean)))
        elif clean.endswith(("：",":")):
            sections[7]=(bool(COMM.search(clean)),bool(BROADCAST.search(clean)))
        table=line.lstrip().startswith("|")
        comm_context=any(pair[0] for pair in sections.values()) or (table and COMM.search(clean))
        broadcast_context=any(pair[1] for pair in sections.values()) or (table and BROADCAST.search(clean))
        def check(fragment):
            value=fragment.translate(str.maketrans("","","*_`")).strip(" >-")
            if value in receipts:
                return fragment
            if re.fullmatch(r"(?:网络|基站|通信|广播|断网|断电|中断)?(?:恢复方案|中断场景|故障场景|断网场景|备用方案|场景)[：:]",value):
                return fragment
            communications=bool(COMM.search(value)) or comm_context
            broadcast=bool(BROADCAST.search(value)) or broadcast_context
            if not (communications or broadcast):
                return fragment
            claim=value
            if conditional(value):
                claim=re.split("[，,]",value,maxsplit=1)[1]
            if communications and (STATUS.search(claim) or re.search("无法满足|不能满足|未部署",claim)):
                return None
            if broadcast and PLAYED.search(claim):
                # Drafting a message and checking a receipt are real tasks. Neither
                # constitutes evidence of activation, completion or delivery.
                if not re.fullmatch(r"(?:请|应|建议|先)?(?:核实|核对|询问|索取).{0,24}(?:是否已播发|是否已启动|播发回执)[。；，]?",claim):
                    return None
            return fragment
        reviewed=review_line(line,check)
        if reviewed is not None:
            lines.append(reviewed)
    updated="\n".join(lines)
    return body if lines==body.splitlines() else updated


def publish_instructions(role, scope, state, result, filtered=False):
    if not scope and not filtered and not any(
            reported_status(state.get("disaster_info",{}).get("situation",{}).get("statements",[]),topic)
            for topic in (COMM,BROADCAST)):
        return
    blocks=execution_blocks(scope,state.get("disaster_info",{}).get("situation",{}).get("statements",[]))
    body,sep,appendix=result.output.partition("【本轮可追溯资料】")
    lines=body.splitlines()
    if role=="communication_support":
        # Imperatives about specialist equipment are proposals. Do not imply that
        # the device, operator or receiving terminal is available at this site.
        needed=re.compile(r"^(?P<prefix>\s*(?:[-*]\s+)?(?:\*\*[^*]+\*\*[：:]\s*)?)(?P<action>(?:立即)?(?:启用|部署|搭建)(?:临时通信基站|卫星(?:电话|通信设备)|短波电台|备用发电机).*)$")
        for i,line in enumerate(lines):
            action=needed.match(line)
            if action and not re.search("条件|核实|确认|若|如果",action["action"]):
                lines[i]=action["prefix"]+"请通信岗先核实设备、操作人员及接收端是否可用，确认后"+action["action"].removeprefix("立即")
    wanted=blocks if role=="supervisor" else {k:v for k,v in blocks.items()
             if (role,k) in (("communication_support","通信保障"),("risk_assessment","风险评估"))}
    if not wanted:
        return
    for name, instructions in wanted.items():
        lines=[line for line in lines if line not in instructions]
        headings=[i for i,line in enumerate(lines) if (m:=HEADING.fullmatch(line)) and m[1]==name]
        if headings:
            i=headings[-1]+1
            lines[i:i]=instructions
        else:
            lines.extend(["",f"【{name}组执行指令】",*instructions])
    result.data["execution_instructions"]=wanted
    result.output="\n".join(lines).strip()+(("\n\n"+sep+appendix) if sep else "")
