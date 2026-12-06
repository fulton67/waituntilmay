"""Nia-C+ rosacea, round 3: round 2's timeline (nia-rosacea-t2/build.py output) with Naim's round-3 notes.

  python -I research/ostad/fast/reels/nia-rosacea-t2/build.py   (round 2 stays the source of the cut, captions and beats)
  python -I research/ostad/fast/reels/nia-rosacea-t3/build.py
Changes: "tech": 7 (nia3.tsx: thin ink arrows, no blue); the hook is the Jan 7 title (caps kicker + big white 2-line title, no glass,
left-aligned in the face-free band) with a privacy frost over the embroidered name until the definition card covers it.
Everything else (beats, plate over the scrubs name, sound) is round 2 as delivered.
"""
import copy, json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[5]
PUB = ROOT / "brand/remotion/public/fast"
t2 = json.loads((PUB / "nia-rosacea-t2/timeline.json").read_text(encoding="utf-8"))
tl = copy.deepcopy(t2)
tl["reel"] = "nia-rosacea-t3"
tl["tech"] = 7
TOP = 1000  # face bottom <= 775 px in the title beat (checks.py face track); the type spans ~1000-1304, captions start at 1594
slots = tl["slots"]
title = next(s for s in slots if s["id"] == "title")
define = next(s for s in slots if s["id"] == "define")
title["props"] = {"caps": "Rosacea-prone skin", "title": "Red, reactive cheeks?", "top": TOP,
                  # the embroidered name: x 248-487, y 978-1122 over the title beat (padded face-track patch); the frost core covers it
                  "veil": {"left": 200, "top": 950, "w": 340, "h": 210}, "veilOut": define["start"] + 14}
title["box"] = {"left": 98, "top": TOP, "w": 884, "h": 310}
(PUB / "nia-rosacea-t3").mkdir(parents=True, exist_ok=True)
(PUB / "nia-rosacea-t3/timeline.json").write_text(json.dumps(tl, indent=1, ensure_ascii=False), encoding="utf-8")
(Path(__file__).parent / "timeline.json").write_text(json.dumps(tl, indent=1, ensure_ascii=False), encoding="utf-8")
print("t3 timeline:", len(slots), "slots,", tl.get("duration", tl.get("durationInFrames")), "f; title props", title["props"])
