"""Four chronological reports through the production graph, with repeatable provider receipts."""
import unittest
from types import SimpleNamespace
from unittest.mock import Mock, patch

from langchain_core.messages import AIMessage
from graph.graph import create_emergency_response_graph_v2
from graph.nodes import _agent_instances
from graph.state import create_initial_state
from incidents.search_scope import derive_scope, locate_damage_areas
from incidents.situation import derive
from incidents.report_input import parse_input


POINT="113.400000,23.100000"
SITE=dict(status="map_candidate",coordinates=POINT,label="演练大厦")


class IncidentSearchTests(unittest.TestCase):
    def exercise(self,reports,prior_hospitals=None):
        scenario="\n补充信息：".join(reports)
        info=parse_input(scenario)
        info.update(report_site=SITE,draft_only=True,location="演练大厦",workspace_city="广州市",
                    situation=derive(reports),prior_hospitals=prior_hospitals or {})
        calls=[]
        def tools_for(role):
            def tool(name):
                def invoke(params):
                    calls.append((role,name,params.copy()))
                    if name=="poi_search":
                        keyword=params["keywords"]
                        if keyword=="医院":
                            places=[("近邻医院","综合医院",900,"113.405,23.1")]
                            if params["radius"]>=6000:
                                places.append(("远端医院","综合医院",5400,"113.450,23.1"))
                        elif keyword=="消防救援站":places=[("演练消防救援站","公检法机构;消防机关",800,"113.402,23.100")]
                        elif keyword=="急救站":places=[("演练急救站","医疗保健服务;急救中心",500,"113.403,23.100")]
                        elif keyword=="加油站":places=[("目录样例加油站","加油站",450,"113.402,23.100")]
                        elif keyword=="储存区":places=[("邻近仓储点","仓储",200,"113.401,23.100")]
                        else:places=[]
                        return dict(pois=[dict(name=n,location=p,distance=d,type=t) for n,t,d,p in places])
                    if name=="route_planning":
                        return dict(distance=1200,duration=300,steps=[dict(polyline=params["origin"]+";"+params["destination"])])
                    return "测试接口回执"
                return SimpleNamespace(name=name,invoke=invoke)
            return [tool(n) for n in ("poi_search","facility_search","danger_zone_search","medical_resource_query",
                "time_query","route_planning","knowledge_search","weather_query","web_search")]
        model=Mock()
        model.invoke.return_value=AIMessage(content="优先联系现场负责人。\n建议前往五公里外的目录样例加油站。\n人员立即沿北楼梯下楼。")
        with (patch.dict(_agent_instances,clear=True),
              patch("Agent.base_agent.get_chat_model",return_value=model),
              patch("Agent.disaster_perception.get_model_for_agent",return_value=model),
              patch("Agent.base_agent.get_tools_for_agent",side_effect=tools_for),
              patch("Agent.disaster_perception._AmapTool"),
              patch("tools.amap_services.search_places",return_value=[
                  dict(name="新桥街区",city="广州市",location="113.47,23.16")])):
            state=create_emergency_response_graph_v2().invoke(create_initial_state(scenario,info))
        self.assertTrue(all(r["success"] for r in state["agent_results"].values()))
        self.assertEqual(model.invoke.call_count,9)
        return state,calls

    def test_floor_fire_adds_targeted_investigation_only_after_exposure(self):
        first="演练大厦八楼起火，大量人员被困。"
        initial,calls=self.exercise([first])
        self.assertEqual({p["keywords"] for _,n,p in calls if n=="poi_search"},{"医院","消防救援站","急救站"})
        self.assertFalse(any(n=="danger_zone_search" for _,n,_ in calls))
        self.assertIn("起火楼层",initial["final_output"])
        self.assertNotIn("加油站",initial["final_output"])
        self.assertNotIn("沿北楼梯",initial["final_output"])
        second,calls=self.exercise([first,"现场回报：相邻储存区受热。"])
        geo=[p for _,n,p in calls if n=="poi_search" and p["keywords"]=="储存区"]
        self.assertEqual([p["radius"] for p in geo],[500])
        self.assertTrue(any(r=="risk_assessment" and n=="knowledge_search" and "相邻储存区" in p["query"] for r,n,p in calls))
        self.assertIn("相邻储存区受热",second["final_output"])
        self.assertNotIn("避难所",[p["keywords"] for _,n,p in calls if n=="poi_search"])

    def test_quake_refusal_switches_route_and_new_district_gets_its_own_task(self):
        first="演练园区发生七级地震。"
        initial,calls=self.exercise([first])
        first_path=initial["agent_results"]["path_planning"]["data"]["routes"]["伤员转运"]
        facilities=initial["agent_results"]["path_planning"]["data"]["facilities"]
        self.assertIn(("fire_station","演练消防救援站"),[(p["kind"],p["name"]) for p in facilities])
        self.assertIn(("ems_station","演练急救站"),[(p["kind"],p["name"]) for p in facilities])
        self.assertEqual(first_path["facility"],"近邻医院")
        self.assertTrue(any(n=="poi_search" and p["keywords"]=="加油站" for _,n,p in calls))
        self.assertNotIn("目录样例加油站",initial["final_output"])
        self.assertIn("未清点",initial["final_output"])
        updated,calls=self.exercise([first,"近处医院拒收；新桥街区出现多处建筑受损。"],{2:first_path["facility"]})
        path=updated["agent_results"]["path_planning"]["data"]
        self.assertEqual(path["routes"]["伤员转运"]["facility"],"远端医院")
        self.assertEqual([p["radius"] for _,n,p in calls if n=="poi_search" and p["keywords"]=="医院"],[6000])
        self.assertIn("新桥街区",updated["final_output"])
        self.assertTrue(updated["agent_results"]["risk_assessment"]["data"]["damage_areas"][0]["coordinates"])
        self.assertIn("拒收",updated["final_output"])
        self.assertTrue(any(x.get("receiving_note") for x in path["facilities"] if x["name"]=="近邻医院"))

    def test_active_signals_can_be_cleared_and_questions_are_not_reports(self):
        fire=["楼层火灾","相邻加油站受热？","相邻储存区受热","相邻储存区受热情况已排除"]
        def scope(hazard,reports):
            return derive_scope(dict(type=hazard,situation=derive(reports)))
        self.assertFalse(scope("火灾",fire[:2])["leads"])
        self.assertFalse(scope("火灾",["大厦八楼起火，三公里外有一座加油站"])["leads"])
        self.assertFalse(scope("火灾",["大厦八楼起火且三公里外有加油站"])["leads"])
        self.assertFalse(scope("火灾",["楼层火灾","未发现相邻储存区受热"])["leads"])
        self.assertFalse(scope("火灾",fire)["leads"])
        self.assertTrue(scope("火灾",fire)["withdrawn"])
        q=scope("地震",["园区地震","近邻医院拒收；另一街区出现损伤","近邻医院恢复接诊"])
        self.assertFalse(q["refused"])
        lookup=Mock()
        self.assertFalse(locate_damage_areas(q,{"workspace_city":"广州市"},[],lookup)[0]["coordinates"])
        lookup.assert_not_called()

    def test_larger_reported_quake_changes_search_budget_not_an_impact_estimate(self):
        reports=["园区上报三级地震","震级修订为10.0"]
        def plan(items):
            return derive_scope({"type":"地震","situation":derive(items)})
        self.assertFalse(plan(reports[:1])["quake_catalog"])
        self.assertTrue(plan(reports)["quake_catalog"])
        self.assertGreater(max(plan(reports)["hazard_rings"]),5000)
        self.assertEqual(plan(reports)["hospital_rings"],plan(reports[:1])["hospital_rings"])

    def test_hospital_directory_class_does_not_make_a_health_station_a_replacement_hospital(self):
        from tools.observations import matches_destination
        self.assertFalse(matches_destination("伤员转运",dict(name="街道社区卫生服务站",type="医疗服务;综合医院",location=POINT)))
