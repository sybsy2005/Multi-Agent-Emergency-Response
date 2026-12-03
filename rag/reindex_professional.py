"""Reprocess active legacy text manuals from their stored originals."""
import argparse
from pathlib import Path

from rag import knowledge_graph as kg
from rag.professional import SCHEMA


def run(apply=False):
    for item in kg.overview()["documents"]:
        name=item["name"]
        if item["event"] or not item["active"] or Path(name).suffix.lower() not in {".txt",".md",".docx",".pdf"}:continue
        if kg.source_meta(name).get("professional_schema")==SCHEMA:continue
        doc=kg.document(name,raw=True)
        if doc["version"]!=item["version"]:raise ValueError("资料已变更，请重试")
        result=kg.preview(name,doc["raw"])
        if result["sha"]!=doc["sha"] or result["expected"]!=doc["version"]:raise ValueError("资料已变更，请重试")
        print(f"{name} · v{doc['version']} · {result['chunks']} 个片段 · {len(result['instructions'])} 条规范原句",flush=True)
        if apply:
            kg.commit(name,doc["raw"],doc["version"],doc["sha"])


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply",action="store_true")
    run(parser.parse_args().apply)
