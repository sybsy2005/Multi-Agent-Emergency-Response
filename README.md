# 基于多 Agent 的应急救援指挥系统

从 `main.py` 启动。想看一次灾情怎么走，按 **入口 → 工作流 → 岗位 → 工具** 的顺序读代码。

## 从哪里读代码

| 想看什么 | 从哪里开始 |
|---|---|
| 谁先执行，哪些岗位并行 | [graph/graph.py](graph/graph.py) 定义首轮流程；[graph/state.py](graph/state.py) 定义共享数据。 |
| 一个岗位怎样研判 | [Agent](Agent/) 下按岗位名找实现，例如 [灾情感知](Agent/disaster_perception.py)。同一岗位的提示词在 [prompts](prompts/)；可用工具登记在 [tools/langchain_tools.py](tools/langchain_tools.py)。 |
| 一份预案怎样被检索和引用 | [knowledge](knowledge/) 存原始资料；[rag](rag/) 负责文档解析、证据检索、Neo4j 图谱和 Milvus 向量索引。 |
| 怎样切换模型 | [model/factory.py](model/factory.py) 建立聊天与向量模型客户端。[models](models/) 存放下载到本机的 BGE 权重。 |
| 一条指令怎样签发和签收 | [incidents](incidents/) 管理事件、队伍、车辆、任务版本和回执。 |
| 网页从哪里取数据 | [webconsole/server.py](webconsole/server.py) 提供接口，[webconsole/static](webconsole/static/) 存前端页面和交互代码。 |
| 日志、配置、密钥怎样读取 | [utils](utils/) 存各模块共用的读取、凭据和缓存代码。 |

[docs](docs/) 存使用手册，[examples](examples/) 存演练输入，[outputs](outputs/) 存报告和历史结果。`logs/` 是运行日志，`.incident-local/` 是这台机器的服务数据、账号和加密凭据。

## 配置改哪里

| 文件 | 用途 |
|---|---|
| [config/milvus.yml](config/milvus.yml) | Milvus 服务地址和集合命名空间。命名空间参与集合名计算；连接已有知识库时沿用原值。 |
| [config/amap.yml](config/amap.yml) | 高德网页地图的 JS Key、安全密钥和地形选项。保存后刷新地图；填写方法见[指挥台手册](docs/WEB_CONSOLE.md)。 |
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

打开 [本机指挥台](http://127.0.0.1:8780/)。使用现有知识库前，启动原有 Neo4j 实例和 Milvus 服务。知识库的启动、迁移和核验命令见[知识库手册](docs/KNOWLEDGE.md)，本地模型与事件数据库分别见[模型手册](docs/LOCAL_CHAT.md)和[事件手册](docs/INCIDENTS.md)。

常用维护入口按所属模块存放。从项目根目录用项目解释器执行 `-m incidents.start_db` 启动事件数据库，`-m model.download_bge` 下载或校验权重，`-m rag.milvus_kb verify` 回读现有向量索引。

