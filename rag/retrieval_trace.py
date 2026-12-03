"""Per-invocation audit sink; never share a mutable audit between graph branches."""
from contextvars import ContextVar

active = ContextVar("knowledge_retrieval_trace", default=None)
