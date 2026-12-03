import unittest
from types import SimpleNamespace

from Agent.quake_evidence import advice_only, lookup_workday_reference, publish
from incidents.situation import affected_routes, derive
from tools.observations import matches_destination, nearby_facilities, route_evidence


class EarthquakeEvidenceTests(unittest.TestCase):
    def test_gate_register_requires_a_dated_single_site_match(self):
        hits=[]
        agent=SimpleNamespace(_report_run={"queries":[]})
        agent.call_tool=lambda *args,**kwargs: agent._report_run["queries"].append({"hits":list(hits)})
        info={"report_site":{"label":"某创新园 · 科丰路39号","status":"map_candidate","poi_id":"P1"}}
        hits.append({"source":"门禁月报","locator":"第3行","content":"其他园区 2026年10月：园区工作日同班次去重门禁记录170至195人"})
        self.assertIsNone(lookup_workday_reference(agent, info))
        hits.append({"source":"园区门禁月报","locator":"第5行","content":"某创新园 科丰路39号 2026年10月：园区工作日同班次去重门禁记录170至195人"})
        ref=lookup_workday_reference(agent,info)
        self.assertEqual((ref["low"],ref["high"],ref["locator"]),(170,195,"第5行"))
        hits.append({**hits[-1],"content":hits[-1]["content"].replace("195","250")})
        self.assertIsNone(lookup_workday_reference(agent,info))

    def test_workday_basis_and_resource_scenarios_are_separate(self):
        reports = ["园区工作日同班次排班200人；园区工作日同班次历史出勤率80%至90%；"
                   "园区工作日同班次另计去重访客10至20人。按工作日在场估算的供水保障比例50%；"
                   "每人每日饮水定额3升；供水保障时长2天。待转移86人；每车可载20人。"
                   "待转运伤员5人；每辆救护车单趟核定可转运2人。"]
        data = derive(reports)
        values = {e["code"]:(e["low"],e["high"]) for e in data["estimates"]}
        self.assertEqual(values["workday_shift"], (170, 200))
        self.assertEqual(values["workday_water"], (510, 600))
        self.assertEqual(values["evac_trips"], (5, 5))
        self.assertEqual(values["medical_trips"], (3, 3))
        for e in data["estimates"]:
            self.assertTrue(all(s["version"] == 1 and s["quote"] for s in e["sources"]))
        revised = derive([*reports, "园区工作日同班次历史出勤率已撤回"])
        self.assertFalse(any(e["code"].startswith("workday") for e in revised["estimates"]))

    def test_census_and_earthquake_alone_do_not_establish_trapped_or_dead_counts(self):
        info = derive(["金发科技园区发生七级地震。评估区面积1.5平方公里，评估区人口密度800人/平方公里。"])
        self.assertEqual([(e["code"],e["low"]) for e in info["estimates"]], [("exposure",1200)])
        no_baseline = derive(["工作日。集团员工5000人。网传园区工作日去重门禁记录800人。"])
        self.assertFalse(no_baseline["estimates"])
        text = "1. 园区核心区80–120人被困\n全域二百五十人被困\n死亡5至10人\n先核对门岗和集合点名单。"
        self.assertEqual(advice_only(text)[0], "先核对门岗和集合点名单。")

    def test_area_density_needs_matching_period_and_explicit_service_ratio(self):
        reports=["评估区面积1.5平方公里，评估区工作日昼间人口密度800人/平方公里。",
                 "按评估区昼间暴露估算的供水保障比例25%；每人每日饮水定额2升；供水保障时长2天。"]
        estimates={e["code"]:e for e in derive(reports)["estimates"]}
        self.assertEqual(estimates["day_exposure"]["low"], 1200)
        self.assertEqual(estimates["day_exposure_water"]["high"], 1200)
        self.assertEqual({s["version"] for s in estimates["day_exposure_water"]["sources"]},{1,2})
        old_period=derive([reports[0].replace("工作日昼间",""),reports[1]])
        self.assertNotIn("day_exposure_water",[e["code"] for e in old_period["estimates"]])

    def test_poi_distance_and_purpose(self):
        p=dict(name="某加油站", location="113.3,23.1", type="汽车服务;加油站",distance="390")
        self.assertEqual(len(nearby_facilities("油气设施",[p,p],5000)), 1)
        for value in ("nan","-2",None,"7000","不详"):
            self.assertFalse(nearby_facilities("油气设施",[{**p,"distance":value}],5000))
        self.assertFalse(nearby_facilities("化工厂",[{**p,"name":"某化工有限公司","type":"商务写字楼"}],5000))
        self.assertFalse(matches_destination("伤员转运",{**p,"name":"某社区颐康服务站","type":"生活服务"}))
        self.assertTrue(matches_destination("伤员转运",{**p,"name":"启石医院","type":"医疗保健服务;综合医院"}))

    def test_medical_report_cannot_rebind_mileage_and_closed_route_is_not_republished(self):
        route=route_evidence("113.462122,23.152444",{"name":"启石医院","location":"113.463881,23.161753"},
                             {"success":True,"data":{"distance":5391,"duration":635,"steps":[{"road":"科丰路"}]}})
        route.update(mode="driving",steps=[{"road":"科丰路"}])
        def report(routes):
            state={"disaster_info":{"type":"地震","situation":derive(["园区发生七级地震"])},
                   "agent_results":{"path_planning":{"data":{"routes":routes}}}}
            result=SimpleNamespace(data={},output="伤员转运：岭南医院5391米635秒。\n先核实接诊条件。")
            return publish("medical_rescue",state,result)
        first=report({"伤员转运":route})
        self.assertNotIn("岭南",first)
        self.assertIn("启石医院",first)
        self.assertIn("5391 米 / 635 秒",first)
        self.assertIn("科丰路",first)
        closed=affected_routes({"伤员转运":route},derive(["原接应入口现已封闭。"]),"")
        second=report(closed)
        self.assertNotIn("5391",second)
        self.assertNotIn("科丰路",second)
        self.assertIn("封闭",second)
