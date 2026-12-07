"""Parse incoming exercise reports into the incident fields used by the workflow."""
from utils.logger_handler import logger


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
    from incidents.response_points import reported_points
    points=reported_points(user_input)
    if points.get("assembly"):
        disaster_info["team_origin_coordinates"]=points["assembly"]["coordinates"]
        disaster_info["team_staging"]=points["assembly"]
    if points.get("pickup"):
        disaster_info["rescue_origin_coordinates"]=points["pickup"]["coordinates"]
        disaster_info["pickup_label"]=points["pickup"]["label"]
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
