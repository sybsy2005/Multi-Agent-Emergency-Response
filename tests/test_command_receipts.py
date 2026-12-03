import unittest
from types import SimpleNamespace

from incidents.command_receipts import filter_status_claims, publish_instructions
from incidents.search_scope import derive_scope, publish_scope
from incidents.situation import derive


class CommandReceiptTests(unittest.TestCase):
    def publish(self, reports, body, role="supervisor"):
        info={"type":"火灾","situation":derive(reports)}
        state={"disaster_info":info,"agent_results":{}}
        scope=derive_scope(info)
        result=SimpleNamespace(data={},output=publish_scope(role,scope,state,filter_status_claims(body),{}))
        publish_instructions(role,scope,state,result)
        return result

    def test_insert_into_risk_orders_and_do_not_report_simulated_status(self):
        text=("#### 3. 风险评估组\n- 执行内容：核对储存区。\n#### 4. 通信保障组\n"
              "当前通信状况：严重中断。\n通信保障组启动应急广播系统，但未协调内容。\n应急广播系统启动及时。")
        r=self.publish(["办公楼八楼起火，大量人员被困","相邻储存区受热"],text)
        risk=r.output.split("#### 3. 风险评估组")[1].split("#### 4. 通信保障组")[0]
        for phrase in ("R2.1","园区安全负责人","现场消防","门岗","观察时点","相对位置","暂停使用","备用入口坐标","重新核路"):
            self.assertIn(phrase,risk)
        self.assertNotIn("严重中断",r.output)
        self.assertNotIn("启动及时",r.output)
        self.assertIn("尚无本轮广播设备播发回执",r.output)
        cleared=self.publish(["楼层火灾","相邻储存区受热","相邻储存区受热情况已排除"],text)
        self.assertNotIn("风险评估",cleared.data["execution_instructions"])

    def test_only_attributed_measurement_and_device_receipt_are_carried_forward(self):
        rows=["楼层火灾","运营方实测北侧公网通信中断。广播控制台回执：门厅广播已播发。"]
        r=self.publish(rows,"全园通信严重中断，广播已向全园播出。","communication_support")
        self.assertIn("运营方实测北侧公网通信中断",r.output)
        self.assertIn("广播控制台回执：门厅广播已播发",r.output)
        self.assertNotIn("全园",r.output)
        r=self.publish(["楼层火灾","若通信实测中断，暂未取得广播回执；模拟广播已启动"],"广播已启动")
        self.assertIn("通信状态待核",r.output)
        self.assertIn("广播状态待核",r.output)
        for report in ("未经实测的通信报告称全园网络中断","广播已启动但尚无设备回执","广播指令签收回执：已启动审批"):
            r=self.publish(["楼层火灾",report],"通信严重中断，广播已启动。","communication_support")
            self.assertIn("通信状态待核",r.output)
            self.assertIn("广播状态待核",r.output)

    def test_missing_role_heading_still_gets_a_risk_execution_section(self):
        info={"type":"火灾","situation":derive(["楼层火灾","相邻储存区受热"])}
        r=self.publish(["楼层火灾","相邻储存区受热"],"先联系门岗。")
        self.assertIn("【风险评估组执行指令】",r.output)
        self.assertIn("【通信保障组执行指令】",r.output)
        original=r.output
        publish_instructions("supervisor",derive_scope(info),{"disaster_info":info},r)
        self.assertEqual(r.output,original)

    def test_unverified_availability_and_multiline_status_are_held(self):
        body="## 通信现状\n设备未部署\n状态：\n严重中断\n现有通信网络无法满足需求\n## 灾情感知\n请物业核实被困者最后位置。"
        out=self.publish(["楼层火灾"],body).output
        for unsupported in ("设备未部署","严重中断","无法满足需求"):
            self.assertNotIn(unsupported,out)
        self.assertIn("核实被困者最后位置",out)
