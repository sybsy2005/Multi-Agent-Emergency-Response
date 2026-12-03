import unittest
from types import SimpleNamespace

from Agent.evidence_report import track_evidence
from incidents.situation import derive
from tools.assessment_routes import hazard_markers, plan_routes, route_conflicts
from webconsole.map_services import validate_options


def poi(name, x, kind):
    return dict(id=name,name=name,type=kind,location=f"113.{x},23.000000",distance="400")


class AssessmentMapTests(unittest.TestCase):
    start="113.000000,23.000000"
    second="113.001000,23.000000"
    places={"医院":[poi("接收医院","010000","综合医院")],
            "避难所":[poi("正式避难场所","020000","紧急避难场所")],
            "公园":[poi("园林公园","030000","风景名胜;公园广场;公园")],
            "广场":[poi("商业广场","040000","商务楼宇"),poi("城市广场","050000","风景名胜;公园广场;城市广场")]}

    def tools(self, tool, **kwargs):
        if tool=="poi_search":
            return {"success":True,"data":{"pois":self.places[kwargs["keywords"]]}}
        self.assertEqual(tool,"route_planning")
        return {"success":True,"data":{"distance":420,"duration":320,
                "steps":[{"polyline":kwargs["origin"]+";"+kwargs["destination"]}]}}

    def info(self, *reports):
        return dict(report_site={"label":"园区","coordinates":self.start},rescue_origin_coordinates=self.start,
                    pickup_label="东门",situation=derive(reports))

    def test_different_destinations_and_named_exits_with_real_ingress(self):
        info=self.info()
        info.update(team_origin_coordinates="113.008000,23.000000",
                    evacuation_exits=[{"label":"东门","coordinates":self.start},{"label":"西门","coordinates":self.second}])
        routes,places=plan_routes(self.tools,info,self.start,detail=lambda k:{"entrance":"113.031000,23.000000"} if k=="园林公园" else {})
        self.assertEqual(routes["群众疏散"]["origin"],self.start)
        self.assertEqual(routes["临时集结"]["origin"],self.second)
        self.assertEqual(routes["临时集结"]["destination"],"113.031000,23.000000")
        self.assertNotEqual(routes["临时集结"]["destination"],routes["临时集结"]["facility_coordinates"])
        self.assertEqual(routes["救援进场"]["destination"],self.start)
        self.assertTrue(any(n["kind"]=="gate" and "救援进场" in n["routes"] for n in route_conflicts(routes,[])))
        self.assertNotIn("商业广场",[p["name"] for p in places])
        self.assertIn("城市广场",[p["name"] for p in places])

    def test_closure_only_withholds_affected_departure_and_no_park_centroid_fallback(self):
        info=self.info("东门现已封闭")
        info["evacuation_exits"]=[{"label":"东门","coordinates":self.start},{"label":"西门","coordinates":self.second}]
        routes,_=plan_routes(self.tools,info,self.start,detail=lambda k:None)
        self.assertEqual(routes["群众疏散"]["origin"],self.second)
        self.assertEqual(routes["伤员转运"]["status"],"withheld")
        self.assertNotIn("steps",routes["伤员转运"])
        self.assertEqual(routes["临时集结"]["status"],"unknown")
        self.assertEqual(routes["救援进场"]["status"],"unknown")

    def test_shared_geometry_and_hazard_status(self):
        def path(end):
            return dict(status="map_candidate",origin=self.start,destination=end,
                        steps=[{"polyline":self.start+";"+self.second+";"+end}])
        p=poi("测试加油站","001000","汽车服务;加油站")
        hazards=hazard_markers({"油气设施":[p]},derive(["现场上报测试加油站发生泄漏"]),self.start)
        self.assertTrue(hazards[0]["abnormal_reported"])
        cleared=hazard_markers({"油气设施":[p]},derive(["测试加油站未发现泄漏"]),self.start)
        self.assertFalse(cleared[0]["abnormal_reported"])
        notes=route_conflicts({"群众疏散":path("113.002000,23.001000"),"临时集结":path("113.002000,22.999000")},hazards)
        self.assertEqual({n["kind"] for n in notes},{"origin","overlap","nearby"})

    def test_bad_geometry_and_partial_provider_failure(self):
        def service(tool, **args):
            if tool=="poi_search":return self.tools(tool,**args)
            return {"success":True,"data":{"distance":30,"duration":20,"steps":[{"polyline":"113.91,23;113.92,23"}]}}
        routes,places=plan_routes(service,self.info(),self.start,detail=lambda k:None)
        self.assertTrue(places)
        self.assertFalse(any(r.get("steps") for r in routes.values()))
        self.assertEqual(routes["伤员转运"]["status"],"unknown")

    def test_map_options_deduplicate_exits(self):
        gate={"label":"西门","coordinates":self.second}
        options=validate_options({"exits":[gate,gate],"assembly":gate})
        self.assertEqual(len(options["exits"]),1)
        self.assertEqual(options["assembly"]["coordinates"],gate["coordinates"])

    def test_blocked_road_uses_only_valid_provider_alternative(self):
        def service(tool, **args):
            result=self.tools(tool,**args)
            if tool=="route_planning":
                original=result["data"]["steps"][0]
                original["road"]="测试大道"
                result["data"]["alternatives"]=[dict(distance=600,duration=450,steps=[{**original,"road":"其他道路"}])]
            return result
        routes,_=plan_routes(service,self.info("测试大道现已封闭"),self.start,detail=lambda k:None)
        self.assertEqual(routes["伤员转运"]["distance_m"],600)
        self.assertEqual(routes["伤员转运"]["steps"][0]["road"],"其他道路")

    def test_model_failure_keeps_independently_received_map_data(self):
        @track_evidence
        def report(agent, state):
            agent._report_run["map_data"]={"facilities":[self.places["医院"][0]]}
            return SimpleNamespace(success=False,data={})
        result=report(SimpleNamespace(agent_name="path_planning"),
                      {"user_input":"演练","disaster_info":self.info(),"agent_results":{}})
        self.assertFalse(result.success)
        self.assertEqual(result.data["facilities"][0]["name"],"接收医院")
