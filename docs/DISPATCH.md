# 指挥派单与现场收件箱

项目根目录执行。工作台沿用 `main.py incident` 的命令行界面，在本机 PostgreSQL 的演练收件箱投递指令。

```powershell
.\.venv-baseline\Scripts\python.exe -X utf8 -m incidents.start_db
.\.venv-baseline\Scripts\python.exe -X utf8 main.py incident dispatch demo --out outputs/phase3
```

每次运行新建独立演练，保留前一次队伍签收和车辆占用状态。两支队伍用两个独立数据库会话同时申请同一辆车，获配队伍取决于数据库锁的竞争结果。v1 是东侧待命。东桥现场核实记录 #2 到达后，指挥员签发 v2 调整集结点；西侧备选路线仍待核实。模拟一队领取并签收新版，二队保留旧回执。记录中的现实时间是数据库事务、领取和签收的时间；早上 09 时段为同一脚本的演练观测时间。

将演练输出中的事件 UUID 赋给 `$incidentId`、任务 UUID 赋给 `$orderId`，即可复查或继续。以下两种查询不改变签收状态：

```powershell
$py = '.\.venv-baseline\Scripts\python.exe'
& $py main.py incident dispatch --profile $incidentId --as 值班指挥员 board $orderId
& $py main.py incident dispatch --profile $incidentId --as 现场二队 board $orderId
```

模拟二队重新上线时，先领取新版，再明确签收。指挥员可以在这两步之间刷新工作台，观察“已领取新版，待签收”。

```powershell
& $py main.py incident dispatch --profile $incidentId --as 现场二队 receive $orderId
& $py main.py incident dispatch --profile $incidentId --as 现场二队 ack $orderId --version 2
```

| 操作 | 可用岗位 | 事务及重试规则 |
|---|---|---|
| list / board | 指挥员、获派队伍 | 指挥员看全体。队伍仅看本队回执、用车申请和已领取的指令正文。 |
| issue | 指挥员 | 批准并签发 v1；指令和每队待投递记录一起提交。相同任务 UUID 及内容重试返回原 v1。 |
| receive / ack | 获派队伍 | 领取返回最新版本；签收只作用于明确指定的已领取版本。旧回执重传不提高签收版本。 |
| reserve | 已签收当期指令的获派队伍 | 客户端生成申请 UUID；相同编号重试复用原结果。车辆行锁及数据库唯一约束保证一车最多一笔有效预留，冲突申请也留档。 |
| change / cancel | 指挥员 | 提交期望版本、正文、原因和请求 UUID；版本冲突要求刷新。可用 --evidence 引用本事件当前有效的核实报告。每次变更或撤销都要逐队重新签收。 |
| release | 持车队伍或指挥员 | 按获配申请 UUID 登记归还原因。签收改道、撤销任务不会自动认定实车已返还。 |

参数可用 `main.py incident dispatch <操作> --help` 查看。执行 `enroll` 是本机演练管理员操作，只在标记为演练的事件上登记岗位与车辆。每场演练的资源池独立。演练岗位凭据保存在当前 Windows 用户目录；同一台演练机可用 `--profile / --as` 切换测试岗位，普通业务函数按随机凭据校验身份。也可从进程环境变量 `DISPATCH_TOKEN` 读取单一岗位凭据。导出的运行记录不含凭据。当前没有连接真实短信、车载设备或组织账号。

## 东桥演练授权核查


在“总指挥签收核查”中，默认按台账核查当日判断条款有效性。日期试算使用北京时间，仅替换条款判定日；指令、收件回执和当班岗位取自页面标示的数据库快照。到期时仍可点击原条款查看截止日与原文。
