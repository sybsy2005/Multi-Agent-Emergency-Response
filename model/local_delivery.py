"""Visible, schema-bound text delivery for the project's local Qwen3-VL GGUF benchmark."""
from contextvars import ContextVar
import json
from urllib.parse import urlparse

import requests


brief_runtime = ContextVar('brief_runtime', default=None)


ANSWER_SCHEMA = {
    "type":"object", "properties":{
        "stale_vehicle_teams":{"type":"array","items":{"type":"string"}},
        # Public identifier syntax of this exercise. No roster enum, correct IDs,
        # expected list lengths, answer key or seat-count hints are supplied.
        "unconfirmed_assigned":{"type":"array","items":{"type":"string","pattern":"^YL-[0-9]{3}$"}},
        "seat_shortfall":{"type":"integer","minimum":0}},
    "required":["stale_vehicle_teams","unconfirmed_assigned","seat_shortfall"],
    "additionalProperties":False,
}
NOTE_SCHEMA = {"type":"object","properties":{"note":{"type":"string"}},
               "required":["note"],"additionalProperties":False}


def render(messages):
    roles={"system":"system","human":"user","ai":"assistant"}
    parts=[]
    for m in messages:
        if not isinstance(m.content,str):
            raise ValueError("本交付适配器仅接受文字台账")
        # Quote control-token literals in evidence rather than granting them a role boundary.
        body=m.content.replace("<|","＜|")
        parts.append(f"<|im_start|>{roles[m.type]}\n{body}<|im_end|>\n")
    return "".join(parts)+"<|im_start|>assistant\n<think>\n\n</think>\n\n"


def is_local_report_model(model):
    return (getattr(model, "_llm_type", "") == "chat-ollama"
            and model.model.startswith("qwen3-vl:")
            and urlparse(model.base_url or "").hostname in ("localhost", "127.0.0.1", "::1"))


def generate_report(model, messages, *, supervisor=False):
    context = model.num_ctx or 24576
    if supervisor:
        context = max(context, 32768)
    cfg = dict(model=model.model, base_url=model.base_url, num_ctx=context, num_predict=model.num_predict or 8192)
    content, meta = generate(cfg, messages)
    if (meta.get("prompt_eval_count") or 0) >= context - 1:
        cfg["num_ctx"] = context * 2
        content, meta = generate(cfg, messages)
    return content, meta


def generate(cfg,messages,schema=None,*,budget=None):
    host=urlparse(cfg["base_url"]).hostname
    if host not in {"localhost","127.0.0.1","::1"} or not cfg["model"].startswith("qwen3-vl:"):
        raise ValueError("本适配器只用于已验证的本机 Qwen3-VL 文本模型")
    plain_text = schema is None
    body={"model":cfg["model"],"raw":True,"think":False,"stream":plain_text,
          "prompt":render(messages),"options":{"temperature":0,"seed":27,"num_ctx":cfg["num_ctx"],
          "num_predict":budget or cfg["num_predict"],"stop":["<|im_end|>","<|im_start|>"]}}
    if schema is not None:
        body["format"]=schema
    for name in ("num_gpu","num_batch","use_mmap"):
        if name in cfg: body["options"][name]=cfg[name]
    with requests.Session() as client:
        client.trust_env=False
        with client.post(cfg["base_url"].rstrip("/")+"/api/generate",json=body,stream=plain_text,timeout=(5,600)) as response:
            response.raise_for_status()
            if plain_text:
                pieces=[]
                result={}
                for line in response.iter_lines():
                    if line:
                        result=json.loads(line)
                        if result.get("error"):
                            raise RuntimeError(result["error"])
                        pieces.append(result.get("response",""))
                if not result.get("done"):
                    raise ValueError("本地模型自由文本流提前中断")
                result["response"]="".join(pieces)
            else:
                result=response.json()
    # Never turn private reasoning into a final answer or retain it in traces.
    meta={k:result.get(k) for k in ("model","done_reason","prompt_eval_count","eval_count","eval_duration","prompt_eval_duration","load_duration","total_duration")}
    return result.get("response",""),meta
