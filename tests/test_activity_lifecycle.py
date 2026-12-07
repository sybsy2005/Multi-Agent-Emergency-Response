import json
import os
import tempfile
import unittest
from uuid import uuid4
from unittest.mock import patch
from exercises import activities,quake_run
from rag.knowledge_graph import database


class ActivityLifecycleTest(unittest.TestCase):
    def setUp(self):
        tmp=tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        env=patch.dict(os.environ,EMERGENCY_KB_DIR=tmp.name)
        env.start();self.addCleanup(env.stop)
        worker=patch.object(quake_run,"_start",side_effect=lambda key,kind:{"id":key})
        worker.start();self.addCleanup(worker.stop)
        self.act=activities.create("tester",{"kind":"replay","case":"luding"})

    def request(self,previous="",advance=False):
        return dict(city=self.act["city"],message="生成阶段预案",request_id=uuid4().hex,
                    activity=self.act["id"],previous=previous,advance=advance)

    def complete(self,key):
        with database() as db:
            db.execute("INSERT INTO assessment_agent VALUES(?,?,?)",(key,"supervisor",
                       json.dumps(dict(name="总指挥",success=True,output="独立草案"))))
            db.execute("UPDATE assessment SET status='completed' WHERE id=?",(key,))

    def test_map_keeps_staging_source_and_withdraws_it_on_a_move(self):
        def report(message,previous="",**extra):
            args=dict(city="广州市",message=message,previous=previous,request_id=uuid4().hex,**extra)
            key=quake_run.launch_map("tester",args,0)["id"]
            self.complete(key)
            return key,quake_run.map_progress("tester",key,0)["options"]
        site={"label":"园区","coordinates":"113.4,23.1"}
        key,first=report("办公楼起火；消防救援队集结点：113.41,23.11",confirmed_site=site,
                         confirmed_entrance="113.401,23.101")
        self.assertEqual(first["pickup"]["source"],"高德目录入口")
        self.assertEqual(first["assembly"]["source"],"现场报文")
        key,updated=report("接应点改为东门，坐标113.403,23.102",key,options=first)
        self.assertEqual(updated["assembly"],first["assembly"])
        self.assertEqual(updated["pickup"]["label"],"东门")
        key,moved=report("救援队集结点改为西门，坐标待核",key,options=updated)
        self.assertNotIn("assembly",moved)
        self.assertEqual(moved["pickup"],updated["pickup"])

    def test_staged_evidence_and_atomic_archive(self):
        first= self.request()
        key=quake_run.launch_map("tester",first,0)["id"]
        self.assertIsNone(quake_run.map_progress("tester",key,0)["comparison"])
        with self.assertRaises(ValueError):activities.finish("tester",self.act["id"],key,0)
        self.complete(key)
        comparison=quake_run.map_progress("tester",key,0)["comparison"]
        self.assertIn("13:17",comparison["decision"])
        self.assertNotIn("13:17",quake_run.detail(key)["scenario"])
        self.assertNotIn("大坝村",quake_run.detail(key)["scenario"])
        self.assertEqual(quake_run.launch_map("tester",first,0)["id"],key)
        args=self.request(key,True)
        second=quake_run.launch_map("tester",args,0)
        self.assertEqual(second["packet"]["stage"],1)
        self.assertIn("大坝村",quake_run.detail(second["id"])["scenario"])
        self.complete(second["id"])
        progress=quake_run.map_progress("tester",second["id"],0)
        self.assertEqual([row["id"] for row in progress["history"]],[key,second["id"]])
        self.assertEqual(len(quake_run.map_progress("tester",key,0)["history"]),1)
        self.assertTrue(all(f["quote"] and f["version"]<=2 for f in progress["facts"]))
        with self.assertRaises(ValueError):quake_run.map_progress("other",second["id"],0)
        with self.assertRaises(ValueError):activities.finish("tester",self.act["id"],key,0)
        activities.save_verdict("tester",dict(id=self.act["id"],run=key,verdict="部分一致",note="需核对"))
        activities.finish("tester",self.act["id"],second["id"],0)
        self.assertIsNone(activities.state("tester")["active"])
        archived=activities.archive("tester","replay",self.act["id"])
        self.assertEqual([r["seq"] for r in archived["rounds"]],[1,2])
        self.assertEqual(archived["rounds"][0]["comparison"]["note"],"需核对")
        self.assertEqual(activities.archive("tester","exercise"),[])
        with self.assertRaises(ValueError):activities.archive("other","replay",self.act["id"])
        with self.assertRaises(ValueError):quake_run.launch_map("tester",self.request(second["id"]),0)
