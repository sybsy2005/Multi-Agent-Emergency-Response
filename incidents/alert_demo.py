"""Exercise the actual DB/desk and agent worker, with a silent localhost model endpoint."""
from concurrent.futures import ThreadPoolExecutor
import asyncio
from contextlib import closing, contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Event, Thread
from time import perf_counter
from uuid import uuid4

from incidents import alerts, dispatch, reassessment, store
from incidents.cli import flood_messages
from incidents.dispatch_cli import dump,enroll


@contextmanager
def unresponsive_model():
    from langchain_ollama import ChatOllama
    from model.factory import DEFAULT_CHAT_MODEL
    entered,stop=Event(),Event()
    class Silent(BaseHTTPRequestHandler):
        def do_POST(self):
            self.rfile.read(int(self.headers.get("content-length",0)))
            entered.set()
            stop.wait(15)
        def log_message(self,*_):
            pass
    with ThreadingHTTPServer(("127.0.0.1",0),Silent) as server:
        thread=Thread(target=server.serve_forever,daemon=True)
        thread.start()
        try:
            def model():
                return ChatOllama(model=DEFAULT_CHAT_MODEL,base_url=f"http://127.0.0.1:{server.server_port}",
                                  client_kwargs={"trust_env":False,"timeout":12})
            yield model,entered
        finally:
            stop.set();server.shutdown();thread.join(3)


def demo(out=None):
    key=store.create("演练县洪水内涝 · 紧急变化","洪水","东片区",exercise=True)
    teams=["现场一队","现场二队"]
    tokens=enroll(key,"值班指挥员",teams,"演练救援车01")
    c,t1,t2=[tokens[n] for n in ["值班指挥员",*teams]]
    first,verified,late=flood_messages()
    store.submit(key,**first)
    subject_order,control=uuid4(),uuid4()
    dispatch.issue(c,subject_order,teams,"演练救援车01","东侧集结，东桥疑似封路，原地待命。",
                   roads=[("东片区","东桥")],mission="evacuation")
    dispatch.issue(c,control,[teams[0]],"演练救援车01","北片联络资料整理，无东桥依赖。",
                   roads=[("东片区","北路")],mission="access")
    for token in (t1,t2):
        dispatch.receive(token,subject_order)
        dispatch.acknowledge(token,subject_order,1)
    assert dispatch.reserve(t2,subject_order,1,uuid4())["granted"]
    def watch(ready):
        with closing(alerts.watch_desk(c,timeout=40)) as stream:
            for rows in stream:
                ready.set()
                if any(r["report_seq"]==2 for r in rows):
                    return perf_counter(),rows
        raise TimeoutError("指挥台监听到期")

    attempts=[]
    with unresponsive_model() as (silent,entered),ThreadPoolExecutor(max_workers=2) as pool:
        def choose(job):
            return (silent(),3.0) if job["agent"]=="path_planning" else (None,120)
        ready=Event()
        observer=pool.submit(watch,ready)
        if not ready.wait(10):
            raise RuntimeError("指挥台监听未就绪")
        first_worker=pool.submit(asyncio.run,reassessment.run_one(c,timeout=120,model_for=choose))
        if not entered.wait(25):
            raise RuntimeError("路径研判未进入本机超时故障端点")
        start=perf_counter()
        store.submit(key,**verified)
        returned=perf_counter()
        detected,rows=observer.result(timeout=8)
        assert not first_worker.done(), "发现提醒时，模型本应仍在等待"
        assert {str(r["order_id"]) for r in rows}=={str(subject_order)}
        alert=rows[0]["id"]
        dispatch.revise(c,subject_order,1,"避开东桥，西侧备选点待现场核验，确认前待命。","现场确认东桥封闭",2)
        dispatch.receive(t1,subject_order);dispatch.acknowledge(t1,subject_order,2)
        before=dispatch.board(c,subject_order)["urgent"]
        second=next(r for r in before if r["team"]==teams[1])
        assert (second["signed_version"],second["current_version"],second["held_vehicle"])==(1,2,"演练救援车01")
        assert second["offered_at"] is None
        offered=alerts.receipt(t2,alert)
        confirmed=alerts.receipt(t2,alert,ack=True)
        store.submit(key,**late)
        # Repeat the original report; neither retry nor old observation should enqueue new work.
        assert store.submit(key,**verified)["duplicate"]
        attempts.append(first_worker.result(timeout=12))
        assert attempts[0]["outcome"]=="timeout" and not attempts[0]["published"]
        asyncio.run(reassessment.worker(c,timeout=120,drain=True,model_for=choose,on_result=attempts.append))
    final=dispatch.board(c,subject_order)
    active_jobs=[j for j in reassessment.jobs(c) if j["report_seq"]==2 and j["directive_version"]==2]
    roles={j["agent"]:j["status"] for j in active_jobs}
    assert roles.keys()=={"path_planning","resource_scheduling","evacuation_guidance","supervisor"}
    assert roles["path_planning"]=="timeout" and all(s=="done" for r,s in roles.items() if r!="path_planning"), roles
    assert not dispatch.board(c,control)["urgent"]
    assert confirmed["ack_at"] and final["teams"][teams[1]]["acknowledged"]==1
    timing=dict(submit_to_board_ms=round((detected-start)*1000,2),
                submit_return_ms=round((returned-start)*1000,2),
                board_minus_submit_return_ms=round((detected-returned)*1000,2))
    proof=dict(incident_id=key,affected_order=subject_order,unaffected_order=control,timing=timing,
               timeout_in_flight_at_detection=True,timeout_injection="silent localhost /api/chat; 3 s deadline; path_planning only",
               alert_before_team_poll=second,team_received=offered,team_confirmed=confirmed,final=final,
               jobs=active_jobs,attempts=attempts,all_jobs=reassessment.jobs(c))
    print(f"核实提交至指挥台发现：{timing['submit_to_board_ms']} ms；影响 1 / 2 个任务。")
    print(f"现场二队：{confirmed['held_vehicle']}，已确认封路提醒；指令仍签收 v1，现行 v2。")
    for j in active_jobs:
        print(j["agent"],j["status"],j["result"])
    if out:
        dest=Path(out)/key;dest.mkdir(parents=True)
        (dest/"变化提醒实测.json").write_text(dump(proof),encoding="utf-8")
        print(dest.resolve())
    return proof
