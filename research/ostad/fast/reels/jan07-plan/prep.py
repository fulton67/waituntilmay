"""Jan 07 2025 filler session (P0007): step 1 of make-reel for both talk clips, run locally BEFORE make-reel so the argument map can be
written by hand (the transcripts carry the patient's first name; it must not go to the `claude -p` reader), plus work copies of the
procedure clips used as pop-ups. Everything local: faster-whisper, MediaPipe, ffmpeg. No grade: scale/crop + fps only, HLG tags kept.

  C:/Users/naimj/tools/style-venv/Scripts/python.exe -I research/ostad/fast/reels/jan07-plan/prep.py
"""
import json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[5]
sys.path.insert(0, str(ROOT / "tools"))
import make_reel as mr  # noqa: E402

SRC = Path("C:/Users/naimj/clinic-library/tmp/jan07")
PUB = ROOT / "brand/remotion/public/fast"
TALKS = {"jan07-plan": "IMG_1731.MOV", "jan07-after": "IMG_1740.MOV"}
CLIPS = ["IMG_1732", "IMG_1733", "IMG_1734", "IMG_1735", "IMG_1736", "IMG_1737", "IMG_1738", "IMG_1739", "IMG_1730"]

for rid, f in TALKS.items():
    d = PUB / rid
    d.mkdir(parents=True, exist_ok=True)
    work = mr.work_copy(SRC / f, d)
    w = mr.wav16(work, d)
    tr = mr.transcribe(w, d)
    trk = mr.track(work, d)
    print(rid, len(tr["words"]), "words", round(tr["duration"], 1), "s", sum(1 for r in trk["faces"] if r[1]), "/", len(trk["faces"]), "face samples")

A = PUB / "assets/jan07"
A.mkdir(parents=True, exist_ok=True)
for c in CLIPS:
    d = A / c
    d.mkdir(exist_ok=True)
    out = mr.work_copy(SRC / f"{c}.MOV", d)
    out.rename(A / f"{c}.mp4") if not (A / f"{c}.mp4").exists() else None
    print(c, "->", A / f"{c}.mp4")
