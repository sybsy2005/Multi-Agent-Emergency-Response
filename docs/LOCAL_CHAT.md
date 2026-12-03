# 本机模型启动与检查

本项目在此机器上使用 Ollama 的 `qwen3-vl:8b` 生成中文报告，使用本地 BGE ONNX 模型检索预案。九个角色共用一个聊天模型。模型调用地址为 `http://127.0.0.1:11434`，设置见 `config/rag.yml`。地图、天气、网页搜索仍访问各自的服务，通知和部分应急业务工具仍返回演练数据。

在项目根目录运行：

```powershell
ollama list
.\.venv-baseline\Scripts\python.exe -X utf8 main.py
```

如果 Ollama 服务未启动，可打开 Ollama，或在另一个终端运行 `ollama serve`。本机模型已存在；在其他机器首次部署时用 `ollama pull qwen3-vl:8b` 获取权重，按 `requirements.txt` 安装 Python 依赖，再运行 `python -m model.download_bge` 下载向量模型。运行中可用 `ollama ps` 查看实际模型、上下文长度和 GPU 占用方式。

本次演练输入为“洪水 演练县 发生内涝，现场情况待核实（虚构演练，请区分模拟与实测）”。使用虚构地名时，真实地理编码和路线接口可能没有有效结果。文字入口不会自动分析视频。

如需切回先前的云模型，仅将 `config/rag.yml` 的 `chat_provider` 改成 `dashscope` 并重启进程。云模型的账号、地域和可用模型 ID 需单独确认，向量模型可继续在本地运行。
