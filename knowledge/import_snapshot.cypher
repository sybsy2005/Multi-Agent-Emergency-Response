// Use a NEW target Neo4j database. Supply the JSON export as driver parameters.
// Run each statement separately with the same {nodes, passages, edges} parameters.
CREATE CONSTRAINT rescue_kb_node IF NOT EXISTS FOR (n:RescueKBNode) REQUIRE n.id IS UNIQUE;
CREATE CONSTRAINT rescue_kb_passage IF NOT EXISTS FOR (p:RescueKBPassage) REQUIRE p.id IS UNIQUE;
UNWIND $nodes AS row
MERGE (n:RescueKBNode {id:row.id})
SET n.title=row.title,n.kind=row.kind,n.aliases=row.aliases;
UNWIND $passages AS row
MERGE (p:RescueKBPassage {id:row.id})
SET p.document=row.doc,p.locator=row.locator,p.text=row.text,p.metadata_json=row.meta,p.sha256=row.sha,p.version=row.version;
UNWIND $edges AS row
MATCH (a:RescueKBNode {id:row.src}),(b:RescueKBNode {id:row.dst}),(p:RescueKBPassage {id:row.proof})
MERGE (a)-[:KB_RELATION {kind:row.rel,evidence:row.proof}]->(b)
MERGE (p)-[:MENTIONS]->(a)
MERGE (p)-[:MENTIONS]->(b);
