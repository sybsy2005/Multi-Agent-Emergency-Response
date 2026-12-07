"""Select dependent roles and revalidate event-scoped route receipts on a supplement."""
from contextvars import ContextVar
import re
from time import perf_counter

from incidents.situation import GATE, affected_routes
from tools.observations import route_evidence
from tools.assessment_routes import usable_geometry


active_revision = ContextVar("active_revision", default=None)
map_publisher = ContextVar("assessment_map_publisher", default=None)
RETRY = "重试总指挥"


def road_names(routes):
    return {s["road"] for r in routes.values() for p in [r,*r.get("alternatives",[])]
            for s in p.get("steps",[]) if s.get("road")}


def select_mode(message, info, previous):
    specialists={"disaster_perception","risk_assessment","communication_support","personnel_location",
                 "path_planning","medical_rescue","evacuation_guidance","resource_scheduling"}
    if not specialists.issubset(previous):
        return None
    failed={role for role in specialists if not previous[role].get("success")}
    if failed:
        return None
    if message.strip()==RETRY:
        return {"supervisor"}
    current=info["situation"]
    rows=[s for s in current["statements"] if s["version"]==current["version"]]
    roles={"supervisor"}
    for row in rows:
        if row.get("question"):
            return None
        for clause in re.split("[，,]",row["text"]):
            clause=re.sub(r"^(?:现场|交警|门岗|值班员|经核实|报告|上报|回报|续报|确认|反馈|[：:\s])+","",clause).strip()
            if not clause:continue
            road=GATE.fullmatch(clause.removesuffix("了"))
            if road and not re.search("同时|并且|以及|另外|且|震级|地震|伤员|被困|起火|泄漏",clause) and any(f["kind"]=="access" and f["version"]==current["version"] and f["quote"]==row["text"]
                            for f in current["facts"].values()):
                roles.add("path_planning")
            elif re.fullmatch(r"(?:需要?|请|紧急|立即|协助|尽快)*(?:联系|联络)(?:附近|周边|属地)?(?:的)?(?:消防救援站|消防站|急救站)",clause):
                roles.update(("communication_support","resource_scheduling"))
            elif re.fullmatch(r"(?:预估|估计|约|有|确认|发现|新增)*[\d零一二两三四五六七八九十百千万余多]+(?:名|人|名人员|个人)(?:被困|失联|受伤)",clause):
                roles.update(("personnel_location","risk_assessment","medical_rescue","resource_scheduling","evacuation_guidance"))
            elif re.fullmatch(r"(?:现场)?(?:实测|拨测|通联测试)[\w·-]{0,20}(?:通信|公网|专网|信号)(?:已|暂时|仍)?(?:中断|恢复|正常|不畅)",clause):
                roles.add("communication_support")
            elif re.fullmatch(r"(?:当班|已清点|已确认去向|另行撤出|待转移|需疏散)(?:人数)?[：:为约共\s]*\d+[人名]",clause):
                roles.update(("personnel_location","evacuation_guidance","resource_scheduling"))
            elif re.fullmatch(r"(?:需供水人数|每人每日饮水定额|供水保障天数)[：:为约\s]*\d+(?:\.\d+)?(?:人|升|天)",clause):
                roles.add("resource_scheduling")
            elif re.fullmatch(r"(?:可用转运车辆?|每辆救护车单趟核定可转运)[：:为约\s]*\d+(?:辆|人)",clause):
                roles.update(("resource_scheduling","medical_rescue"))
            else:
                return None  # Mixed or unclassified updates receive a full assessment.
    if "path_planning" in roles and len(roles)>2:return None
    return roles if len(roles)>1 else None


def revise_routes(previous, situation, refresh=None):
    """Keep individual receipts. Recheck only paths touched by this update."""
    old=previous.get("routes",{})
    receipts=dict(previous.get("route_receipts") or {})
    routes=dict(old)
    changed={}
    calls=[]
    answers={}
    current=[v for v in situation["facts"].values() if v["kind"]=="access" and v["version"]==situation["version"]]
    for name,before in old.items():
        receipt=receipts.get(name,before)
        if before.get("status")=="map_candidate":
            receipt=before
        if not receipt.get("steps"):continue
        origin=receipt.get("origin_label","")
        # Treat reopening as a dependency change too. Never restore a previously
        # withdrawn path without a new provider receipt.
        probes=[dict(f,status="封闭") for f in current]
        touched=affected_routes({name:receipt},{"facts":dict(enumerate(probes))},origin)[name]
        if touched==receipt:continue
        receipts[name]=receipt
        screened=affected_routes({name:receipt},situation,origin)[name]
        if screened.get("status")=="map_candidate" and before.get("status")=="map_candidate":
            routes[name]=screened
            if screened!=before:changed[name]="撤下受影响的备选路段"
            continue
        reason=screened.get("reason") or "通行状态已更新，等待重新核路"
        pending={k:v for k,v in receipt.items() if k not in ("steps","duration_s","distance_m","alternatives")}
        routes[name]=dict(pending,status="withheld",reason=reason)
        changed[name]=reason
        endpoint=affected_routes({name:{**receipt,"steps":[]}},situation,origin)[name]
        if endpoint.get("status")=="withheld":continue
        key=(receipt["origin"],receipt["destination"],receipt.get("mode") or "driving")
        def validate(p):
            if not isinstance(p,dict):return None
            check=route_evidence(key[0],dict(name=receipt["facility"],location=key[1]),dict(success=True,data=p))
            if check["status"]!="map_candidate" or not usable_geometry(p["steps"],key[0],key[1]):return None
            # A nameless detour cannot demonstrate that it avoids a reported road.
            if not any(s.get("road") for s in p["steps"]):return None
            candidate={**pending,"status":"map_candidate","steps":p["steps"],"distance_m":check["distance_m"],
                       "duration_s":check["duration_s"],"alternatives":[]}
            candidate=affected_routes({name:candidate},situation,origin)[name]
            return candidate if candidate["status"]=="map_candidate" else None
        saved=next((valid for p in receipt.get("alternatives",[]) if (valid:=validate(p))),None)
        if saved:
            routes[name]=receipts[name]=saved
            changed[name]=reason+f" 改用此前高德备选至{receipt['facility']}，{saved['distance_m']:g}米，现场待核。"
            continue
        if refresh is None:continue
        if key not in answers:
            start=perf_counter()
            try:response=refresh(origin=key[0],destination=key[1],mode=key[2],raw=True,refresh=True)
            except (OSError,ValueError,RuntimeError):response=None
            answers[key]=response
            calls.append(dict(tool="route_planning",source="api",success=isinstance(response,dict) and bool(response.get("steps")),
                              cached=False,seconds=round(perf_counter()-start,3)))
        response=answers[key]
        if not isinstance(response,dict):continue
        for p in [response,*(response.get("alternatives") or [])]:
            candidate=validate(p)
            if candidate:
                routes[name]=receipts[name]=candidate
                changed[name]=reason+f" 重新核路至{receipt['facility']}，高德候选 {candidate['distance_m']:g} 米，现场通行待核"
                break
    return routes,receipts,changed,calls


def dependent_roles(roles,changed,routes):
    for name in changed:
        kind=routes[name].get("kind")
        if kind=="hospital" or name=="伤员转运":roles.update(("medical_rescue","resource_scheduling"))
        elif kind=="ingress" or name=="救援进场":roles.update(("resource_scheduling","communication_support"))
        else:roles.add("evacuation_guidance")
    return roles


def route_changes_text(changed,routes):
    lines=[]
    for name,note in changed.items():
        route=routes[name]
        roads=list(dict.fromkeys(s["road"] for s in route.get("steps",[]) if s.get("road")))
        if roads:
            note+=" 本轮途经："+" → ".join(roads)+"。"
        lines.append(name+"："+note)
    return "\n".join(lines)
