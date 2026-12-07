"""Tunable ingestion and retrieval settings, including defaults for older profiles."""

DEFAULTS = {
    "chunk_chars": 360, "chunk_mode": "sentence", "query_top_k": 5, "top_k": 3,
    "vector_min_score": 0.69, "max_paths": 3, "embedding_batch": 10,
}


def options(cfg):
    knowledge = cfg.get("knowledge", {})
    return {key: knowledge.get(key, default) for key, default in DEFAULTS.items()}
