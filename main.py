"""
多Agent应急救援指挥系统 - 主入口
基于LangGraph的多Agent协同应急救援系统

工作流架构：
  阶段1: 灾情感知Agent -> 采集基础灾情数据
  阶段2: 人员定位 + 风险评估 + 通信保障 -> 并行执行（情报层，Send API）
  阶段3-1: 路径规划Agent -> 单独执行（医疗救援等依赖路径结果）
  阶段3-2: 医疗救援 + 资源调度 + 疏散引导 -> 并行执行（依赖路径规划结果）
  阶段4: 总指挥Agent -> 汇总8个Agent结果，校验/整合/输出指令
"""
import sys
from typing import Optional

from pathlib import Path

project_root = Path(__file__).parent
sys.path.insert(0, str(project_root))

# Incident intake stays available independently of models and external tools.
if __name__ == "__main__" and sys.argv[1:2] == ["web"]:
    from webconsole.server import main as web_main
    web_main(sys.argv[2:])
    sys.exit(0)
if __name__ == "__main__" and sys.argv[1:2] == ["incident"]:
    import psycopg
    from incidents.cli import main as incident_main
    try:
        incident_main(sys.argv[2:] or ["--help"])
    except (ValueError, OSError) as exc:
        sys.exit(str(exc))
    except psycopg.OperationalError as exc:
        sys.exit(f"事件数据库不可用。可运行 python -m incidents.start_db 后重试。\n{exc}")
    except psycopg.Error as exc:
        sys.exit(f"接报操作未完成：{exc.diag.message_primary or exc}")
    sys.exit(0)

from graph.state import create_initial_state
from graph.graph import create_emergency_response_graph_v2
from utils.logger_handler import logger
from utils.path_tool import get_abs_path
from utils.config_handler import load_rag_config
from utils.model_profiles import cloud_key


def print_banner():
    """打印系统横幅"""
    banner = """
    ╔═══════════════════════════════════════════════════════════════════╗
    ║                                                                   ║
    ║         多Agent应急救援指挥系统 v2.0                              ║
    ║         Multi-Agent Emergency Response System                     ║
    ║                                                                   ║
    ║         基于 LangGraph + LangChain 构建                          ║
    ║         支持多Agent并行协同工作流                                  ║
    ║                                                                   ║
    ╚═══════════════════════════════════════════════════════════════════╝
    """
    print(banner)


def print_system_info():
    """打印系统信息"""
    print("\n系统信息:")
    print("-" * 50)
    print(f"  项目路径: {get_abs_path('')}")
    print(f"  知识库资料目录: {get_abs_path(load_rag_config()['knowledge']['source_directory'])}")
    print(f"  日志目录: {get_abs_path('logs')}")
    print("-" * 50)


def print_help():
    """打印帮助信息"""
    help_text = """
    ═════════════════════════════════════════════════
    使用帮助
    ═════════════════════════════════════════════════
    
    输入格式：
      <灾害类型> <地点> <简述>
    
    示例：
      地震 北京朝阳区 某小区发生4.5级地震，有人员被困
      火灾 上海浦东 某化工厂发生火灾，可能有危险化学品泄漏
      危险化学品泄漏 广州黄埔 某仓库氯气泄漏，周边群众需疏散
    
    命令：
      help    - 显示帮助信息
      info    - 显示系统信息
      agents  - 显示可用Agent列表
      tools   - 显示可用工具列表
      flow    - 显示工作流架构
      incident - 事件接报与现场核实，输入 incident demo 体验洪涝演练
      exit    - 退出系统
      quit    - 退出系统
    
    ═════════════════════════════════════════════════
    """
    print(help_text)


def print_agents():
    """打印Agent列表"""
    agents_text = """
    ═════════════════════════════════════════════════
    可用Agent列表（共9个）
    ═════════════════════════════════════════════════
    
    阶段1 - 灾情感知层：
    1. Disaster Perception (灾情感知Agent)
       - 实时监测、分析和反馈灾害现场核心信息
    
    阶段2 - 情报层（并行执行）：
    2. Personnel Location (人员定位Agent)
       - 被困人员、疏散人员的定位与信息管理
    3. Risk Assessment (风险评估Agent)
       - 识别、分析灾害风险并生成风险评估报告
    4. Communication Support (通信保障Agent)
       - 应急通信网络的建立与维护
    
    阶段3 - 行动层：
    5. Path Planning (路径规划Agent)
       - 救援路线和疏散路线的科学规划（先执行）
    6. Medical Rescue (医疗救援Agent) [依赖路径规划]
       - 伤员救治方案制定与医疗资源协调
    7. Resource Scheduling (资源调度Agent) [依赖路径规划]
       - 应急救援资源的统筹管理与精准调度
    8. Evacuation Guidance (疏散引导Agent) [依赖路径规划]
       - 群众疏散组织与引导
    
    阶段4 - 指挥决策层：
    9. Supervisor (总指挥Agent)
       - 汇总校验整合，输出最终救援指令
    
    ═════════════════════════════════════════════════
    """
    print(agents_text)


def print_tools():
    """打印工具列表"""
    tools_text = """
    ═════════════════════════════════════════════════
    可用工具列表（共7个）
    ═════════════════════════════════════════════════
    
    1. 时间查询 (TimeQueryTool)
       - 获取当前日期和时间
    
    2. 天气查询 (WeatherQueryTool)
       - 高德天气API：实时天气、天气预报、灾害预警
    
    3. 路径规划 (RoutePlanningTool)
       - 高德地图：计算最优驾驶路线
    
    4. POI搜索 (POISearchTool)
       - 高德地图：搜索附近医院、消防站、避难所
    
    5. 地理编码 (GeocodingTool)
       - 高德地图：地址与坐标转换
    
    6. 网络搜索 (WebSearchTool)
       - 百度搜索：获取实时新闻和资讯
    
    7. 知识库检索 (KnowledgeSearchTool)
       - RAG检索：从本地知识库检索应急知识
    
    ═════════════════════════════════════════════════
    """
    print(tools_text)


def print_workflow():
    """打印工作流架构"""
    flow_text = """
    ═════════════════════════════════════════════════
    工作流架构（并行协同）
    ═════════════════════════════════════════════════

    [用户输入]
         |
         v
    ┌─────────────────┐
    │ 阶段1: 灾情感知  │  采集基础灾情数据
    └────────┬────────┘
             │ (Send API 并行)
     ┌───────┼───────┐
     v       v       v
    ┌────┐ ┌────┐ ┌────────┐
    │人员│ │风险│ │通信保障│   阶段2: 情报层(并行)
    │定位│ │评估│ │        │
    └─┬──┘ └─┬──┘ └───┬────┘
      │      │       │
      └──────┼───────┘ (聚合等待全部完成)
             │
             v
    ┌─────────────────┐
    │ 阶段3-1: 路径规划 │  单独执行
    └────────┬────────┘  (医疗救援等依赖路径结果)
             │ (Send API 并行)
     ┌───────┼───────┐
     v       v       v
    ┌────┐ ┌────┐ ┌────────┐
    │医疗│ │资源│ │疏散引导│   阶段3-2: 行动层(并行)
    │救援│ │调度│ │        │   (依赖路径规划结果)
    └─┬──┘ └─┬──┘ └───┬────┘
      │      │       │
      └──────┼───────┘ (聚合等待全部完成)
             │
             v
    ┌──────────────────┐
    │ 阶段4: 总指挥Agent │  校验/整合/输出指令
    │ 1.校验方案可行性   │
    │ 2.整合统一指令     │
    │ 3.输出可执行命令   │
    └──────────────────┘
          |
          v
    [最终救援指令]

    关键依赖关系：
    - 医疗救援Agent：依赖路径规划Agent的转运路线数据
    - 资源调度Agent：依赖路径规划Agent的路径可行性数据
    - 疏散引导Agent：依赖路径规划Agent的疏散路线数据

    ═════════════════════════════════════════════════
    """
    print(flow_text)


def parse_input(user_input: str) -> dict:
    """
    解析用户输入，提取灾害信息
    
    支持两种输入格式：
    1. 传统格式：<灾害类型> <地点> <简述>
       示例：地震 北京朝阳区 某小区发生4.5级地震，有人员被困
    
    2. 震源定位格式：<灾害类型> <详细地址/地标> <简述>
       示例：地震 江西理工大学南昌校区 发生7级地震，有人员被困
       系统会自动识别震源位置并确定所属行政区域
    """
    import re
    from incidents.brief_tasks import epicenter, reported_quakes

    disaster_types = [
        "地震", "火灾", "洪水", "台风", "泥石流",
        "危险化学品泄漏", "危化品泄漏", "泄漏",
        "爆炸", "坍塌", "滑坡", "火灾爆炸"
    ]

    disaster_info = {
        "type": "未知灾害",
        "location": "未知地点",
        "severity": "待核",
        "description": user_input,
        "epicenter_address": None,  # 震源详细地址
        "epicenter_coordinates": None,  # 震源坐标
        "admin_district": None,  # 所属行政区域
        "admin_adcode": None,  # 行政区划代码
        "admin_province": None,  # 所属省份
        "admin_city": None,  # 所属城市
    }

    # 识别灾害类型
    for dtype in disaster_types:
        if dtype in user_input:
            disaster_info["type"] = dtype
            break
    # Keep the primary incident when a supplement mentions a secondary hazard.
    initial = user_input.split("\n补充信息：",1)[0]
    first_type=next((dtype for dtype in disaster_types if dtype in initial),None)
    if first_type:
        disaster_info["type"]=first_type
    elif re.search(r"起火|着火|失火",initial) and not re.search(r"未(?:见|发现)?(?:起火|着火)|是否(?:起火|着火)",initial):
        disaster_info["type"]="火灾"

    # 智能解析输入
    parts = user_input.split()
    
    severity=re.search(r"(?:灾情等级|灾害等级|严重程度)[：:为\s]*(特别重大|重大|较大|一般)(?=[，。；、\s]|$)",user_input)
    if severity:
        disaster_info["severity"]=severity[1]
    assembly=re.findall(r"(?:增援集结点|救援队集结点|救援队出发点)(?:坐标)?[为：:\s]*[（(]?\s*(\d{1,3}(?:\.\d+)?)\s*[,，]\s*(\d{1,2}(?:\.\d+)?)(?![\d.])", user_input)
    if assembly:
        from tools.observations import coordinate
        location=coordinate(",".join(assembly[-1]))
        if location:disaster_info["team_origin_coordinates"]=location
    origin=re.search(r"(?:实际接应点|接应点|救援起点)(?:坐标)?[为：:\s]*[（(]?\s*(\d{1,3}(?:\.\d+)?)\s*[,，]\s*(\d{1,2}(?:\.\d+)?)\s*[）)]?",user_input)
    if origin:
        from tools.observations import coordinate
        coords=coordinate(",".join(origin.groups()))
        if coords:
            disaster_info["rescue_origin_coordinates"]=coords
    if disaster_info["type"]=="地震":
        coords,source=epicenter(user_input)
        disaster_info.update(epicenter_coordinates=coords,epicenter_source=source,
                             reported_quakes=reported_quakes(user_input))

    # 尝试提取地点信息（支持多词地址，不再只取单个token）
    if len(parts) >= 2:
        stop_markers = [
            "发生", "出现", "有", "造成", "导致", "目前", "现场", "疑似", "需要", "请",
            "人员", "伤亡", "被困", "求助", "救援", "泄漏", "起火", "爆炸", "坍塌"
        ]
        detailed_keywords = [
            "大学", "学院", "学校", "校区", "小区", "花园", "广场",
            "大厦", "中心", "医院", "工厂", "园区", "街道", "路", "号"
        ]
        level_pattern = r"^\d+(\.\d+)?级$"

        for i, part in enumerate(parts):
            # 找到灾害类型后，提取地点片段（直到描述开始）
            if part in disaster_types and i + 1 < len(parts):
                location_tokens = []

                for token in parts[i + 1:]:
                    if any(marker in token for marker in stop_markers):
                        break
                    if token in disaster_types:
                        break
                    if not location_tokens and ("级" in token):
                        # 跳过紧跟在灾害类型后的震级描述（如 7级）
                        import re
                        if re.match(level_pattern, token):
                            continue
                    location_tokens.append(token)

                # 如果未抽取到地点，回退到原有最小策略
                if not location_tokens and i + 1 < len(parts):
                    location_tokens = [parts[i + 1]]

                location_candidate = "".join(location_tokens).strip()
                if not location_candidate:
                    break

                is_detailed_address = any(kw in location_candidate for kw in detailed_keywords)

                if is_detailed_address:
                    # 详细地址：标记为震源地址，稍后进行定位
                    disaster_info["epicenter_address"] = location_candidate
                    disaster_info["location"] = "待定位"  # 标记需要后续定位
                    logger.info(f"[ParseInput] 检测到详细地址/地标: {location_candidate}")
                else:
                    # 行政区域：直接使用
                    disaster_info["location"] = location_candidate

                break

    return disaster_info


# Agent名称中文映射
AGENT_NAMES = {
    "disaster_perception": "灾情感知",
    "personnel_location": "人员定位",
    "risk_assessment": "风险评估",
    "communication_support": "通信保障",
    "path_planning": "路径规划",
    "medical_rescue": "医疗救援",
    "resource_scheduling": "资源调度",
    "evacuation_guidance": "疏散引导",
    "supervisor": "总指挥",
}


def format_agent_output(output) -> str:
    """
    格式化Agent输出，清理Markdown语法并优化显示
    
    Args:
        output: 原始输出（可能是str、list或dict）
        
    Returns:
        格式化后的文本
    """
    import re
    
    if not output:
        return ""
    
    # 处理非字符串类型
    if isinstance(output, list):
        # 如果是消息列表，提取文本内容
        parts = []
        for item in output:
            if isinstance(item, dict):
                parts.append(item.get("content", str(item)))
            elif isinstance(item, str):
                parts.append(item)
            else:
                parts.append(str(item))
        output = "\n".join(parts)
    elif isinstance(output, dict):
        output = output.get("content", str(output))
    elif not isinstance(output, str):
        output = str(output)
    
    # 处理转义的换行符（模型可能返回 \\n 而不是真正的换行）
    output = output.replace('\\n', '\n')
    
    # 处理转义的制表符
    output = output.replace('\\t', '\t')
    
    # 移除Markdown代码块标记
    output = re.sub(r'^```[\w]*\n?', '', output, flags=re.MULTILINE)
    output = re.sub(r'\n?```$', '', output, flags=re.MULTILINE)
    
    # 移除Markdown加粗标记
    output = re.sub(r'\*\*([^*]+)\*\*', r'\1', output)
    
    # 移除Markdown斜体标记
    output = re.sub(r'\*([^*]+)\*', r'\1', output)
    
    # 移除Markdown标题标记，保留内容
    output = re.sub(r'^#{1,6}\s*', '', output, flags=re.MULTILINE)
    
    # 移除多余空行（保留最多一个空行）
    output = re.sub(r'\n{3,}', '\n\n', output)
    
    # 清理首尾空白
    output = output.strip()
    
    return output


def print_agent_report(role, result, *, file=None):
    """Print exactly the same body the map panels consume."""
    title = AGENT_NAMES.get(role, role)
    print(f"\n{'─' * 50}\n  ▶ {title}Agent\n{'─' * 50}", file=file)
    body = result.get("output", "") if result.get("success") else f"[执行失败] {result.get('error')}"
    print(body, file=file, flush=True)


def run_emergency_response_stream(user_input: str):
    """
    运行应急救援响应（流式输出版本）
    使用 graph.stream() 实现实时输出
    """
    try:
        print("\n" + "=" * 60)
        print("启动应急响应流程...")
        print("=" * 60)

        disaster_info = parse_input(user_input)

        print(f"\n灾情识别:")
        print(f"  灾害类型: {disaster_info['type']}")
        print(f"  发生地点: {disaster_info['location']}")
        print(f"  严重程度: {disaster_info['severity']}")
        
        # 震源定位：如果检测到详细地址，进行精确定位
        if disaster_info.get("epicenter_address") and disaster_info["location"] == "待定位":
            print(f"\n📍 检测到震源位置: {disaster_info['epicenter_address']}")
            print("正在定位震源并识别所属行政区域...")
            
            try:
                from tools.langchain_tools import EpicenterLocationTool
                
                epicenter_tool = EpicenterLocationTool()
                location_result = epicenter_tool._run(disaster_info["epicenter_address"])
                
                # 解析定位结果
                import re
                
                # An address lookup can identify a weather district, but cannot establish an epicenter.
                
                # 提取行政区划
                province_match = re.search(r"所属省份：(.+)", location_result)
                city_match = re.search(r"所属城市：(.+)", location_result)
                district_match = re.search(r"所属区县：(.+)", location_result)
                adcode_match = re.search(r"行政区划代码：(\d+)", location_result)
                
                if province_match:
                    disaster_info["admin_province"] = province_match.group(1).strip()
                if city_match:
                    disaster_info["admin_city"] = city_match.group(1).strip()
                if district_match:
                    disaster_info["admin_district"] = district_match.group(1).strip()
                    disaster_info["location"] = district_match.group(1).strip()  # 更新为精确的区县
                if adcode_match:
                    disaster_info["admin_adcode"] = adcode_match.group(1)
                
                print("\n行政区查询结果（具体事发点由感知岗核验）：")
                print(f"  震源地址: {disaster_info['epicenter_address']}")
                print(f"  精确坐标: {disaster_info.get('epicenter_coordinates', '未知')}")
                print(f"  所属省份: {disaster_info.get('admin_province', '未知')}")
                print(f"  所属城市: {disaster_info.get('admin_city', '未知')}")
                print(f"  所属区县: {disaster_info.get('admin_district', '未知')}")
                print(f"  行政区划代码: {disaster_info.get('admin_adcode', '未知')}")
                
            except Exception as e:
                logger.warning(f"[Main] 震源定位失败: {str(e)}")
                print(f"\n⚠️ 震源定位失败: {str(e)}")
                print("将使用原始输入继续分析...")
                disaster_info["location"] = disaster_info["epicenter_address"]
        else:
            # 没有检测到详细地址，直接使用用户输入的地点
            if disaster_info["location"] == "未知地点":
                # 尝试从输入中提取地点
                import re
                location_patterns = [
                    r"([^\s]+(?:省|市|区|县|镇|乡|村))",  # 匹配省市区县等
                    r"([^\s]+(?:路|街|道|巷))",  # 匹配路街道巷
                ]
                for pattern in location_patterns:
                    match = re.search(pattern, user_input)
                    if match:
                        disaster_info["location"] = match.group(1)
                        break

        initial_state = create_initial_state(user_input, disaster_info)

        print("\n" + "=" * 60)
        print("工作流执行（并行协同模式）:")
        print("=" * 60 + "\n")

        graph = create_emergency_response_graph_v2()
        
        # 使用流式执行
        final_result = None
        
        for event in graph.stream(initial_state):
            # event 是一个字典，键是节点名，值是节点的返回状态
            for node_name, node_result in event.items():
                if node_name == "__start__" or node_name == "__end__":
                    continue
                
                # 跳过调度节点
                if "dispatch" in node_name:
                    continue
                
                # 获取 Agent 结果
                agent_results = node_result.get("agent_results", {})
                agent_result = agent_results.get(node_name, {})
                
                if not agent_result:
                    continue
                
                print_agent_report(node_name, agent_result)

            final_result = event
        
        # 输出最终结果
        print("\n" + "=" * 60)
        print("应急响应流程完成")
        print("=" * 60 + "\n")
        
        # 从最后一个事件获取最终状态
        if final_result:
            for node_name, node_result in final_result.items():
                if node_name == "supervisor":
                    return node_result
        
        return None

    except Exception as e:
        logger.error(f"[Main] 应急响应执行失败: {str(e)}", exc_info=True)
        print(f"\n系统错误: {str(e)}")
        return None


def run_emergency_response(user_input: str):
    """
    运行应急救援响应（使用并行工作流v2）
    """
    try:
        print("\n" + "=" * 60)
        print("启动应急响应流程...")
        print("=" * 60)

        disaster_info = parse_input(user_input)

        print(f"\n灾情识别:")
        print(f"  灾害类型: {disaster_info['type']}")
        print(f"  发生地点: {disaster_info['location']}")
        print(f"  严重程度: {disaster_info['severity']}")

        initial_state = create_initial_state(user_input, disaster_info)

        print("\n" + "=" * 60)
        print("工作流执行（并行协同模式）:")
        print("  阶段1: 灾情感知Agent")
        print("  阶段2: 人员定位 + 风险评估 + 通信保障 (并行)")
        print("  阶段3-1: 路径规划Agent (单独执行)")
        print("  阶段3-2: 医疗救援 + 资源调度 + 疏散引导 (并行，依赖路径规划)")
        print("  阶段4: 总指挥Agent (校验/整合/输出)")
        print("=" * 60 + "\n")

        graph = create_emergency_response_graph_v2()
        result = graph.invoke(initial_state)

        print("\n" + "=" * 60)
        print("应急响应结果")
        print("=" * 60)

        agent_results = result.get("agent_results", {})
        has_error = False

        # 按工作流阶段顺序输出
        phase_order = [
            ("阶段1: 灾情感知层", ["disaster_perception"]),
            ("阶段2: 情报层(并行)", ["personnel_location", "risk_assessment", "communication_support"]),
            ("阶段3: 行动层", ["path_planning", "medical_rescue", "resource_scheduling", "evacuation_guidance"]),
            ("阶段4: 总指挥决策", ["supervisor"]),
        ]

        for phase_name, agent_names in phase_order:
            print(f"\n{'=' * 50}")
            print(f"  {phase_name}")
            print(f"{'=' * 50}")

            for agent_name in agent_names:
                agent_result = agent_results.get(agent_name, {})
                print_agent_report(agent_name, agent_result)
                if not agent_result.get("success"):
                    has_error = True

        if result.get("error"):
            print(f"\n[系统错误] {result['error']}")
            has_error = True

        print("\n" + "=" * 60)
        if has_error:
            print("应急响应流程完成（部分失败）")
        else:
            print("应急响应流程完成")
        print("=" * 60 + "\n")

        return result

    except Exception as e:
        logger.error(f"[Main] 应急响应执行失败: {str(e)}", exc_info=True)
        print(f"\n系统错误: {str(e)}")
        return None


def main():
    """主函数"""
    print_banner()
    print_system_info()
    print_help()

    print("初始化多Agent系统...")
    try:
        _ = create_emergency_response_graph_v2()
        print("系统初始化完成（并行工作流v2）\n")
    except Exception as e:
        print(f"系统初始化警告: {str(e)}")
        print("部分功能可能受限，请检查配置\n")

    while True:
        try:
            user_input = input("请输入灾情信息 (或输入 help 查看帮助): ").strip()

            if not user_input:
                continue

            if user_input.lower() in ["exit", "quit"]:
                print("\n感谢使用，再见！\n")
                break
            elif user_input.lower() == "help":
                print_help()
                continue
            elif user_input.lower() == "info":
                print_system_info()
                continue
            elif user_input.lower() == "agents":
                print_agents()
                continue
            elif user_input.lower() == "tools":
                print_tools()
                continue
            elif user_input.lower() == "flow":
                print_workflow()
                continue
            elif user_input.split(maxsplit=1)[0].lower() == "incident":
                import shlex
                from incidents.cli import main as incident_main
                try:
                    incident_main(shlex.split(user_input)[1:] or ["--help"])
                except SystemExit:
                    pass  # argparse help/usage ends the subcommand, not the workstation
                continue

            # 使用流式输出
            current_cfg=load_rag_config()
            if current_cfg.get("chat_provider") == "dashscope" and not cloud_key(current_cfg):
                print("请在模型配置页填写百炼密钥，或设置进程环境变量 DASHSCOPE_API_KEY 后重启。")
                continue
            run_emergency_response_stream(user_input)

        except (KeyboardInterrupt, EOFError):
            print("\n\n检测到中断信号，正在退出...\n")
            break
        except Exception as e:
            logger.error(f"[Main] 处理用户输入失败: {str(e)}", exc_info=True)
            print(f"\n处理失败: {str(e)}\n")


if __name__ == "__main__":
    main()
