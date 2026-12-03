"""Compatibility boundary for general knowledge retrieval after the graph migration."""
from langchain_core.documents import Document
from langchain_core.runnables import RunnableLambda
from rag import knowledge_graph as kg
from utils.config_handler import rag_conf


class VectorStoreService:
    def __init__(self, cfg=None, embedding=None):
        self.cfg = cfg if cfg is not None else rag_conf
        self.embedding = embedding

    def load_document(self):
        return kg.rebuild(self.cfg, self.embedding)

    def similarity_search(self, query, k=None):
        hits = kg.search(query, k, cfg=self.cfg, model=self.embedding)["documents"]
        return [Document(page_content=h["content"], metadata={**h["metadata"], "source":h["source"],
                "locator":h["locator"], "passage_id":h["id"], "paths":h["paths"]}) for h in hits]

    def get_retriever(self, k=None):
        return RunnableLambda(lambda query: self.similarity_search(query, k))
