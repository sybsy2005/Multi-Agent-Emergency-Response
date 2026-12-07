"""
总指挥Agent (Supervisor Agent)
负责统筹全局应急决策与多Agent协同调度

阶段4职责（在所有8个Agent完成后执行）：
1. 校验所有方案是否可行或冲突
2. 整合为统一救援指令
3. 输出最终可执行命令给各个Agent
"""
from typing import Any, Dict, List, Optional

from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.messages import HumanMessage, SystemMessage

from Agent.evidence_report import track_evidence
from Agent.base_agent import BaseAgent, AgentResult, AgentType
from utils.prompt_loader import load_supervisor_prompts
from utils.logger_handler import logger


class SupervisorAgent(BaseAgent):
    """总指挥Agent - 统筹全局决策，汇总校验整合输出"""

    agent_type = AgentType.SUPERVISOR
    agent_name = "supervisor"
    description = "总指挥Agent，负责统筹全局应急决策与多Agent协同调度"

    @classmethod
    def review_signoff(cls, order_id, *, policy_on=None):
        """Targeted read-only review. A model is not needed to interpret signed ledger fields."""
        from incidents.signoff_review import review
        card=review(order_id,policy_on=policy_on)
        authority=card["authority"]
        latest=card["latest"]
        lines=["系统变更岗位：" + ("、".join(authority["names"]) or "依据不足"),
               authority["policy_status"]]
        if not authority["rule_found"]:
            lines.append("依据不足：缺系统变更规则原文")
        if latest:
            state="任务已撤销" if latest["action"]=="cancel" else "当前有效"
            lines.append(f"v{latest['version']} · {state} · {latest['commander']}签发：{latest['body']}")
        else:
            lines.append("依据不足：缺签发记录")
        for t in card["teams"]:
            vehicle="预留 "+"、".join(t["vehicles"]) if t["vehicles"] else "无有效车辆预留"
            signed=f"v{t['signed']}" if t["signed"] is not None else "无记录"
            lines.append(f"{t['name']} · {vehicle} · 本版{t['status']} · 最近签收 {signed}")
        return AgentResult(success=True,agent_name=cls.agent_name,output="\n".join(lines),data={"signoff":card})

    def _load_prompt(self):
        """加载提示词"""
        try:
            self.prompt_text = load_supervisor_prompts()
        except Exception as e:
            logger.warning(f"[SupervisorAgent] 加载提示词失败，使用默认提示词: {str(e)}")
            self.prompt_text = """
你是应急救援指挥系统的总指挥Agent，负责统筹全局应急决策与多Agent协同调度。

你的核心职责是：
1. 收集并校验各专业Agent上报的方案，检查是否存在冲突或不可行之处
2. 将各方案整合为统一、协调的救援指令
3. 输出最终可执行命令，明确下达给各执行单位

请始终遵循"人民至上、生命至上"的原则。
"""

    def _init_chain(self):
        """初始化处理链"""
        self.prompt_template = ChatPromptTemplate.from_messages([
            ("system", self.prompt_text),
            MessagesPlaceholder(variable_name="messages"),
            ("human", "{input}")
        ])

    def _determine_priority(self, disaster_info: Dict[str, Any]) -> str:
        """确定应急响应等级"""
        if disaster_info.get("type") == "地震":
            from incidents.brief_tasks import decision_level
            return decision_level(disaster_info)
        severity = disaster_info.get("severity", "").lower()

        if severity in ["重大", "特大", "一级"]:
            return "一级响应"
        elif severity in ["较大", "二级"]:
            return "二级响应"
        elif severity in ["一般", "三级"]:
            return "三级响应"
        else:
            return "四级响应"

    def _extract_agent_section(self, agent_results: Dict, agent_name: str) -> str:
        """提取指定Agent的输出结果"""
        result = agent_results.get(agent_name, {})
        if result.get("success") and result.get("output"):
            source=result.get("data",{}).get("inherited_from")
            origin=f"（沿用研判 {source[:8]}）" if source else ""
            return f"【{agent_name}】{origin}\n{result.get('output')}"
        elif result.get("error"):
            return f"【{agent_name}】\n⚠️ 执行失败: {result.get('error')}"
        return f"【{agent_name}】\n暂无输出"

    @track_evidence
    def process(self, state: Dict[str, Any]) -> AgentResult:
        """
        处理总指挥逻辑（阶段4：汇总校验整合输出）

        三大任务：
        1. 校验所有方案是否可行或冲突
        2. 整合为统一救援指令
        3. 输出最终可执行命令给各个Agent
        """
        try:
            user_input = state.get("user_input", "")
            disaster_info = state.get("disaster_info", {})
            agent_results = state.get("agent_results", {})

            # 收集所有8个Agent的执行结果
            agent_names = [
                "disaster_perception",
                "personnel_location",
                "risk_assessment",
                "communication_support",
                "path_planning",
                "medical_rescue",
                "resource_scheduling",
                "evacuation_guidance",
            ]

            # 构建各Agent输出汇总
            all_outputs = []
            failed_agents = []
            seen_evidence = set()
            for name in agent_names:
                output = self._extract_agent_section(agent_results, name)
                if disaster_info.get("search_scope"):
                    # Keep professional opinions and verified route data; unsolicited directory
                    # rows belong on the map. Active leads are supplied with their report IDs.
                    opinion,sep,appendix=output.partition("【本轮可追溯资料】")
                    new_evidence=[]
                    for line in appendix.splitlines():
                        if not line.strip() or line in seen_evidence or line.startswith("高德周边目录 · ") or "在路线附近（折线图距" in line:
                            continue
                        seen_evidence.add(line)
                        new_evidence.append(line)
                    output=opinion+(sep+"\n"+"\n".join(new_evidence) if new_evidence else "")
                all_outputs.append(output)
                result = agent_results.get(name, {})
                if not result.get("success"):
                    failed_agents.append(name)

            all_outputs_text = "\n\n".join(all_outputs)

            from exercises.round_revision import active_revision
            revision=active_revision.get()
            if revision and (revision["road_update"] or revision["roles"]=={"supervisor"}):
                from datetime import datetime
                current_time=datetime.now().astimezone().isoformat(timespec="minutes")
                knowledge_content="沿用各岗意见所附的资料回执。"
                search_info="本轮依据现场续报及已核对的任务回执修订。"
                notification_info="草拟阶段已跳过"
                rumor_info=""
            else:
                # 手动调用工具获取知识
                knowledge_result = self.call_tool("knowledge_search", query=f"{disaster_info.get('type', '灾害')}应急救援指挥决策", k=3)
                knowledge_content = knowledge_result.get("data", "") if knowledge_result.get("success") else ""

                # 获取当前时间
                time_result = self.call_tool("time_query", timezone="Asia/Shanghai")
                current_time = time_result.get("data", "") if time_result.get("success") else ""

                # 搜索相关新闻动态（包含当前日期以提高相关性）
                current_date_str = current_time.split(" ")[0] if current_time else ""
                date_suffix = f" {current_date_str}" if current_date_str else ""
                search_result = self.call_tool("web_search", query=f"{disaster_info.get('location', '')} {disaster_info.get('type', '灾害')} 救援进展{date_suffix}")
                search_info = search_result.get("data", "") if search_result.get("success") else ""

                # 通知发布（发布综合救援指令）
                level = self._determine_priority(disaster_info)
                notice = (f"{disaster_info.get('location','')}地震上报待核，响应级别待主管单位确认。"
                          if level == "待核" else
                          f"应急救援指令：{disaster_info.get('location', '')}发生{disaster_info.get('type', '灾害')}，已启动{level}，请各单位按指令执行救援任务")
                notification_result = self.call_tool(
                    "notification_publish",
                    content=notice,
                    target_area=disaster_info.get('location', ''),
                    notification_type="emergency",
                    channels="sms,broadcast,app"
                )
                notification_info = notification_result.get("data") or notification_result.get("error") or ""

                # 辟谣工具（如有谣言风险）
                rumor_info = ""
                if "谣言" in user_input or "辟谣" in user_input:
                    rumor_result = self.call_tool(
                        "rumor_refutation",
                        rumor_content=f"关于{disaster_info.get('location', '')}{disaster_info.get('type', '灾害')}的不实信息",
                        evidence="请以官方发布的信息为准"
                    )
                    rumor_info = rumor_result.get("data", "") if rumor_result.get("success") else ""

            # 构建总指挥决策Prompt - 三大任务
            task = f"""
═══════════════════════════════════════════════
  总指挥决策 - 应急救援综合指挥
═══════════════════════════════════════════════

【灾情信息】
灾害类型：{disaster_info.get('type', '未知')}
发生地点：{disaster_info.get('location', '未知')}
严重程度：{disaster_info.get('severity', '未知')}
响应等级：{self._determine_priority(disaster_info)}
当前时间：{current_time}
用户描述：{user_input}

{'⚠️ 以下Agent执行失败：' + '、'.join(failed_agents) if failed_agents else '八岗有效意见已收齐'}

【各专业Agent方案汇总】
{all_outputs_text}

【相关应急指挥知识】
{knowledge_content}

【最新救援动态】
{search_info}

【通知工具回执】
{notification_info}

【辟谣参考】
{rumor_info if rumor_info else '暂无谣言风险'}

═══════════════════════════════════════════════
请执行以下三大任务：
═══════════════════════════════════════════════

【任务一：方案校验】
请逐一检查各Agent方案，识别以下问题：
1. 方案可行性：各方案在当前灾情条件下是否切实可行
2. 资源冲突：多个方案是否争夺同一资源（如同一批救援人员、车辆、物资）
3. 路线冲突：路径规划中的救援路线与疏散路线是否存在交叉或冲突
4. 时间冲突：各方案的时间安排是否存在矛盾
5. 逻辑矛盾：各方案之间是否存在逻辑上的不一致
6. 遗漏检查：是否有重要的救援环节未被覆盖

【任务二：指令整合】
基于校验结果，将所有方案整合为统一的救援指令：
1. 统一救援目标（明确优先级）
2. 协调资源分配（解决冲突）
3. 统一时间节点（明确时序）
4. 建立协同机制（明确各Agent间的配合关系）

【任务三：输出可执行命令】
为每个执行单位/Agent输出明确、具体、可直接执行的操作命令：
1. 灾情感知组：后续监测要点
2. 人员定位组：搜救执行指令
3. 风险评估组：风险防控指令
4. 通信保障组：通信保障指令
5. 路径规划组：路线管控指令
6. 资源调度组：资源调配指令
7. 医疗救援组：医疗救治指令
8. 疏散引导组：疏散执行指令

═══════════════════════════════════════════════
输出格式要求：
- 结构清晰、条理分明
- 每条命令需明确：执行主体、执行内容、时间要求、配合单位
- 如有方案冲突，需明确说明解决方案
═══════════════════════════════════════════════
"""

            messages = [
                SystemMessage(content=self.prompt_text),
                HumanMessage(content=task)
            ]

            response = self.invoke_model(messages)

            return AgentResult(
                success=True,
                agent_name=self.agent_name,
                output=response,
                data={
                    "phase": "draft" if disaster_info.get("draft_only") else "final_command",
                    "routes": agent_results.get("path_planning", {}).get("data", {}).get("routes", {}),
                    "response_level": self._determine_priority(disaster_info),
                    "failed_agents": failed_agents,
                    "agent_count": len(agent_names),
                    "success_count": len(agent_names) - len(failed_agents),
                    "notification_info": notification_info,
                },
                next_agents=[]
            )

        except Exception as e:
            logger.error(f"[SupervisorAgent] 处理失败: {str(e)}", exc_info=True)
            return self.format_error(f"处理失败: {str(e)}")
