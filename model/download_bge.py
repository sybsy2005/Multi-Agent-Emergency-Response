"""Install the two pinned CPU inference artifacts without executing remote code."""
import hashlib
from pathlib import Path
from tempfile import NamedTemporaryFile

import requests

DIRECTORY = Path(__file__).resolve().parents[1] / "models" / "bge-small-zh-v1.5"
REVISION = "75c43b069aac4d136ba6bc1122f995fedcfd2781"
BASE = f"https://huggingface.co/Xenova/bge-small-zh-v1.5/resolve/{REVISION}"
FILES = {
    "tokenizer.json": "48cea5d44424912a6fd1ea647bf4fe50b55ab8b1e5879c3275f80e339e8fae26",
    "onnx/model_quantized.onnx": "15b717c382bcb518ba457b93ea6850ede7f4f1cd8937454aa06972366cd19bcc",
}


def install():
    DIRECTORY.mkdir(parents=True, exist_ok=True)
    for remote, digest in FILES.items():
        target = DIRECTORY / Path(remote).name
        if target.is_file() and hashlib.sha256(target.read_bytes()).hexdigest() == digest:
            print(f"已校验 {target.name}")
            continue
        with NamedTemporaryFile(dir=DIRECTORY, delete=False) as tmp:
            partial = Path(tmp.name)
        try:
            with requests.get(f"{BASE}/{remote}", stream=True, timeout=(10, 60)) as response:
                response.raise_for_status()
                sha = hashlib.sha256()
                with partial.open("wb") as out:
                    for block in response.iter_content(262144):
                        out.write(block)
                        sha.update(block)
            if sha.hexdigest() != digest:
                raise ValueError(f"下载校验失败：{remote}")
            partial.replace(target)
            print(f"已安装 {target.name}")
        finally:
            partial.unlink(missing_ok=True)


if __name__ == "__main__":
    install()
