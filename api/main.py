import json
import re
import uuid
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Racerspil Track API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["Content-Type"],
)

TRACKS_DIR = Path("/tracks")
TRACKS_DIR.mkdir(parents=True, exist_ok=True)


def _sanitize_id(raw: str) -> str:
    """Only allow lowercase alphanumerics and underscores."""
    return re.sub(r"[^a-z0-9_]", "", raw.lower())[:64]


@app.get("/api/tracks")
def list_tracks():
    tracks = []
    for f in sorted(TRACKS_DIR.glob("*.json")):
        try:
            tracks.append(json.loads(f.read_text("utf-8")))
        except Exception:
            pass
    return tracks


@app.post("/api/tracks")
def save_track(data: dict):
    raw_id  = data.get("id") or f"custom_{uuid.uuid4().hex[:8]}"
    track_id = _sanitize_id(raw_id)
    if not track_id:
        track_id = f"custom_{uuid.uuid4().hex[:8]}"

    data["id"] = track_id
    path = TRACKS_DIR / f"{track_id}.json"
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), "utf-8")
    return {"id": track_id, "saved": True}


@app.get("/api/tracks/{track_id}")
def get_track(track_id: str):
    safe_id = _sanitize_id(track_id)
    path    = TRACKS_DIR / f"{safe_id}.json"
    if not path.exists():
        raise HTTPException(status_code=404, detail="Track not found")
    return json.loads(path.read_text("utf-8"))


@app.delete("/api/tracks/{track_id}")
def delete_track(track_id: str):
    safe_id = _sanitize_id(track_id)
    path    = TRACKS_DIR / f"{safe_id}.json"
    if not path.exists():
        raise HTTPException(status_code=404, detail="Track not found")
    path.unlink()
    return {"deleted": True}
