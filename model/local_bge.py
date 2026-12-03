"""Chinese BGE retrieval embeddings from a local, quantized ONNX export."""
from pathlib import Path

import numpy as np
import onnxruntime as ort
from langchain_core.embeddings import Embeddings
from tokenizers import Tokenizer


class LocalBGE(Embeddings):
    def __init__(self, directory: Path):
        weights = directory / "model_quantized.onnx"
        tokenizer = directory / "tokenizer.json"
        if not all(p.is_file() for p in (weights, tokenizer)):
            raise FileNotFoundError(f"本地模型不完整：{directory}，请运行 python -m model.download_bge")
        self.tokenizer = Tokenizer.from_file(str(tokenizer))
        self.tokenizer.enable_truncation(max_length=512)
        self.tokenizer.enable_padding(pad_id=self.tokenizer.token_to_id("[PAD]"))
        options = ort.SessionOptions()
        options.intra_op_num_threads = 4
        self.session = ort.InferenceSession(str(weights), options, providers=["CPUExecutionProvider"])

    def embed_documents(self, texts: list[str]) -> list[list[float]]:
        vectors = []
        for start in range(0, len(texts), 16):
            batch = self.tokenizer.encode_batch(texts[start:start + 16])
            inputs = {
                "input_ids": np.asarray([b.ids for b in batch], dtype=np.int64),
                "attention_mask": np.asarray([b.attention_mask for b in batch], dtype=np.int64),
                "token_type_ids": np.asarray([b.type_ids for b in batch], dtype=np.int64),
            }
            hidden, = self.session.run(["last_hidden_state"], inputs)
            cls = hidden[:, 0, :]
            vectors.extend((cls / np.linalg.norm(cls, axis=1, keepdims=True)).tolist())
        return vectors

    def embed_query(self, text: str) -> list[float]:
        return self.embed_documents(["为这个句子生成表示以用于检索相关文章：" + text])[0]
