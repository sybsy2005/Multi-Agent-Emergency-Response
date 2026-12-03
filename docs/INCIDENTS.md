# 事件接报与现场核实

在项目根目录使用 PowerShell。事件入口直接操作 PostgreSQL，报告、证据引用和观测位置可跨进程读取。使用独立的演练事件即可体验完整流程。

```powershell
.\.venv-baseline\Scripts\python.exe -X utf8 -m incidents.start_db
.\.venv-baseline\Scripts\python.exe -X utf8 main.py incident demo --out outputs/phase2
```

每次演练都会创建新的 UUID。将结果中的 UUID 赋给 `$incidentId`，可只看收到某一条报告时的态势：

```powershell
.\.venv-baseline\Scripts\python.exe -X utf8 main.py incident show $incidentId --through 1
.\.venv-baseline\Scripts\python.exe -X utf8 main.py incident show $incidentId --through 2
.\.venv-baseline\Scripts\python.exe -X utf8 main.py incident show $incidentId --json
```

也可以从原交互终端输入 `incident demo`、`incident show <UUID>` 或 `incident --help`。手工录入时，用 `incident new --title 标题 --hazard 洪水 --area 东片区 --exercise` 建立演练事件，再通过下列子命令操作：

| 子命令 | 含义 |
|---|---|
| report | 首报、续报、补传。记录区域、对象、原文、来源消息编号、观测时间和数据库接收时间。可选 WGS84 经纬度。 |
| verify | 针对同一对象的既有报告追加现场核实，必须给出 `--target 原报告序号` 和 `--verifier 核实人`。 |
| correct | 保留原文，追加明确引用和更正理由（message），用于修订原观测时刻的记录。 |
| add-area | 为同一事件增加分区。同名道路在不同分区独立维护版本。 |
| show | 按接收顺序展示每条报告后的变化、核实人及依据；支持历史截点与 JSON。 |

道路用 `--fact-type road --value closed/open/unknown`；人数用 `--fact-type headcount --value 非负整数`，表示同一区域、同一组人的数量快照。应使用稳定的对象名。来源使用本队自己的消息编号：同一事件、来源及编号的同内容重传幂等，不同内容重用编号会被拒绝。

系统按观测时间选取已核实证据，按接收序号还原当时已知的情况。较晚的待核线索可以提示复核，但不能解除已确认的封闭。相同观测时间出现互相矛盾的核实结论时显示冲突和证据编号，直到有更正或更新的核实。核实人字段为值班录入，本阶段未接入队员账号认证或电子签名。

项目数据库只监听本机 `127.0.0.1:55438`。数据及连接配置保存在当前用户的 `%LOCALAPPDATA%\EmergencyCommandPG17`，勿公开其中的凭据。开机后可重运行启动脚本；已安装时可离线启动，不新建事件或覆盖数据。如使用已有 PostgreSQL，请预先启用 PostGIS，向应用账号授予创建业务 schema 的权限，并在进程环境中设置 `INCIDENT_DATABASE_URL`。Windows 运行包来源为 [PostgreSQL 官方指引](https://www.postgresql.org/download/windows/) 和 [OSGeo PostGIS Windows 发行目录](https://download.osgeo.org/postgis/windows/pg17/)。
