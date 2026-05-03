import os
import uuid
import json
import logging
import traceback
from datetime import datetime
from pathlib import Path

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
from dotenv import load_dotenv

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

load_dotenv(Path(__file__).parent / ".env")

from analyzer import configure_gemini, analyze_image, analyze_video, compute_statistics
from storage import save_file

app = FastAPI(title="CricVision AI - Cricket Match Analyzer", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

api_key = os.getenv("GOOGLE_API_KEY", "")
logger.info(f"GOOGLE_API_KEY configured: {bool(api_key)} (length: {len(api_key)})")
if api_key:
    configure_gemini(api_key)

DATA_DIR = Path(__file__).parent / "data"
DATA_DIR.mkdir(exist_ok=True)

IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".gif", ".webp", ".bmp"}
VIDEO_EXTENSIONS = {".mp4", ".avi", ".mov", ".mkv", ".webm", ".flv"}


def save_analysis(analysis_id: str, data: dict):
    with open(DATA_DIR / f"{analysis_id}.json", "w") as f:
        json.dump(data, f, indent=2, default=str)


def load_analysis(analysis_id: str) -> dict | None:
    path = DATA_DIR / f"{analysis_id}.json"
    if path.exists():
        with open(path) as f:
            return json.load(f)
    return None


def list_analyses() -> list[dict]:
    results = []
    for f in sorted(DATA_DIR.glob("*.json"), key=os.path.getmtime, reverse=True):
        try:
            with open(f) as fp:
                data = json.load(fp)
                results.append({
                    "id": f.stem,
                    "file_name": data.get("file_name", ""),
                    "media_type": data.get("media_type", ""),
                    "created_at": data.get("created_at", ""),
                    "total_deliveries": len(data.get("deliveries", [])),
                    "total_runs": data.get("computed_stats", {}).get("total_runs", 0),
                })
        except Exception:
            continue
    return results


@app.get("/api/health")
async def health():
    return {"status": "ok", "gemini_configured": bool(api_key)}


@app.post("/api/analyze")
async def analyze_media(
    file: UploadFile = File(...),
    additional_context: str = Form(default=""),
):
    if not api_key:
        raise HTTPException(status_code=500, detail="GOOGLE_API_KEY not configured")

    file_bytes = await file.read()
    max_size = int(os.getenv("MAX_UPLOAD_SIZE_MB", "500")) * 1024 * 1024
    if len(file_bytes) > max_size:
        raise HTTPException(status_code=413, detail=f"File too large. Max {max_size // (1024*1024)}MB")

    ext = Path(file.filename).suffix.lower()
    if ext in IMAGE_EXTENSIONS:
        media_type = "image"
    elif ext in VIDEO_EXTENSIONS:
        media_type = "video"
    else:
        raise HTTPException(status_code=400, detail=f"Unsupported file type: {ext}")

    local_path, storage_url = await save_file(file_bytes, file.filename, file.content_type)

    try:
        logger.info(f"Starting {media_type} analysis for: {file.filename}")
        if media_type == "image":
            analysis = await analyze_image(local_path, additional_context)
        else:
            analysis = await analyze_video(local_path, additional_context)
        logger.info(f"Analysis complete: {len(analysis.get('deliveries', []))} deliveries found")
    except Exception as e:
        logger.error(f"Analysis failed: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

    analysis = compute_statistics(analysis)

    analysis_id = uuid.uuid4().hex[:12]
    analysis["id"] = analysis_id
    analysis["file_name"] = file.filename
    analysis["media_type"] = media_type
    analysis["media_url"] = storage_url
    analysis["created_at"] = datetime.utcnow().isoformat()

    save_analysis(analysis_id, analysis)

    return analysis


@app.get("/api/analyses")
async def get_analyses():
    return list_analyses()


@app.get("/api/analyses/{analysis_id}")
async def get_analysis(analysis_id: str):
    data = load_analysis(analysis_id)
    if not data:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return data


FRONTEND_DIR = Path(__file__).parent.parent / "frontend" / "dist"
if FRONTEND_DIR.exists():
    app.mount("/assets", StaticFiles(directory=FRONTEND_DIR / "assets"), name="assets")

    @app.get("/{full_path:path}")
    async def serve_frontend(full_path: str):
        file_path = FRONTEND_DIR / full_path
        if file_path.is_file():
            return FileResponse(file_path)
        return FileResponse(FRONTEND_DIR / "index.html")
