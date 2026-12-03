# 东桥演练：转移路线、安置容量与属地依据

在项目根目录重跑：

```powershell
.\.venv-baseline\Scripts\python.exe -X utf8 main.py incident placement demo --out outputs/phase5
```

演练复用现场台账的疑似封路、现场核实和离线补传。后续报告逐段核实备选道路并登记待转移组人数。路网节点为虚构的 WGS84 坐标，路程来自 PostGIS 对折线的地理长度计算；没有使用真实道路通行信息。演练方案可以实际占用**本事件的演练名额**。人数分配、车辆派出、人员抵达和入住是不同状态。

**计算方法。** 先按本次计算时刻回放届时已收到的现场报告。每个路段对应一个分区和台账对象。保留未被较新待核线索质疑且在条款有效观测时限内的核实开放路段；确认封闭、无记录、证据冲突及开放观测过期的路段被排除。系统同时计算原地图最短路和筛选后最短路，记录节点、逐段证据与距离。候选设施依有效路程排序，在可用名额内分配，并单列缺口。未知或过期容量不参与分配。

**容量口径。** 已入住人数及外部预留由安置点管理员回报。外部预留须排除本系统已登记的占位。计算时另行扣除其他转移组的有效预留；再次测算本组能使用自己的原名额。新预留与替换本组旧预留在同一事务提交。客户端重传同一个请求 UUID 时返回原方案。若人员随后实际入住，应与管理方对账，更新入住快照并释放相应预留。当前演练资源池按事件隔离；接入实况时跨事件预留需要设施方统一台账，因此实况入口仅供测算。

**预案依据。** `examples/placement/policies.json` 将原文编号关联到辖区、灾种、来源性质、版本、生效日期及支持的计算规则。有效区间左闭右开。先严格过滤，再用本机 BGE 在相应主题内排序。辖区不符、缺条款、现行依据冲突或规则不受支持时，停止自动分配。每份结果保存条款原文、文件行号、文件 SHA-256、索引代号和当时的预留数据。这些演练材料随场景存放在 `examples/placement/`。

| 本机操作 | 用法 |
|---|---|
| 加载路网与容量快照 | `incident placement --profile 事件UUID --as 值班指挥员 load 快照.json`，格式见 `examples/placement/东桥演练路网.json` |
| 预演 / 预留 | `incident placement --profile 事件UUID --as 值班指挥员 plan 东片区待转移组 --exercise-as-of 2026-11-26T09:30:00+08:00`；加入 `--reserve --request-id UUID` 保存有效演练占位 |
| 回看 / 释放 | `incident placement --profile 事件UUID --as 值班指挥员 show 方案UUID` 或 `release 方案UUID` |
| 旁建新条款索引 | `incident placement index-build 目录名 清单路径 --stage-only`，返回索引代号 |
| 启用或回切 | `incident placement index-switch 目录名 索引代号`，原版本及历史方案均保留 |

以上命令可接在 `main.py` 后，或从原交互终端输入。Agent 的 `knowledge_search` 可传入 `policy_scope`，包含 catalog、jurisdiction、hazard、exercise、on_date 和 topic（route / capacity / shortfall），命中时返回可回查的条款；缺失时不会用通用检索结果替代属地依据。
