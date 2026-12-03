"""Copy and verify legacy vectors; removal is a separate explicitly requested operation."""
import argparse
import json
import numpy as np
from rag import milvus_store as mv,neo4j_store as neo
from utils.config_handler import rag_conf
from utils.model_profiles import encoder


def run(action,apply=False,expected_count=None):
    mv.check()
    if action=="check":return {"connected":True,"collection":mv.collection(encoder(rag_conf))}
    if action=="cleanup" and not apply:raise ValueError("请先 verify；确认清理旧向量节点时指定 cleanup --apply")
    def work(tx):
        v=neo.View(tx);revision=v.revision()
        if action!="verify":neo.lock(tx)
        old=v.rows("""MATCH (v:ERKVector {space:$s}) RETURN v.encoder AS enc,v.passage AS id,v.vec AS vec""")
        if action=="cleanup" and expected_count is not None and len(old)!=expected_count:
            raise ValueError("旧向量数量与预期不符，已取消清理")
        grouped={}
        for r in old:grouped.setdefault(r["enc"],[]).append((r["id"],np.asarray(r["vec"],dtype=np.float32).tobytes()))
        for enc,batch in grouped.items():
            receipts=mv.checked_rows(enc,batch,write=action=="migrate")
            # Only fill absent receipts. Never replace an index rebuilt since the migration.
            if action=="migrate":
                tx.run("""UNWIND $rows AS r MATCH (p:ERKPassage {space:$s,id:r.id}) WHERE p[$field] IS NULL
                    SET p[$field]=r.key""",s=neo.space(),field=mv.receipt_field(enc),rows=receipts).consume()
            for offset in range(0,len(receipts),256):
                existing=v.rows("""UNWIND $rows AS r MATCH (p:ERKPassage {space:$s,id:r.id})
                    RETURN p.id AS id,p[$field] AS key""",rows=receipts[offset:offset+256],field=mv.receipt_field(enc))
                verify_receipts(enc,existing)
        current=encoder(rag_conf)
        active=v.rows("""MATCH (d:ERKDocument {space:$s})-[:ERK_HAS]->(p) WHERE d.active
                         RETURN p.id AS id,p[$field] AS key""",field=mv.receipt_field(current))
        verify_receipts(current,active)
        if action=="cleanup":
            # Plain DELETE fails and rolls back if any other relationship still uses a legacy node.
            tx.run("""MATCH (p:ERKPassage {space:$s})-[r:ERK_VECTOR]->(v:ERKVector {space:$s})
                WHERE p.id=v.passage DELETE r""",s=neo.space()).consume()
            tx.run("MATCH (v:ERKVector {space:$s}) DELETE v",s=neo.space()).consume()
        if action=="verify" and v.revision()!=revision:raise ValueError("资料在核对期间变更，请重试")
        return dict(action=action,verified=True,space=neo.space(),legacy_vectors=len(old),active_verified=len(active),
                    removed=len(old) if action=="cleanup" else 0)
    with neo.session() as s:return (s.execute_read if action=="verify" else s.execute_write)(work)


def verify_receipts(enc,rows):
    if not rows:return
    if any(not r["key"] for r in rows):
        raise ValueError("存在未迁移的片段；请先 migrate，再按需重建当前模型的向量")
    with mv.connection() as c:
        for start in range(0,len(rows),128):
            expected={r["key"]:r["id"] for r in rows[start:start+128]}
            fetched=mv.read_batch(c,mv.collection(enc),list(expected),["key","passage_id","embedding"])
            if ({r["key"]:r["passage_id"] for r in fetched}!=expected or
                any(mv.vector_key(r["passage_id"],np.asarray(r["embedding"],dtype=np.float32).tobytes())!=r["key"] for r in fetched)):
                raise ValueError("Milvus 回读校验失败；已保留图谱和旧向量")


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action",choices=["check","migrate","verify","cleanup"])
    parser.add_argument("--apply",action="store_true")
    parser.add_argument("--expected-count",type=int,help="清理前核对当前命名空间的旧向量节点数")
    args=parser.parse_args()
    try:print(json.dumps(run(args.action,args.apply,args.expected_count),ensure_ascii=False))
    except ValueError as exc:parser.exit(1,str(exc)+"\n")
