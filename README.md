# 基于多 Agent 的应急救援指挥系统

## 项目简介

设计并实现一个面向地震、城市洪涝、建筑火灾等灾害的多智能体应急救援辅助决策系统。系统在收到灾情首报后，尽快分析主要风险、确定处置优先级、提出救援力量调配建议，并随续报调整建议和地图态势，为指挥员及时决策提供依据。重点验证系统能否及时识别生命安全风险，提出符合资源条件的处置建议，并让指挥员直观查到相关区域、设施和路线。从而保护人民生命安全、降低伤亡风险和减少灾害损失。

## 项目解决的需求

| 传统救援指挥中的难点 | 系统如何辅助处置 | 对指挥员的帮助 |
|---|---|---|
| **首报信息零散，优先核查什么难以判断。** 例如建筑火灾首报可能只提到起火楼层和有人被困，人员数量、位置和通道情况仍待核实。 | 灾情感知、人员定位和风险评估岗位围绕同一份报文研判，列出涉及生命安全的线索、建议优先处理的任务及待核事项。 | 接报后即可查看应先核查哪些人员、区域和通道，向现场追问时更有针对性。 |
| **多支队伍分别研判，力量调配容易出现冲突。** 消防进场、伤员转运和群众疏散可能同时占用同一出入口。 | 资源调度、医疗救援和疏散引导岗位分别提出需求，总指挥汇总任务和路线冲突，列出需要确认的集结点、转运目的地和接收条件。 | 可在下达指令前对照各岗需求与已知资源，判断哪些任务可以并行、哪些需要调整顺序或补充力量。 |
| **地点描述分散在报文中，查图与核路需要反复切换。** 知道附近有医院或避难场所，还要弄清从哪个入口出发、沿哪条路到达。 | 综合态势图集中标注事发区域、设施、出入口和集结点，并展示候选路线的路径、距离和预计耗时。 | 可以在一张图上对照路线和目的地，明确需要向现场确认的路段与接收设施。 |
| **现场变化快，旧方案容易继续流转。** 道路封闭、接应点转移或医院拒收，都可能只影响原方案中的一部分任务。 | 系统按轮次关联首报与续报，针对受影响的路线和岗位更新建议，并保留前一轮结果。 | 指挥员能看到哪条路线需要改、哪些任务可继续执行，减少重复核对整份预案的工作。 |
| **应急条款分散，临时翻查难以兼顾速度和准确性。** 同一措施可能受灾种、职责或启动条件限制。 | 知识库结合关键词、语义向量和图谱关系检索预案，返回相关条款、适用条件和原文位置。 | 可以从岗位建议回查依据，核对条款是否适用于当前灾情。 |
| **事后复盘难以还原当时掌握的信息。** 只看最终报告，很难解释某条路线为何启用、又为何撤回。 | 演练档案按轮次保存报文、岗位意见和预案。历史推演可将当轮方案与随后披露的实际处置记录对照。 | 复盘时能定位判断依据和调整时点，用具体案例检查是否遗漏风险、是否需要修改协同流程。 |

## 核心技术

### 多智能体编排与工具调用

系统使用 **LangGraph** 的 `StateGraph` 定义岗位依赖，通过 `Send` 将任务分发给可并行执行的岗位。首轮先由灾情感知提取事件信息，再并行开展人员定位、风险评估和通信研判。路径规划完成后，资源调度、医疗救援和疏散引导并行拟案，最后由总指挥汇总。各岗位使用独立提示词，通过 **LangChain** 工具接口调用地点查询、路径规划和知识检索。共享状态记录各岗输出和工具结果，补报时可只重跑受影响的岗位。[工作流](graph/graph.py) · [工具定义](tools/langchain_tools.py) · [补报修订](exercises/round_revision.py)

### RAG 知识库与混合检索

1. **文档解析与分块。** 支持导入 Markdown、纯文本、文本型 PDF 和 Word（DOCX）。解析时识别标题、章节编号、段落和 Word 表格行，保留条款所属章节。长段落默认以 **360 个字符**为上限，优先在句末标点或换行处切分，其次选逗号、顿号或空白，必要时按长度截断。管理员也可选择定长切分。片段保存来源文件、章节路径及页码或段落位置，便于回查原文。[文档解析](rag/graph_import.py) · [分块实现](rag/professional.py)
2. **三路召回。** 关键词检索采用 **BM25**，并对完整短语命中加分，适合查条款名称和专业术语。语义检索使用用户配置的**向量模型**编码问题和片段，通过 **Milvus** 按余弦相似度匹配不同表述。图谱检索使用 **Neo4j** 中的实体、别名和关系匹配职责、执行条件、回报对象等信息。
3. **排序融合与证据返回。** 三路结果通过**加权倒数排名融合（RRF）**合并。查询涉及职责、条件或流程时，提高图谱结果的权重。默认向网页查询返回 5 条结果、向岗位智能体返回 3 条，结果携带原文片段、出处和关联路径。向量服务不可用时，系统仍可使用关键词和图谱检索。[混合检索与排序](rag/knowledge_graph.py) · [检索参数](utils/knowledge_options.py)

### 后端、数据存储与前端

| 模块 | 技术 | 项目中的用途 |
|---|---|---|
| Web 后端 | Python 3.13、`http.server` | 使用 `ThreadingHTTPServer` 处理并发请求，继承 `BaseHTTPRequestHandler` 实现 GET、POST 和 JSON 接口，提供研判、归档、配置和地图代理服务。[后端入口](webconsole/server.py) |
| 模型接入 | Ollama、云端模型 API、ONNX Runtime | 用户可以分别选择用于九个智能体研判的聊天模型和用于知识检索的向量模型。支持本机 Ollama 和云端模型 API，内置中文 BGE 使用 ONNX Runtime 生成向量。[模型接入](model/factory.py) |
| 业务数据 | PostgreSQL、SQLite | PostgreSQL 通过 psycopg 存储事件台账、任务和回执。SQLite 保存本地账号、角色等管理数据。[事件存储](incidents/store.py) · [账号管理](webconsole/admin/accounts.py) |
| 地图与可视化 | 原生 HTML/CSS/JavaScript、高德地图、Three.js | 指挥台展示设施、出入口和候选路线，结合道路封闭信息校验路径；知识库使用三维图谱浏览资料、条款与主题关系。[地图模块](frontend/static/map/) · [图谱前端](frontend/galaxy/) |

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
| 怎样接入模型服务商 | [模型服务商定义](utils/model_profiles.py) 管理云端 API 地址和密钥环境变量，[模型工厂](model/factory.py) 根据当前配置建立聊天与向量模型客户端。 |
| 报文和现场业务在哪里 | [incidents/report_input.py](incidents/report_input.py) 解析灾情输入。[incidents](incidents/) 管理事件、队伍、车辆、任务版本和回执。 |
| 网页和接口在哪里 | [frontend/static](frontend/static/) 存页面、样式、脚本和静态资源。[webconsole/server.py](webconsole/server.py) 提供 HTTP 接口，[webconsole/assets.py](webconsole/assets.py) 把浏览器使用的资源地址映射到前端目录。 |
| 账号、系统设置和地图服务在哪里 | [webconsole/admin](webconsole/admin/) 负责账号、验证码和系统设置，[webconsole/maps](webconsole/maps/) 负责地图代理、险情定位和疏散路线。 |
| 日志、配置、密钥怎样读取 | [utils](utils/) 存各模块共用的读取、凭据和缓存代码。 |

### 前端目录

| 目录 | 内容 |
|---|---|
| [frontend/static](frontend/static/) | 工作台入口、登录、主导航与公共基础样式 |
| [map](frontend/static/map/)、[knowledge](frontend/static/knowledge/) | 综合态势地图、知识库与银河图谱 |
| [archives](frontend/static/archives/)、[admin](frontend/static/admin/) | 演练和推演档案、岗位依据、账号管理与系统设置 |
| [shared](frontend/static/shared/)、[assets](frontend/static/assets/)、[vendor](frontend/static/vendor/) | 公共样式、报告排版、图片和第三方浏览器资源 |
| [frontend/galaxy](frontend/galaxy/) | Galaxy View 适配与构建源码 |

## 用户自定义模型

管理员在 **系统设置 → 模型配置** 中分别配置聊天模型和向量模型。例如，可以让九个智能体使用云端聊天模型生成岗位报告，同时在本机完成知识库的向量检索。

| 接入方式 | 如何配置 |
|---|---|
| 本机 Ollama | 填写本机服务地址（如 `http://127.0.0.1:11434`），选择该实例已安装的模型。聊天模型还可设置上下文长度和单次生成的 token 上限。 |
| 云端聊天模型 | 选择阿里云百炼、DeepSeek、Kimi、智谱、火山方舟或硅基流动，填写账号可用的模型 ID 和 API Key。系统根据所选服务商连接对应的 API。 |
| 知识库向量模型 | 可选择内置中文 BGE、本机 Ollama 向量模型，或通过百炼、智谱、硅基流动接入支持的向量模型。 |

填写后点击**测试连接**检查当前配置，再点击**验证并启用**。新启用的聊天模型从下一轮研判起供八个专业岗位和总指挥共同使用。

**服务商 API 地址**集中在 `utils/model_profiles.py` 的 `CLOUD_PROVIDERS` 中定义。例如，DeepSeek 的 `base_url` 为 `https://api.deepseek.com/v1`，硅基流动为 `https://api.siliconflow.cn/v1`。接入新的 OpenAI 兼容服务时，可在该表登记服务商名称、API 基础地址、密钥环境变量名和示例模型 ID，供配置页面选择。百炼通过 DashScope SDK 连接。[服务商定义](utils/model_profiles.py) · [接入实现](model/factory.py)

## 项目配置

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

