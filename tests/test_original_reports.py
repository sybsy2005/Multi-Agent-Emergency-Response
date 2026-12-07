import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock, patch

from langchain_core.messages import AIMessage

from Agent.base_agent import BaseAgent
from graph.graph import create_emergency_response_graph_v2
from graph.nodes import _agent_instances
from graph.state import create_initial_state
from exercises.quake_run import NAMES


class OriginalReportsTest(unittest.TestCase):
    def test_quake_unsupported_claims_do_not_cross_role_boundaries(self):
        model = Mock()
        injected = "岭南医院5391米，园区核心区80–120人被困。"
        proposal="若门岗未应答，请已联队伍转达并索取回执。"
        def reply(messages):
            self.assertNotIn(injected, messages[-1].content)
            return AIMessage(content=injected+"\n建议联系现场负责人核实人数。"+proposal)
        model.invoke.side_effect = reply
        info = {"type":"地震","location":"演练园区","draft_only":True,
                "report_site":{"status":"pending","reason":"接应位置待核"}}
        with (patch.dict(_agent_instances, clear=True),
              patch("Agent.base_agent.get_chat_model",return_value=model),
              patch("Agent.disaster_perception.get_model_for_agent",return_value=model),
              patch("Agent.base_agent.get_tools_for_agent",return_value=[]),
              patch("Agent.disaster_perception._AmapTool")):
            state=create_emergency_response_graph_v2().invoke(create_initial_state("园区上报地震",info))
        self.assertEqual(model.invoke.call_count,9)
        self.assertIn(proposal,model.invoke.call_args.args[0][-1].content)
        for role,result in state["agent_results"].items():
            self.assertTrue(result["success"], (role,result["error"]))
            self.assertNotIn("岭南医院",result["output"])
            self.assertNotIn("80–120",result["output"])
            self.assertIn("联系现场负责人",result["output"])
            self.assertIn(injected,result["data"]["model_draft"])
        self.assertIn("路线待核实",state["final_output"])

    def test_empty_local_reply_retries_the_original_messages_as_plain_text(self):
        local = Mock(model="qwen3-vl:8b", base_url="http://127.0.0.1:11434",
                     num_ctx=24576, num_predict=8192, _llm_type="chat-ollama")
        local.invoke.return_value = AIMessage(content="")
        agent = SimpleNamespace(model=local, agent_name="risk_assessment")
        messages = [AIMessage(content="八岗报告全文")]
        with patch("model.local_delivery.generate", return_value=("预案原文", {"done_reason":"stop"})) as retry:
            self.assertEqual(BaseAgent.invoke_model(agent, messages), "预案原文")
        settings, sent = retry.call_args.args
        self.assertIs(sent, messages)
        self.assertEqual(settings["model"], local.model)
        self.assertEqual(settings["num_ctx"], local.num_ctx)
        local.invoke.assert_called_once_with(messages)

    def test_draft_publishes_model_bodies_and_passes_all_eight_to_supervisor(self):
        prompt_dir = Path(__file__).resolve().parents[1] / "Agent" / "prompts"
        roles = {(prompt_dir / f"agent_{role}.txt").read_text(encoding="utf-8"): role
                 for role in NAMES}
        reports = {role: f"{role}报告\n" + "岗位意见" * 520 + f"\n{role}结尾" for role in NAMES}
        calls = []

        def reply(messages):
            role = roles[messages[0].content]
            calls.append(role)
            if role == "supervisor":
                for specialist, report in reports.items():
                    if specialist != role:
                        self.assertIn(report, messages[-1].content)
                for task in ("方案校验", "指令整合", "输出可执行命令"):
                    self.assertIn(task, messages[-1].content)
            return AIMessage(content=reports[role])

        model = Mock()
        model.invoke.side_effect = reply
        info = {"type": "洪水", "location": "演练园区", "draft_only": True,
                "report_site": {"status": "pending", "reason": "接应位置待核"}}
        with (patch.dict(_agent_instances, clear=True),
              patch("Agent.base_agent.get_chat_model", return_value=model),
              patch("Agent.disaster_perception.get_model_for_agent", return_value=model),
              patch("Agent.base_agent.get_tools_for_agent", return_value=[]),
              patch("Agent.disaster_perception._AmapTool")):
            state = create_emergency_response_graph_v2().invoke(create_initial_state("园区洪水演练", info))

        self.assertCountEqual(calls, NAMES)
        results = state["agent_results"]
        for role, report in reports.items():
            self.assertTrue(results[role]["success"], results[role].get("error"))
            self.assertEqual(results[role]["output"], report)
            self.assertNotIn("judgment", results[role]["data"])
        self.assertEqual(state["final_output"], reports["supervisor"])
        self.assertNotIn("decision_plan", results["supervisor"]["data"])
        self.assertEqual(results["supervisor"]["data"]["routes"], results["path_planning"]["data"]["routes"])
        skipped = {item["tool"] for result in results.values() for item in result["data"]["tool_evidence"]
                   if item["source"] == "skipped"}
        self.assertIn("vehicle_dispatch", skipped)
        self.assertIn("notification_publish", skipped)
