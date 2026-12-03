"""Durable, on-demand specialist work. No DB locks are held during inference."""
import asyncio
import json
import math
import time
from uuid import uuid4

from incidents import alerts, dispatch, store


def claim(token, deadline):
    if not math.isfinite(deadline) or not 0 < deadline <= 600:
        raise ValueError("模型截止时间须在 0 至 600 秒之间。")
    with store.connect() as db:
        a=dispatch.actor(db,token,"commander")
        job=db.execute("""SELECT j.*,u.order_id,u.area,u.road,u.report_seq,u.fact,u.mission
            FROM incident_ops.review_job j JOIN incident_ops.urgent u ON u.id=j.alert_id
            WHERE u.incident_id=%s AND u.active AND
              (j.status='queued' OR (j.status='running' AND j.lease_until<clock_timestamp()))
              AND NOT EXISTS (SELECT 1 FROM incident_ops.review_job d WHERE d.alert_id=j.alert_id
                AND d.directive_version=j.directive_version AND d.status IN ('queued','running')
                AND ((j.agent<>'path_planning' AND d.agent='path_planning') OR
                     (j.agent='supervisor' AND d.agent<>'supervisor')))
            ORDER BY u.created_at,j.priority FOR UPDATE OF j SKIP LOCKED LIMIT 1""",(a["incident_id"],)).fetchone()
        if not job:
            return None
        attempt=uuid4()
        db.execute("""UPDATE incident_ops.review_job SET status='running',started_at=clock_timestamp(),
            attempt=%s,lease_until=clock_timestamp()+(%s * interval '1 second')
            WHERE alert_id=%s AND directive_version=%s AND agent=%s""",
            (attempt,deadline+60,job["alert_id"],job["directive_version"],job["agent"]))
        job["attempt"]=attempt
        job["directive"]=db.execute("""SELECT body FROM incident_ops.directive WHERE order_id=%s AND version=%s""",
                                    (job["order_id"],job["directive_version"])).fetchone()["body"]
        job["teams"]=[{k:r[k] for k in ("team","held_vehicle","signed_version","priority")}
                      for r in alerts.desk_rows(db,a,job["order_id"]) if r["id"]==job["alert_id"]]
        job["upstream"]=db.execute("""SELECT agent,status,result FROM incident_ops.review_job WHERE alert_id=%s
               AND directive_version=%s AND status IN ('done','timeout','failed') ORDER BY priority""",
               (job["alert_id"],job["directive_version"])).fetchall()
        return job


def finish(token,job,status,result):
    with store.connect() as db:
        a=dispatch.actor(db,token,"commander")
        # Invalidation and lease takeover revoke the attempt's right to publish.
        return bool(db.execute("""UPDATE incident_ops.review_job j SET status=%s,result=%s,finished_at=clock_timestamp()
            FROM incident_ops.urgent u WHERE u.id=j.alert_id AND u.incident_id=%s AND u.active
              AND j.alert_id=%s AND j.directive_version=%s AND j.agent=%s AND j.attempt=%s AND j.status='running'
              AND j.directive_version=(SELECT max(version) FROM incident_ops.directive WHERE order_id=u.order_id)
            RETURNING 1""",(status,result,a["incident_id"],job["alert_id"],job["directive_version"],
                             job["agent"],job["attempt"])).fetchone())


async def consult(job, model_override=None):
    from graph.nodes import get_agent_instance
    from Agent.evidence_report import CHECKS
    from langchain_core.messages import HumanMessage, SystemMessage
    from model.factory import refresh_models
    refresh_models()
    agent=get_agent_instance(job["agent"])
    checks=CHECKS[job["agent"]]
    context={k:job[k] for k in ("area","road","report_seq","fact","mission","directive","teams","upstream")}
    question=(json.dumps(context,ensure_ascii=False,default=str)
              +"\n仅就这次变化选择一项最优先的人工核验动作。只输出一个编号，不要重复报告。\n"
              +"\n".join(f"{i+1}. {text}" for i,text in enumerate(checks)))
    model=model_override if model_override is not None else agent.model
    response=await model.ainvoke([SystemMessage(content=agent.prompt_text),HumanMessage(content=question)])
    answer=str(response.content).strip().rstrip("。.")
    meta = response.response_metadata
    if meta.get("done_reason", meta.get("finish_reason"))=="length" or answer not in [str(i+1) for i in range(len(checks))]:
        raise ValueError("无有效优先级编号")
    degraded=[x["agent"] for x in job["upstream"] if x["status"]!="done"]
    return ("建议，未派单："+checks[int(answer)-1]
            + ("；缺少岗位结果："+"、".join(degraded) if degraded else ""))


async def run_one(token, *, timeout=120, model_for=None):
    job=claim(token,timeout)
    if not job:
        return None
    start=time.perf_counter()
    try:
        model,limit=model_for(job) if model_for else (None,timeout)
        result=await asyncio.wait_for(consult(job,model),timeout=min(limit,timeout))
        status="done"
    except TimeoutError:
        status,result="timeout","模型超时；该岗位结论缺失，保留现场证据并转人工。"
    except Exception as exc:
        status,result="failed",f"研判失败（{type(exc).__name__}）；转人工核验。"
    applied=finish(token,job,status,result)
    return dict(agent=job["agent"],report_seq=job["report_seq"],directive_version=job["directive_version"],
                outcome=status,published=applied,seconds=round(time.perf_counter()-start,3),result=result)


async def worker(token, *, timeout=120, drain=False, model_for=None, on_result=None):
    # The cached model's async HTTP client and all its real calls share one event loop.
    while True:
        result=await run_one(token,timeout=timeout,model_for=model_for)
        if result:
            if on_result:
                on_result(result)
        elif drain:
            return
        else:
            await asyncio.sleep(0.5)


def jobs(token):
    with store.connect() as db:
        a=dispatch.actor(db,token,"commander")
        return db.execute("""SELECT u.order_id,u.road,u.report_seq,u.fact_version,j.directive_version,j.agent,
                  j.reason,j.status,j.result,j.started_at,j.finished_at FROM incident_ops.review_job j
                  JOIN incident_ops.urgent u ON u.id=j.alert_id WHERE u.incident_id=%s
                  ORDER BY u.created_at,j.directive_version,j.priority""",(a["incident_id"],)).fetchall()


def retry(token,alert_id,version,agent):
    """Explicit retry after a timeout; recompute the aggregate that reported it missing."""
    with store.connect() as db:
        a=dispatch.actor(db,token,"commander")
        row=db.execute("SELECT order_id FROM incident_ops.urgent WHERE id=%s AND incident_id=%s AND active",
                       (alert_id,a["incident_id"])).fetchone()
        if not row:
            raise ValueError("提醒不存在或已过期。")
        dispatch.order_for(db,a,row["order_id"])
        if dispatch.latest(db,row["order_id"])["version"]!=version:
            raise ValueError("指令版本已更新。")
        reset="""UPDATE incident_ops.review_job SET status='queued',attempt=NULL,lease_until=NULL,
                 started_at=NULL,finished_at=NULL,result=NULL WHERE alert_id=%s AND directive_version=%s AND agent=%s"""
        if not db.execute(reset+" AND status IN ('failed','timeout') RETURNING 1",
                          (alert_id,version,agent)).fetchone():
            raise ValueError("只可重试当前版本已失败或超时的岗位。")
        if agent=="path_planning":
            db.execute("""UPDATE incident_ops.review_job SET status='queued',attempt=NULL,lease_until=NULL,
                       started_at=NULL,finished_at=NULL,result=NULL WHERE alert_id=%s AND directive_version=%s
                       AND agent<>'path_planning' AND status<>'stale'""",(alert_id,version))
        elif agent!="supervisor":
            db.execute(reset+" AND status<>'stale'",(alert_id,version,"supervisor"))
