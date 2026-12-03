"""Source-bound instructions for manuals and plans. No case observations are inferred."""
from datetime import date,datetime,timedelta,timezone
import re
from urllib.parse import urlsplit


SCHEMA = "professional-2"
PROFILE_FIELDS = ("source_title","source_url","publisher","document_id","edition","supersedes","applicability","hazard","jurisdiction","valid_from","valid_until")
RELATIONS = {"负责","执行条件","回报对象","规定措施","适用对象"}


def profile(values):
    if values is None:values={}
    if not isinstance(values,dict) or set(values)-set(PROFILE_FIELDS):
        raise ValueError("专业资料元数据不正确")
    result={}
    for field,value in values.items():
        if not isinstance(value,str) or len(value)>300:raise ValueError("专业资料字段过长或格式无效")
        if value.strip():result[field]=value.strip()
    for field in ("valid_from","valid_until"):
        if field in result:result[field]=date.fromisoformat(result[field]).isoformat()
    if "document_id" in result:
        result["document_id"]=result["document_id"].upper()
        if not re.fullmatch(r"[\w.-]{1,80}",result["document_id"]):raise ValueError("资料编号仅支持字母、数字、汉字及 . _ -")
        if result.get("edition") and not result.get("valid_from"):raise ValueError("登记业务版次时须填写生效日")
    if "supersedes" in result and (not result.get("document_id") or not result.get("edition") or result["supersedes"]==result["edition"]):
        raise ValueError("替代关系须指定资料编号及不同的前版版次")
    if "source_url" in result:
        url=urlsplit(result["source_url"])
        if url.scheme not in ("http","https") or not url.hostname:raise ValueError("来源链接须为 HTTP 或 HTTPS 地址")
    if result.get("valid_from","")>=result.get("valid_until","9999-12-31"):
        raise ValueError("生效日期应早于截止日期")
    return result


def spans(text,limit=360):
    """Return exact offsets; prefer a sentence/line boundary over a fixed-width cut."""
    start=0
    while start<len(text):
        end=min(len(text),start+limit)
        if end<len(text):
            candidates=list(re.finditer(r"[。！？；;\n]",text[start:end]))
            if not candidates:candidates=list(re.finditer(r"[，,、\s]",text[start:end]))
            if candidates:end=start+candidates[-1].end()
        yield start,text[start:end]
        start=end


def heading(line):
    m=re.match(r"^(#{1,6})\s+(.+)",line)
    if m:return len(m[1]),m[2]
    m=re.match(r"^(第[零〇一二三四五六七八九十百千\d]+)(章|节|条)\s*(.*)",line)
    if m:return {"章":1,"节":2,"条":3}[m[2]],line if len(line)<=55 else m[1]+m[2]
    m=re.match(r"^(\d+(?:\.\d+)+)\s+(.+)",line)
    if m:return len(m[1].split(".")),line if len(line)<=55 and not re.search("[。；]",line) else m[1]
    return None


def paragraphs(pages):
    """Keep contiguous paragraph lines together without crossing headings, list items or pages."""
    for page in pages:
        prefix,text=page[:2]
        style_level=page[2] if len(page)>2 else None
        pending=[];first=0
        for number,line in enumerate([*text.splitlines(),""],1):
            line=line.strip()
            header=(style_level,line) if number==1 and line and style_level else heading(line)
            if pending and (not line or header or re.match(r"^[-*•]|^\d+[、)]",line)):
                loc=f"{prefix}第 {first} 行"+(f"至第 {number-1} 行" if number-first>1 else "")
                yield loc,"\n".join(pending),None
                pending=[]
            if header:
                yield f"{prefix}第 {number} 行",line,header
            elif line:
                if not pending:first=number
                pending.append(line)


_VERB=r"(?:核查|核实|核对|检查|复核|评估|登记|报告|报送|上报|报请|组织|协调|安排|提供|落实|开展|配备|建立|确认|暂停|停止|撤离|转移|设置|关闭|启动|恢复|采取|保障|排查|通知)"
_ROLE=r"[\u3400-\u9fffA-Za-z0-9、和与]{1,35}?(?:指挥部|指挥机构|指挥员|值班员|负责人|联络员|管理方|工作组|救援队|人员|部门|政府|单位|中心|机构|队伍|组|席|部|委|局|队)"
_CONDITION=r"(?:当|若|如果|仅在|发现|出现|发生)[^，,：:。；;]{1,48}|[^，,。；;：:]{2,36}(?:之前|之后|期间|时|前|后)"


def instructions(text):
    rules=[]
    # Keep negation, qualifications and numbered references in the quoted evidence.
    for sentence in re.findall(r"(?:[^。！？\n]*[：:，,]\n)*[^。！？\n]+[。！？]?",text):
        quote=sentence.strip()
        if not quote or len(quote)>350 or re.search(r"[？?]|例如|举例|是否|据称",quote):continue
        body=re.sub(r"^(?:[-*•]\s*|\d+[.、)]\s+|\d+(?:\.\d+)+\s+|第[零〇一二三四五六七八九十百千\d]+条\s*)","",quote).rstrip("。；;").strip()
        label=re.match(r"^([^，；。\n：:]{2,14})[：:]\s*",body)
        if label and not re.fullmatch(_ROLE,label[1]) and not re.fullmatch(_CONDITION,label[1]):
            body=body[label.end():]
        cond=re.match(rf"^({_CONDITION})[，,：:]\s*",body)
        condition=cond[1] if cond else ""
        rest=body[cond.end():] if cond else body
        role="";subject=""
        m=re.match(rf"^(?:由)?({_ROLE})\s*[：:]?\s*(负责|应当|应该|应(?!急|用|答|对)|须|必须|不得|禁止|严禁|可以|允许)(.+)$",rest)
        if m:
            role=m[1]
            action=m[2]+m[3] if m[2] in ("不得","禁止","严禁","可以","允许") else m[3]
        elif (m:=re.match(rf"^由({_ROLE})({_VERB}.+)$",rest)):
            role,action=m.groups()
        elif condition and re.match(rf"(?:应当|应|须|必须|可|不得|禁止)?{_VERB}",rest):
            action=rest
        elif re.match(rf"(?:应当|必须|不得|禁止|应|须){_VERB}",rest):
            action=rest
        elif (m:=re.fullmatch(r"([\u3400-\u9fffA-Za-z0-9]{2,24}?)(不得|不应|不宜|必须|应当|须)(.{2,120})",rest)):
            subject=m[1];action=rest
        elif label and re.match(_VERB,rest):
            action=rest
        else:continue
        # The entire predicate (including exceptions) stays intact; never invent a role.
        if not 2<=len(action)<=180:continue
        recipient=re.search(rf"(?:向|报送至|报告至|报请|结果报)({_ROLE})(?:报送|报告|上报|复核|确认|协调|[，,；;。]|$)",action)
        rules.append(dict(quote=quote,action=action,role=role,condition=condition,subject=subject,
                          report_to=recipient[1] if recipient else ""))
    return rules


def agent_scope(state):
    info=state.get("disaster_info",{});scenario=state.get("user_input","")
    m=re.search(r"(?:研判时点|当前|截至|研判时间)[为：:\s]*(?:北京时间)?\s*(\d{4})[年-](\d{1,2})[月-](\d{1,2})",scenario)
    day=None if "历史" in scenario else datetime.now(timezone(timedelta(hours=8))).date().isoformat()
    if m:
        try:day=date(*map(int,m.groups())).isoformat()
        except ValueError:day=None
    return dict(hazard=info.get("type",""),location=info.get("location",""),day=day,exercise="演练" in scenario)


_HAZARD_GROUPS = (
    ("地震","震灾"), ("洪水","洪涝","内涝","水灾","防汛"),
    ("火灾","森林草原火灾"), ("危险化学品","危化品","化学品泄漏"),
    ("台风",), ("滑坡",), ("泥石流",), ("交通运输事故",), ("建筑施工事故",),
    ("传染病","疫情"), ("食品安全","食物中毒"),
)


def clause_applies(text, hazard):
    """A hazard heading scopes its paragraph even when the document is multi-hazard."""
    if not hazard or hazard in ("通用","未知灾害"):
        return True
    for heading in re.findall(r"(?:^|\n)\s*[-*•#\d.、\s]*([^：:\n。；]{1,24})[：:]", text):
        groups = [group for group in _HAZARD_GROUPS if any(word in heading for word in group)]
        if groups and not any(word in hazard for group in groups for word in group):
            return False
    return True


def applies(meta,hazard,day,exercise,location=""):
    if meta.get("event_id"):return False
    normalize=lambda h:{"洪涝":"洪水","危化品泄漏":"危险化学品泄漏"}.get(h,h)
    if meta.get("hazard") and normalize(meta["hazard"]) not in ("通用",normalize(hazard)):return False
    title=meta.get("source_title","")+" "+meta.get("section_path","")
    if hazard and not meta.get("hazard") and any(h in title for h in ("危险化学品","洪水","地震","台风","火灾")) and normalize(hazard) not in title:return False
    if not exercise and "演练" in " ".join(str(meta.get(k,"")) for k in ("applicability","source_title","content_kind")):
        return False
    region=meta.get("jurisdiction")
    if region and region not in ("通用","全国") and region not in location:return False
    since=meta.get("valid_from") or meta.get("published_at","")[:10]
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}",since):since=""
    return not ((since and (not day or day<since)) or
                (meta.get("valid_until") and (not day or day>=meta["valid_until"])))
