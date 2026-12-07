import unittest
from unittest.mock import patch

from shapely.geometry import LineString

from webconsole.maps.evacuation import _candidate, _detour, _parameter


class WalkingGeometryTests(unittest.TestCase):
    start = (113.0,23.0)
    end = (113.002,23.0)
    site = {"location":_parameter(end),"name":"测试避难场所"}
    blocked = LineString([(100,-20),(100,20)]).buffer(10)

    @staticmethod
    def project(point):
        return (point[0]-113)*100000,(point[1]-23)*100000

    @staticmethod
    def unproject(point):
        return 113+point[0]/100000,23+point[1]/100000

    @staticmethod
    def path(start,end,name=""):
        return {"distance":"180","duration":"150","steps":[
            {"road":name,"polyline":_parameter(start)+";"+_parameter(end)}]}

    def check(self,path):
        return _candidate(path,self.start,self.site,self.project,self.blocked,["积水路"])

    def test_unnamed_crossing_rejected_even_with_vertices_outside(self):
        self.assertIsNone(self.check(self.path(self.start,self.end)))

    def test_missing_segment_and_large_start_snap_rejected(self):
        self.assertIsNone(self.check(self.path(self.unproject((150,0)),self.end)))
        path=self.path(self.start,self.unproject((40,90)))
        path["steps"]+=self.path(self.unproject((160,90)),self.end)["steps"]
        self.assertIsNone(self.check(path))

    def test_replan_uses_two_connected_walking_legs(self):
        def walking(tool,start,end):
            return [self.path(start,end)]
        with patch("webconsole.maps.evacuation._walk",side_effect=walking):
            route=_detour(None,self.start,[(200,self.site)],self.blocked,self.project,self.unproject,["积水路"])
        self.assertEqual(route["distance"],360)
        self.assertEqual(route["shelter"],self.site["name"])

    def test_named_road_rejected_even_when_geometry_is_offset(self):
        def walking(tool,start,end):
            return [self.path(start,end,"积水路")]
        with patch("webconsole.maps.evacuation._walk",side_effect=walking):
            self.assertIsNone(_detour(None,self.start,[(200,self.site)],self.blocked,
                                      self.project,self.unproject,["积水路"]))
