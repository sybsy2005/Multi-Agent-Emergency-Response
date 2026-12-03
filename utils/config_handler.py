import os
from pathlib import Path
from tempfile import NamedTemporaryFile

import yaml
from utils.path_tool import get_abs_path

CONFIG_DIR = Path(get_abs_path("config"))


def rag_config_path():
    return Path(os.environ.get("EMERGENCY_RAG_CONFIG", CONFIG_DIR / "rag.yml"))


def load_yaml(path, encoding="utf-8"):
    with Path(path).open(encoding=encoding) as stream:
        return yaml.safe_load(stream)


def load_rag_config(config_path=None, encoding="utf-8"):
    return load_yaml(config_path or rag_config_path(), encoding)


def save_rag_config(config):
    path = rag_config_path()
    with NamedTemporaryFile(dir=path.parent, delete=False, suffix=".tmp") as temp:
        staging = Path(temp.name)
    try:
        staging.write_text(yaml.safe_dump(config, allow_unicode=True, sort_keys=False), encoding="utf-8")
        staging.replace(path)
    finally:
        staging.unlink(missing_ok=True)


def load_prompts_config(config_path=CONFIG_DIR / "prompts.yml", encoding="utf-8"):
    return load_yaml(config_path, encoding)


def load_agent_config(config_path=CONFIG_DIR / "agent.yml", encoding="utf-8"):
    return load_yaml(config_path, encoding)


rag_conf = load_rag_config()
prompts_conf = load_prompts_config()
agent_conf = load_agent_config()
