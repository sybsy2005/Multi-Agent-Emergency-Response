"""
RAG检索工具
基于向量数据库的知识检索
"""
from typing import Any, Dict, List

from rag.vector_store import VectorStoreService
from tools.base import BaseTool
from utils.logger_handler import logger


class RAGTool(BaseTool):
    """RAG知识检索工具"""
    
    name = "rag_tool"
    description = """
    RAG知识检索工具，从本地知识库中检索应急救援相关信息。
    
    知识库内容：
    - 危险化学品处置手册
    - 应急救援规范
    - 灾害处置流程
    - 安全管理知识
    """
    
    def __init__(self):
        self.vector_store = None
        self._initialized = False
    
    def _ensure_initialized(self):
        if self._initialized:
            return True
        self.vector_store = VectorStoreService()
        self.vector_store.load_document()
        self._initialized = True
        return True

    def run(self, query: str, k: int | None = None, **kwargs) -> Dict[str, Any]:
        """
        执行RAG检索
        
        Args:
            query: 检索查询
            k: 返回结果数量
        
        Returns:
            检索结果
        """
        try:
            from rag import knowledge_graph as kg
            result = kg.search(query,k,event=kwargs.get("event_id",""),relation=kwargs.get("relation",""),cutoff=kwargs.get("cutoff",""))
            docs = [dict(h,index=i) for i,h in enumerate(result["documents"],1)]
            return self._success(dict(query=query,count=len(docs),documents=docs,
                                      warning=result["warning"],mode=result["mode"],conflicts=result.get("conflicts",[]),
                                      adoptions=result.get("adoptions",[])))
        except Exception as e:
            logger.error(f"[RAGTool] 检索失败: {str(e)}", exc_info=True)
            return self._error(f"检索失败: {str(e)}")
    
    def get_relevant_context(self, query: str, k: int | None = None) -> str:
        """
        获取相关上下文文本
        
        Args:
            query: 检索查询
            k: 返回结果数量
        
        Returns:
            格式化的上下文文本
        """
        result = self.run(query, k)
        
        if not result.get("success"):
            return f"知识库检索失败: {result.get('error')}"
        
        docs = result.get("data", {}).get("documents", [])
        data=result.get("data",{})
        if data.get("conflicts"):
            return "条款冲突，待人工核定。\n"+"\n".join(s["quote"] for g in data["conflicts"] for s in g["sources"])
        if data.get("adoptions"):
            return "\n".join(f"人工核定 {r['id']}：{r['selected']['document_id']} / {r['selected']['edition']} · "
                             f"{r['selected']['quote']}" for r in data["adoptions"])
        
        if not docs:
            return "未找到相关知识库内容"
        
        context = "=== 知识库检索结果 ===\n\n"
        for doc in docs:
            context += f"【参考资料{doc['index']}】\n"
            context += f"来源: {doc['source']}\n"
            context += f"内容: {doc['content']}\n\n"
        
        return context
