import unittest
from types import SimpleNamespace

from Agent.quake_evidence import advice_only, publish
from incidents.command_receipts import filter_status_claims, publish_instructions
from incidents.report_claims import trim_empty_labels
from incidents.search_scope import derive_scope, publish_scope
from incidents.situation import derive


class ClaimReviewTests(unittest.TestCase):
    def test_unsupported_status_does_not_take_its_neighbouring_plan_with_it(self):
        text=("## 通信保障\n园区网络严重中断，请门岗复呼；"
              "若通信中断，改由已联队伍转达并索取回执。广播已经启动。")
        reviewed=advice_only(filter_status_claims(text))[0]
        self.assertNotIn("园区网络严重中断",reviewed)
        self.assertNotIn("广播已经启动",reviewed)
        self.assertIn("请门岗复呼",reviewed)
        self.assertIn("若通信中断，改由已联队伍转达并索取回执。",reviewed)

    def test_condition_and_its_action_stay_together(self):
        plan="若门岗连续2次未应答，则通过已联队伍转达并索取回执。"
        self.assertEqual(advice_only(filter_status_claims(plan))[0],plan)
        bad="若园区有200名伤员，则立即派队增援。"
        self.assertFalse(advice_only(bad)[0])
        self.assertNotIn("因此启动",advice_only("据报有200人死亡；因此启动增援。")[0])

    def test_grounded_route_and_unverified_passability(self):
        state={"disaster_info":{"situation":derive(["园区地震"])}, "agent_results":{"path_planning":{"data":{
            "routes":{"伤员转运":{"status":"map_candidate","facility":"启石医院","origin":"113.1,23.1",
                             "destination":"113.2,23.2","distance_m":5391,"duration_s":635,"mode":"driving"}}}}}}
        body=("伤员转运至启石医院，地图估算5391米/635秒。\n转运至岭南医院5391米，请门岗复核入口。\n"
              "所有路线均不可通行，因此暂停一切调度。可先联络车组。")
        result=SimpleNamespace(output=body,data={})
        report=publish("medical_rescue",state,result)
        self.assertIn("伤员转运至启石医院，地图估算5391米/635秒。",report)
        self.assertNotIn("岭南医院",report)
        self.assertNotIn("暂停一切调度",report)
        self.assertNotIn("所有路线均不可通行",report)
        self.assertIn("请门岗复核入口",report)
        self.assertIn("可先联络车组",report)

    def test_reported_quantity_is_not_a_casualty_estimate(self):
        info={"situation":derive(["待转移86人"])}
        result=SimpleNamespace(output="待转移86人。\n被困86人；请班组长交叉清点。",data={})
        output=publish("personnel_location",{"disaster_info":info},result)
        self.assertIn("第1报",output)
        self.assertIn("待转移86人",output)
        self.assertNotIn("被困86人",output)
        self.assertIn("请班组长交叉清点",output)

    def test_unconfirmed_facility_does_not_erase_a_separate_task(self):
        info={"type":"火灾","situation":derive(["办公楼起火"])}
        out=publish_scope("resource_scheduling",derive_scope(info),{"disaster_info":info},
                          "排查外围加油站，请门岗确认楼外接应位置。",{})
        self.assertNotIn("加油站",out)
        self.assertIn("请门岗确认楼外接应位置",out)

    def test_table_keeps_separate_usable_cells_without_transferring_a_number(self):
        body="| 事项 | 数量 | 备选 |\n| --- | --- | --- |\n| 伤员 | 86人 | 请医护核对名单 |"
        out=advice_only(body)[0]
        self.assertIn("| 事项 | 数量 | 备选 |",out)
        self.assertNotIn("86人",out)
        self.assertIn("请医护核对名单",out)

    def test_rejected_frequency_does_not_leave_an_orphan_attribute(self):
        body=("**频道规划**：\n- 指挥频道：136.5 MHz\n  - 用途：指挥中心联络\n"
              "**恢复方案**：\n- 若卫星通信不可用，启用短波通信。")
        out=trim_empty_labels(advice_only(filter_status_claims(body))[0])
        self.assertNotIn("用途",out)
        self.assertNotIn("频道规划",out)
        self.assertIn("**恢复方案**",out)

    def test_specialist_equipment_requires_confirmation(self):
        result=SimpleNamespace(output="- 立即启用卫星通信设备。\n- 若公网不可用，先用对讲机复呼。",data={})
        publish_instructions("communication_support",{"mode":"earthquake"},{"disaster_info":{}},result)
        self.assertIn("确认后启用卫星通信设备",result.output)
        self.assertIn("- 若公网不可用，先用对讲机复呼。",result.output)
