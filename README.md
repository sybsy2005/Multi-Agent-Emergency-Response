# 基于多 Agent 的应急救援指挥系统

面向应急值班、桌面演练和历史事件复盘的辅助研判工作台。值班员录入首报后，8 个专业岗位智能体分别研判灾情、人员、风险、通信、路线、资源、医疗和疏散，总指挥智能体汇总各岗意见，形成可按章节阅读的预案。收到现场补报后，可以在同一事件里修订方案，保留前后轮次供复盘。

## 解决哪些需求

| 工作场景 | 在指挥台上可以做什么 |
|---|---|
| 首报只有几句话，各岗位却需要同时开始研判 | 输入事发地点和已知情况，让各岗从同一份报文出发，分别给出判断、待核事项和建议行动。值班员可以从总预案回看某个岗位的意见。 |
| 道路封闭或接应点变更，上一轮路线已经过时 | 补报受影响的道路或入口，在地图上查看需要重新核算的路线，对照疏散目的地和预计步行时间。现场通行条件和接收能力留待核实。 |
| 研判引用了某项要求，需要找到预案原文 | 按问题或条款关键词检索专业资料，从命中片段回到来源文件，在图谱中查看相关章节与主题。 |
| 演练结束后，需要解释当时为何这样决策 | 按轮次回看当时已收到的报文、岗位意见与最终预案。历史推演先用该时点已知的信息独立拟案，再与实际处置记录对照。 |

## 技术设计

- **多智能体编排（LangGraph + LangChain）**。首轮从灾情感知开始，人员定位、风险评估和通信保障并行研判。路径规划给出候选路线后，资源调度、医疗救援和疏散引导再并行形成岗位意见，由总指挥汇总。共享状态保存各岗位结果和工具返回的数据。[工作流定义](graph/graph.py)
- **按补报修订**。例如道路封闭后，系统识别受影响的路线，重新核路并更新相关岗位意见，其他岗位沿用上一轮结果。总指挥汇总失败时可以单独重试，已完成的岗位结果仍可查看。[轮次修订实现](exercises/round_revision.py)
- **知识检索与溯源（RAG）**。系统将预案按章节和段落切分，用中文 BGE 等向量模型编码片段。Milvus 检索语义相近的内容，Neo4j 保存来源、条款和主题的关系，工作台用三维图谱展示这些关联。[知识库实现](rag/)
- **地图与路线校验**。接入高德地点查询和路径规划，把出入口、集结点、接收设施和路线画在同一张图上。系统检查候选路线是否经过已报告的封闭路段，并保留地图工具返回的距离和耗时供对照。[路线规划实现](tools/assessment_routes.py)
- **模型接入**。聊天模型和向量模型分别配置。聊天可使用 Ollama 本地服务或云端提供方，中文检索可使用本地 BGE 权重。管理员可以在网页中测试连接、启用配置，并调整检索阈值和返回条数。[模型客户端](model/factory.py)

## 界面演示

点击截图可查看原图。

<table>
  <tr>
    <td width="50%" valign="top"><a href="assets/screenshots/01-situation-map.png"><img src="assets/screenshots/01-situation-map.png" alt="综合态势" width="100%"></a><br><strong>综合态势</strong><br>在地图上对照候选路线耗时、最新补报和岗位研判。</td>
    <td width="50%" valign="top"><a href="assets/screenshots/02-drill-list.png"><img src="assets/screenshots/02-drill-list.png" alt="演练事件" width="100%"></a><br><strong>演练事件</strong><br>按名称、地区或归档日期查找演练。</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="assets/screenshots/03-drill-archive.png"><img src="assets/screenshots/03-drill-archive.png" alt="演练档案" width="100%"></a><br><strong>演练档案</strong><br>从初始灾情回看最终预案、岗位意见与依据。</td>
    <td width="50%" valign="top"><a href="assets/screenshots/04-command-report.png"><img src="assets/screenshots/04-command-report.png" alt="综合指挥报告" width="100%"></a><br><strong>综合指挥报告</strong><br>按章节阅读方案校验、资源冲突和各岗位任务。</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="assets/screenshots/05-replay-review.png"><img src="assets/screenshots/05-replay-review.png" alt="历史推演复盘" width="100%"></a><br><strong>历史推演复盘</strong><br>以泸定地震为例，对照当轮独立预案与当时的处置记录。</td>
    <td width="50%" valign="top"><a href="assets/screenshots/06-replay-plan.png"><img src="assets/screenshots/06-replay-plan.png" alt="推演行动方案" width="100%"></a><br><strong>推演行动方案</strong><br>逐组查看已知信息、待核事项、建议行动和回报条件。</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="assets/screenshots/07-knowledge-graph.png"><img src="assets/screenshots/07-knowledge-graph.png" alt="知识图谱全景" width="100%"></a><br><strong>知识图谱全景</strong><br>按来源文件筛选节点，浏览预案之间的关联。</td>
    <td width="50%" valign="top"><a href="assets/screenshots/08-knowledge-node.png"><img src="assets/screenshots/08-knowledge-node.png" alt="知识节点详情" width="100%"></a><br><strong>知识节点详情</strong><br>选中“预警”主题，查看来源文件与相邻条款。</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="assets/screenshots/09-model-settings.png"><img src="assets/screenshots/09-model-settings.png" alt="模型配置" width="100%"></a><br><strong>模型配置</strong><br>选择本地或云端模型，测试连接后启用。</td>
    <td width="50%" valign="top"><a href="assets/screenshots/10-retrieval-settings.png"><img src="assets/screenshots/10-retrieval-settings.png" alt="知识库配置" width="100%"></a><br><strong>知识库配置</strong><br>调整文档分块、检索条数和向量召回阈值。</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="assets/screenshots/11-account-management.png"><img src="assets/screenshots/11-account-management.png" alt="账号管理" width="100%"></a><br><strong>账号管理</strong><br>查看账号角色、启用状态和最近登录时间。</td>
    <td width="50%"></td>
  </tr>
</table>

## 从哪里读代码

| 想看什么 | 从哪里开始 |
|---|---|
| 谁先执行，哪些岗位并行 | [graph/graph.py](graph/graph.py) 定义首轮流程；[graph/state.py](graph/state.py) 定义共享数据。 |
| 一个岗位怎样研判 | [Agent](Agent/) 下按岗位名找实现，例如 [灾情感知](Agent/disaster_perception.py)。岗位提示词在 [Agent/prompts](Agent/prompts/)，可用工具登记在 [tools/langchain_tools.py](tools/langchain_tools.py)。 |
| 演练、推演与轮次怎样管理 | [exercises/activities.py](exercises/activities.py) 管理活动、历史案例和归档，[exercises/quake_run.py](exercises/quake_run.py) 执行研判，[exercises/round_revision.py](exercises/round_revision.py) 处理补报后的修订。[exercises/cli.py](exercises/cli.py) 提供交互式研判。 |
| 一份预案怎样被检索和引用 | [knowledge](knowledge/) 存原始资料；[rag](rag/) 负责文档解析、证据检索、Neo4j 图谱和 Milvus 向量索引。 |
| 怎样切换模型 | [model/factory.py](model/factory.py) 建立聊天与向量模型客户端。`models/` 存放下载到本机的 BGE 权重。 |
| 报文和现场业务在哪里 | [incidents/report_input.py](incidents/report_input.py) 解析灾情输入。[incidents](incidents/) 管理事件、队伍、车辆、任务版本和回执。 |
| 网页和接口在哪里 | [frontend/static](frontend/static/) 存页面、样式、脚本和静态资源。[webconsole/server.py](webconsole/server.py) 提供 HTTP 接口，[webconsole/assets.py](webconsole/assets.py) 把浏览器使用的资源地址映射到前端目录。 |
| 账号、系统设置和地图服务在哪里 | [webconsole/admin](webconsole/admin/) 负责账号、验证码和系统设置，[webconsole/maps](webconsole/maps/) 负责地图代理、险情定位和疏散路线。 |
| 日志、配置、密钥怎样读取 | [utils](utils/) 存各模块共用的读取、凭据和缓存代码。 |

现场回执和东桥安置演练需在本机准备 `examples/field/` 和 `examples/placement/` 下的演练数据。`outputs/` 存报告和历史结果，`logs/` 存运行日志，`.incident-local/` 存这台机器的服务数据、账号和加密凭据。

### 前端目录

| 目录 | 内容 |
|---|---|
| [frontend/static](frontend/static/) | 工作台入口、登录、主导航与公共基础样式 |
| [map](frontend/static/map/)、[knowledge](frontend/static/knowledge/) | 综合态势地图、知识库与银河图谱 |
| [archives](frontend/static/archives/)、[admin](frontend/static/admin/) | 演练和推演档案、岗位依据、账号管理与系统设置 |
| [shared](frontend/static/shared/)、[assets](frontend/static/assets/)、[vendor](frontend/static/vendor/) | 公共样式、报告排版、图片和第三方浏览器资源 |
| [frontend/galaxy](frontend/galaxy/)、[frontend/tests](frontend/tests/) | Galaxy View 适配与构建源码、前端交互测试 |

## 配置改哪里

| 文件 | 用途 |
|---|---|
| [config/milvus.yml](config/milvus.yml) | Milvus 服务地址和集合命名空间。命名空间参与集合名计算；连接已有知识库时沿用原值。 |
| [config/amap.example.yml](config/amap.example.yml) | 高德网页地图配置模板。首次配置时复制为 `config/amap.yml`，填入自己的 JS Key 和安全密钥，保存后刷新地图。 |
| [config/rag.yml](config/rag.yml) | 聊天模型、向量模型、资料目录、默认召回数，以及 Neo4j 地址、数据库、用户名和图谱空间。网页“验证并启用”会写回模型配置。 |
| [config/agent.yml](config/agent.yml) | 岗位模型映射等设置。首轮执行顺序在工作流代码中。 |
| [config/prompts.yml](config/prompts.yml) | 岗位名与提示词文件的对应关系。 |

本机已有的地图、百炼和数据库凭据由 Windows 当前用户加密保存。新机器可在模型配置页录入聊天或向量服务密钥；地图密钥和数据库密码可通过进程环境变量 `AMAP_API_KEY`、`NEO4J_PASSWORD` 提供。开启 Milvus 认证时可提供 `MILVUS_TOKEN`。调整数据库连接后重启应用。

## 运行

在项目根目录打开 PowerShell。已有环境可直接启动；首次安装使用 Python 3.13 和根目录的唯一依赖清单。

```powershell
py -3.13 -m venv .venv-baseline
.\.venv-baseline\Scripts\python.exe -m pip install -r requirements.txt
```

| 入口 | 命令 |
|---|---|
| 网页指挥台 | `.\.venv-baseline\Scripts\python.exe -X utf8 main.py web --port 8780` |
| 九岗交互研判 | `.\.venv-baseline\Scripts\python.exe -X utf8 main.py` |
| 事件台账命令 | `.\.venv-baseline\Scripts\python.exe -X utf8 main.py incident --help` |

打开 [本机指挥台](http://127.0.0.1:8780/)。使用现有知识库前，启动原有 Neo4j 实例和 Milvus 服务。

常用维护入口按所属模块存放。从项目根目录用项目解释器执行 `-m incidents.start_db` 启动事件数据库，`-m model.download_bge` 下载或校验权重，`-m rag.milvus_kb verify` 回读现有向量索引。

