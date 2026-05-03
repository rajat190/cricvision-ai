import uuid
from pathlib import Path

UPLOAD_DIR = Path(__file__).parent / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)


async def save_file(file_bytes: bytes, filename: str, content_type: str) -> tuple[str, str]:
    ext = Path(filename).suffix
    unique_name = f"{uuid.uuid4().hex}{ext}"
    local_path = UPLOAD_DIR / unique_name
    with open(local_path, "wb") as f:
        f.write(file_bytes)
    return str(local_path), str(local_path)
