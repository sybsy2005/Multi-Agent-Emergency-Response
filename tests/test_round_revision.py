import os
import tempfile
import unittest
from contextlib import ExitStack
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock, patch
from uuid import uuid4

from langchain_core.messages import AIMessage

from graph.nodes import _agent_instances
from incidents.situation import derive,affected_routes
from exercises import quake_run
from exercises.round_revision import revise_routes


class RevisionTest(unittest.TestCase):
    def test_raw_route_cache_and_explicit_refresh(self):
        from tools.langchain_tools import RoutePlanningTool
        from tools.amap_tool import AmapTool
        tool=RoutePlanningTool()
        cache={}
        def read(name,**params):return cache.get((name,tuple(sorted(params.items()))))
        def write(name,result,ttl,**params):cache[name,tuple(sorted(params.items()))]=result
        args=dict(origin="113.4,23.1",destination="113.41,23.1",mode="walking",raw=True)
        receipt={"success":True,"data":{"distance":900,"duration":500,"steps":[{"road":"开泰大道"}]}}
        with (patch.object(tool._tool,"api_key","test"),patch.object(AmapTool,"run",return_value=receipt) as api,
              patch("tools.langchain_tools._cache_get",side_effect=read),patch("tools.langchain_tools._cache_set",side_effect=write)):
            self.assertEqual(tool.invoke(args),receipt["data"])
            self.assertEqual(tool.invoke(args),receipt["data"])
            api.assert_called_once()
            tool.invoke({**args,"refresh":True})
            self.assertEqual(api.call_count,2)

    def test_affected_receipt_reopen_and_ambiguity(self):
        route=dict(kind="shelter",facility="西区避难点",origin="113.4,23.1",destination="113.41,23.1",
                   status="map_candidate",mode="walking",distance_m=1200,duration_s=600,
                   steps=[dict(road="科丰路辅路",polyline="113.4,23.1;113.41,23.1")])
        p={"routes":{"群众疏散":route}}
        reports=["科丰路辅路损坏了"]
        facts=derive(reports)
        self.assertEqual(facts["facts"]["access/科丰路辅路"]["status"],"受损待核")
        refresh=Mock(return_value=None)
        closed,receipts,_,calls=revise_routes(p,facts,refresh)
        self.assertEqual(closed["群众疏散"]["status"],"withheld")
        self.assertNotIn("steps",closed["群众疏散"])
        self.assertEqual(len(calls),1)
        refresh.return_value=dict(distance=1200,duration=600,steps=route["steps"])
        reopened=revise_routes({"routes":closed,"route_receipts":receipts},derive(reports+["科丰路辅路恢复通行"]),refresh)[0]
        self.assertEqual(reopened["群众疏散"]["status"],"map_candidate")
        self.assertEqual(refresh.call_count,2)
        self.assertEqual(affected_routes(p["routes"],derive(["科丰路已封闭"]),"")["群众疏散"],route)
        self.assertEqual(affected_routes(p["routes"],derive(["科丰路辅路是否封闭？"]),"")["群众疏散"],route)

    def test_first_report_revision_and_commander_retry_through_web_worker(self):
        site={"coordinates":"113.4,23.1","label":"金发科技园"}
        prompts=Path(__file__).resolve().parents[1]/"Agent"/"prompts"
        names={(prompts/f"agent_{n}.txt").read_text(encoding="utf-8"):n for n in quake_run.NAMES}
        model=Mock()
        calls=[];roles=[];inputs=[];round_key="";fail=False
        def reply(messages):
            role=names[messages[0].content]
            roles.append(role);inputs.append(messages[-1].content)
            if role=="path_planning":
                early=quake_run.map_progress("tester",round_key,0)
                self.assertTrue(early["map_ready"])
                self.assertFalse(any(r["role"]=="path_planning" for r in early["agents"]))
            if role=="supervisor" and fail:raise RuntimeError("测试总指挥失败")
            return AIMessage(content=role+"岗位意见。请核实接应位置。")
        model.invoke.side_effect=reply
        def tool(name,**p):
            calls.append(name)
            if name=="poi_search":
                pois={"医院":("园区医院","综合医院","113.405,23.1"),"避难所":("避难场所","避难所","113.41,23.1")}
                place=pois.get(p["keywords"])
                return dict(pois=[dict(name=place[0],type=place[1],location=place[2],distance=900)] if place else [])
            if name=="route_planning":
                return dict(distance=900,duration=400,steps=[dict(road="开泰大道" if p["mode"]=="walking" else "科丰路",
                            polyline=p["origin"]+";"+p["destination"])])
            return "测试工具回执"
        def tools_for(role):
            return [SimpleNamespace(name=n,invoke=lambda p,n=n:tool(n,**p)) for n in
                    ("poi_search","route_planning","knowledge_search","web_search","weather_query","time_query")]
        with tempfile.TemporaryDirectory() as tmp, ExitStack() as stack:
            stack.enter_context(patch.dict(os.environ,EMERGENCY_KB_DIR=tmp))
            stack.enter_context(patch.dict(_agent_instances,clear=True))
            stack.enter_context(patch("Agent.base_agent.get_chat_model",return_value=model))
            stack.enter_context(patch("Agent.disaster_perception.get_model_for_agent",return_value=model))
            stack.enter_context(patch("Agent.base_agent.get_tools_for_agent",side_effect=tools_for))
            stack.enter_context(patch("Agent.disaster_perception._AmapTool"))
            stack.enter_context(patch.object(quake_run,"_start",side_effect=lambda key,kind:{"id":key}))
            refreshed=stack.enter_context(patch("tools.langchain_tools.RoutePlanningTool.invoke",
                 side_effect=lambda p:dict(distance=1100,duration=500,steps=[dict(road="替代路",polyline=p["origin"]+";"+p["destination"])])))
            def report(message,previous="",**extra):
                nonlocal round_key
                roles.clear();calls.clear()
                round_key=quake_run.launch_map("tester",dict(city="广州市",request_id=uuid4().hex,message=message,
                                                          previous=previous,**extra),0)["id"]
                return quake_run.execute(round_key)
            first=report("金发科技园发生七级地震",confirmed_site=site)
            self.assertEqual(first["status"],"completed")
            self.assertCountEqual(roles,quake_run.NAMES)
            fail=True
            second=report("开泰大道已封闭",first["id"])
            self.assertEqual(second["status"],"partial")
            self.assertCountEqual(roles,["path_planning","evacuation_guidance","supervisor"])
            self.assertEqual(calls,[])
            refreshed.assert_called_once()
            path=second["agents"]["path_planning"]
            self.assertEqual(path["routes"]["群众疏散"]["steps"][0]["road"],"替代路")
            self.assertEqual(path["facilities"],first["agents"]["path_planning"]["facilities"])
            self.assertEqual(second["agents"]["medical_rescue"]["inherited_from"],first["id"])
            self.assertIn("重新核路",path["output"])
            fail=False
            third=report("重试总指挥",second["id"])
            self.assertEqual(third["status"],"completed")
            self.assertEqual(roles,["supervisor"])
            self.assertEqual(calls,[])
            self.assertEqual(third["agents"]["medical_rescue"]["inherited_from"],first["id"])
            for specialist in set(quake_run.NAMES)-{"supervisor"}:
                self.assertIn(specialist+"岗位意见",inputs[-1])
            last=report("开泰大道已封闭；园区厂房倒塌且新增火情",third["id"])
            self.assertEqual(last["status"],"completed")
            self.assertCountEqual(roles,quake_run.NAMES)
