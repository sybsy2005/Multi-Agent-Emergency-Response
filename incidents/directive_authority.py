"""Explicit exercise-only event bindings to immutable territorial clauses."""
from incidents import store
from rag import territorial


RULE = {"operator":"revise_directive","role":"commander","duty":"current"}


def bind_exercise(event, catalog, generation, code, edition, clause):
    with store.connect() as db:
        event_row=db.execute("SELECT exercise,hazard FROM incident_ops.incident WHERE id=%s FOR UPDATE",(event,)).fetchone()
        if not event_row or not event_row["exercise"]:
            raise ValueError("授权条款只能关联到演练事件")
        identity=(generation,code,edition,clause)
        source=db.execute("""SELECT exercise,hazard,topic,rule FROM incident_ops.policy_clause
            WHERE (generation,plan_code,edition,clause)=(%s,%s,%s,%s)""",identity).fetchone()
        if (not source or not source["exercise"] or source["hazard"]!=event_row["hazard"]
                or source["topic"]!="directive_authority" or source["rule"]!=RULE):
            raise ValueError("条款的演练范围、灾种或变更权限规则不匹配")
        db.execute("SELECT pg_advisory_xact_lock(17400958)")
        old=db.execute("SELECT * FROM incident_ops.directive_authority_binding WHERE incident_id=%s",(event,)).fetchone()
        expected=(catalog,*identity)
        if old and tuple(old[k] for k in ("catalog","generation","plan_code","edition","clause"))!=expected:
            raise ValueError("事件已有其他条款绑定")
        active=db.execute("SELECT generation FROM incident_ops.policy_active WHERE catalog=%s",(catalog,)).fetchone()
        if active and active["generation"]!=generation:
            raise ValueError("该目录已有其他发布版本")
        if not active:
            territorial.activate(db,catalog,generation)
        if not old:
            db.execute("""INSERT INTO incident_ops.directive_authority_binding
                (incident_id,catalog,generation,plan_code,edition,clause) VALUES (%s,%s,%s,%s,%s,%s)""",(event,*expected))


def bound_clause(db,event):
    # Older workspaces can still read their previous reviews before migration.
    if not db.execute("SELECT to_regclass('incident_ops.directive_authority_binding') IS NOT NULL AS present").fetchone()["present"]:
        return None
    return db.execute("""SELECT b.incident_id,b.bound_at,b.catalog,b.generation,b.plan_code,b.edition,b.clause,
        a.generation=b.generation AS published,c.jurisdiction,c.hazard,c.exercise,c.topic,c.rule,c.valid_from,
        c.valid_to,c.title,c.issuer,c.quote,c.source,c.line_no,c.sha256 FROM incident_ops.directive_authority_binding b
        JOIN incident_ops.policy_clause c USING(generation,plan_code,edition,clause)
        JOIN incident_ops.policy_active a ON a.catalog=b.catalog WHERE b.incident_id=%s""",(event,)).fetchone()


def evaluate(row,day,hazard,names):
    result=dict(policy_names=[],policy_on=day,valid_from=row["valid_from"],valid_to=row["valid_to"])
    if not row["published"]:
        reason="绑定条款版本已退出发布目录"
    elif not row["exercise"] or row["topic"]!="directive_authority" or row["hazard"]!=hazard or row["rule"]!=RULE:
        reason="条款适用范围或变更权限规则不匹配"
    elif day<row["valid_from"]:
        reason="绑定的演练条款尚未生效"
    elif day>=row["valid_to"]:
        reason="绑定的演练条款已到期"
    elif len(names)!=1:
        reason="缺能唯一确定当班指挥员的岗位或交接记录"
    else:
        return result|dict(policy_names=names,policy_state="supported",policy_status=
            f"演练授权有效：{names[0]}可变更本事件指令，依据《{row['title']}》第 {row['clause']} 条。")
    return result|dict(policy_state="insufficient",policy_status="依据不足："+reason+"。")
