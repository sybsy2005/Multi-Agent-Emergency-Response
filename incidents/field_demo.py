"""Reproducible transfer drill with real SQLite, HTTP, PostgreSQL and an independent CSV fixture."""
from contextlib import redirect_stdout
from io import StringIO
import json
from pathlib import Path
import subprocess
import sys
from threading import Event
from uuid import uuid4

import requests
from incidents import dispatch,field_device as device,placement_cli,transfers
from incidents.dispatch_cli import credential_path,enroll
from incidents.field_cli import display,dump
from incidents.field_http import gateway

ROOT=Path(__file__).resolve().parents[1]


def offline_cli(*args):
    script="""import sys
def offline(event,args):
    if event.startswith('socket.'):
        raise RuntimeError('offline field client attempted network access')
sys.addaudithook(offline)
from incidents.field_cli import main
main(sys.argv[1:])"""
    proc=subprocess.run([sys.executable,"-X","utf8","-c",script,*map(str,args)],cwd=ROOT,
                        check=True,capture_output=True,encoding="utf-8")
    return json.loads(proc.stdout)


def demo(out):
    with redirect_stdout(StringIO()):
        plan=placement_cli.demo()
    key,pid=plan["incident_id"],plan["id"]
    team="现场二队"
    tokens=enroll(key,"值班指挥员",[team],"演练转运车")
    c,t=tokens["值班指挥员"],tokens[team]
    order=uuid4()
    dispatch.issue(c,order,[team],"演练转运车","东桥封闭，集合点待命，核对转移名册。",evidence=2)
    dispatch.receive(t,order);dispatch.acknowledge(t,order,1)
    dispatch.revise(c,order,1,"按已核实的演练西堤路线向社区中心转移，按人登记交接。","安置点36个预留名额",evidence=2)
    dispatch.receive(t,order);dispatch.acknowledge(t,order,2)
    def ref(i): return f"YL-{i:03d}"
    people=[dict(person=ref(i),site="COMM" if i<=36 else None,team=team if i<=36 else None) for i in range(1,79)]
    transfers.bind(c,pid,order,people)
    department=transfers.authorize_source(c,pid,"COMM","演练民政安置联络组")
    # Keep the scoped test credential in the user's local exercise profile only.
    credential_path(key).with_suffix(".COMM.source").write_text(department,encoding="utf-8")
    path=ROOT/".incident-local"/key/"二队.sqlite3"
    dest=Path(out)/key;dest.mkdir(parents=True,exist_ok=False)
    with gateway() as url:
        snap=device.cache(path,url,t,pid)
    ids=offline_cli("record",path,"--observed-at","2026-11-26T09:45:00+08:00","--people",*[ref(i) for i in range(1,35)])
    restarted=offline_cli("status",path)
    assert len(set(ids))==34 and restarted["pending"]==34 and len(snap["people"])==36
    try:
        device.sync(path,url,t)
    except requests.ConnectionError:
        pass
    else:
        raise AssertionError("已停用的网关不应接收消息")
    before=transfers.reconcile(c,pid)
    assert before["team_records"]==0
    # While the team is offline, a newer directive is issued. Supplementing v2
    # evidence must not acknowledge v3 on their behalf.
    dispatch.revise(c,order,2,"社区中心逐人对账，余下人员继续待协调。","恢复对账")
    drop=Event();drop.set()
    with gateway(drop_ack=drop) as restored:
        try:
            device.sync(path,restored,t)
        except requests.ConnectionError:
            pass
        else:
            raise AssertionError("故障注入应丢失首个服务端回包")
        interrupted=device.status(path)
        persisted=transfers.reconcile(c,pid)
        assert persisted["team_records"]==34 and interrupted["pending"]==34
        retry=device.sync(path,restored,t)
        replay=device.sync(path,restored,t,resend=True)
        assert retry==replay==dict(uploaded=34,new=0,duplicates=34,old_version=34)
        before_import=transfers.reconcile(c,pid)
        assert before_import["confirmed_at_target"]==0 and before_import["transferred_people"]==34
        # This source file is independent of all field receipts; only the exercise UUID is bound here.
        fixture=ROOT/"examples/field/社区中心接收登记-演练.csv"
        data=fixture.read_bytes().replace(b"{exercise_incident}",key.encode("ascii"))
        (dest/"社区中心接收登记-演练.csv").write_bytes(data)
        first=device.remote(restored,"/department/arrivals",department,data)
        again=device.remote(restored,"/department/arrivals",department,data)
        assert first["new"]==33 and again["new"]==0 and again["duplicates"]==33
    final=transfers.reconcile(c,pid)
    groups=final["groups"]
    assert groups["team_only"]==[ref(i) for i in (32,33,34)] and groups["no_evidence"]==[ref(36)]
    assert groups["site_only"]==[ref(35)] and len(groups["matched"])==31
    assert len(groups["unallocated"])==42 and final["confirmed_at_target"]==32
    board=dispatch.board(c,order)
    assert board["teams"][team]["acknowledged"]==2 and board["version"]==3
    evidence=dict(plan_id=pid,incident_id=key,order_id=order,exercise=True,offline_device=str(path),
                  cached_people=len(snap["people"]),persisted_local_ids=ids,reopened_pending=restarted["pending"],
                  server_before_sync=before["team_records"],server_after_lost_ack=persisted["team_records"],
                  local_pending_after_lost_ack=interrupted["pending"],retry=retry,second_replay=replay,
                  final_pending=device.status(path)["pending"],confirmed_before_department=before_import["confirmed_at_target"],
                  import_first=first,import_replay=again,task_version=board["version"],team_signed=board["teams"][team]["acknowledged"])
    for name,data in (("断网恢复实测.json",evidence),("逐人到达对账.json",final)):
        (dest/name).write_text(dump(data),encoding="utf-8")
    summary=display(final)
    (dest/"对账结果.txt").write_text(summary+"\n",encoding="utf-8")
    trace=[
        "# 东桥封路演练 · 断网补传与接收登记对账", "",
        "二队缓存 v2 的任务、已核实绕行路线和本队 36 人名册。演练网关随后关闭。独立进程禁止联网，记录回执后退出；另一进程重新打开同一 SQLite 文件。",
        "", "| 验证点 | 二队待传 | 中心队伍回执 | 到计划安置点确认 |",
        "|---|---:|---:|---:|", "| 离线记录并重启 | 34 | 0 | 0 |",
        "| 恢复后服务端提交成功，模拟回包丢失 | 34 | 34 | 0 |",
        "| 重传原编号，收到服务器确认 | 0 | 34 | 0 |",
        "| 再次重传已同步回执 | 0 | 34 | 0 |",
        "| 导入社区中心独立演练登记文件 | 0 | 34 | 32 |",
        "| 重导同一文件 | 0 | 34 | 32 |", "",
        "部门导入 33 条不同登记编号，YL-012 有两次登记。重复文件新增 0 条。"
        "两轮队伍重传均为 0 条新增。v2 的补传没有代签断网期间发布的 v3。", "",
        "## 逐类核对", "", *summary.splitlines(), "",
        "[逐人证据和来源编号](逐人到达对账.json) · [设备与服务器回执统计](断网恢复实测.json) · [部门侧模拟接收登记](社区中心接收登记-演练.csv)"]
    (dest/"演练对账.md").write_text("\n".join(trace)+"\n",encoding="utf-8")
    print(summary)
    print(f"断网落盘 {len(ids)} 条；丢失回包后重传两轮，新增均为 0；设备待传 {evidence['final_pending']} 条。")
    print(dest.resolve())
