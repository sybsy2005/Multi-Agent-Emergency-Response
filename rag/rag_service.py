from langchain_core.documents import Document
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import PromptTemplate

from model.factory import get_chat_model
from rag.vector_store import VectorStoreService
from utils.prompt_loader import load_rag_prompts


def print_prompt(prompt):
    print("="*20)
    print(prompt.to_string())
    print("="*20)
    return prompt

class RagSummarizeService(object):
    def __init__(self):
        self.vector_store=VectorStoreService()
        self.vector_store.load_document()#加载知识库数据
        self.retriever=self.vector_store.get_retriever()
        self.prompt_text=load_rag_prompts()
        self.prompt_template=PromptTemplate.from_template(self.prompt_text)
        self.model=get_chat_model()
        self.chain=self._init_chain()

    def _init_chain(self):
        chain = self.prompt_template | print_prompt | self.model | StrOutputParser()
        return chain

    def retriever_docs(self, query: str) -> list[Document]:
        return self.retriever.invoke(query)

    def rag_summarize(self, query: str) -> str:

        context_docs = self.retriever_docs(query)

        print(f"\n=== 检索到 {len(context_docs)} 篇参考资料 ===")

        context = ""
        counter = 0
        for doc in context_docs:
            counter += 1
            context += f"【参考资料{counter}】: 参考资料：{doc.page_content} | 参考元数据：{doc.metadata}\n"

            print(f"\n[参考资料{counter}] 来源：{doc.metadata.get('source', '未知')}")
            print(f"[内容预览] {doc.page_content[:100]}...")

        if not context:
            print("\n⚠️ 警告：没有找到任何参考资料!")

        print(f"\n=== 开始调用模型生成回答 ===")

        result = self.chain.invoke(
            {
                "input": query,
                "context": context,
            }
        )

        print(f"\n=== 最终回答 ===")
        print(result)

        return result

if __name__ == '__main__':
    rag_summarize_service = RagSummarizeService()
    rag_summarize_service.rag_summarize("如何处理危险化学品事故")
