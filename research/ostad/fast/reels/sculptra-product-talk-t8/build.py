"""Sculptra product-talk, round 4 (t8): the round-3 cut unchanged (59.0 s, pauses to 0.20 s, 1.12x), restyled to the v6b standard.

  python -I research/ostad/fast/reels/sculptra-product-talk-t8/build.py

Naim on round 3 (2026-12-04): keep the pace. The blue inside the graphics was not asked for and "isn't accurate"; the clinic Voluma box
photo was "horrible"; the title-card sound and the dash before "Dr. Ariel Ostad on" go; realistic renders for every skin beat.
  1. pieces / captions / slot frames come from t7 as they are (the cut is approved).
  2. "tech": 4 = tech4.tsx (research/ostad/fast/STANDARD_v6b.md: Ro glass, ink type, tissue colours, blue only on arrows and as the
     light inside the frost).
  3. no product photo. A product is shown only as footage of it in use; his Voluma clips (catalog IMG_3448 P0011, IMG_4042 P0003,
     IMG_3743 P0013, consent = yes) could not be pulled (iCloud: "Photo Library has not finished indexing"), so none is shown.
  4. title0: no sfx, no rule. fibers exits before "I personally take a very conservative approach" (his opinion stays on his face).
  5. Krea tissue clips (brand/edits/flora-anatomy/sculptra/clips/*_krea.mp4, QA in qa/) drop in when the file is in
     public/fast/assets/sculptra/; otherwise the drawn version in tech4.tsx is the fallback.
"""
import json, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[5]
PUB = ROOT / "brand/remotion/public/fast"
A = PUB / "assets/sculptra"
T7 = json.loads((PUB / "sculptra-product-talk-t7/timeline.json").read_text(encoding="utf-8"))
REEL = "sculptra-product-talk-t8"
S = "fast/assets/sculptra/"


def frames(name):
    """frame count of a Krea clip in public, or None when it is not there (the drawn fallback is used)"""
    p = A / name
    if not p.exists():
        return None
    r = subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v:0", "-show_entries", "stream=nb_read_frames",
                        "-of", "csv=p=0", str(p)], capture_output=True, text=True, check=True)
    return int(r.stdout.strip())


slots = json.loads(json.dumps(T7["slots"]))
by = {s["id"]: s for s in slots}
cap_at = lambda prefix: next(c["from"] for c in T7["captions"] if c["text"].lower().startswith(prefix))

# title: no sound, no rule
by["title0"]["sfx"] = None
by["title0"]["text"]["rule"] = False

# HA: plain words, tissue only (the box photo is gone)
ha = frames("ha_swell_krea.mp4")
c1 = by["compare1"]["props"]
c1["a"]["label"] = "Sculptra: PLLA particles"
c1["b"]["label"] = "Hyaluronic acid: a gel"
if ha:
    c1["b"]["flora"] = {"src": S + "ha_swell_krea.mp4", "n": ha, "map": [[0, 0], [c1["b"]["at"] + 16, ha - 1]]}
c2 = by["compare2"]["props"]
b_at = c2["b"]["at"]
c2["b"] = {"src": S + "sha.png", "src2": S + "sha_swell.png", "label": "Hyaluronic acid: no such issue", "at": b_at}
if ha:
    c2["b"]["flora"] = {"src": S + "ha_swell_krea.mp4", "n": ha, "map": [[0, 0], [b_at + 10, ha - 1]]}
by["contour"]["props"]["right"]["caps"] = "Hyaluronic acid, placed"

# fibers leaves before his opinion line
op = cap_at("personally")
by["fibers"]["end"] = min(by["fibers"]["end"], op - 10)

# Krea clips
col = frames("collagen_scar_krea.mp4")
if col:
    by["fibers"]["props"]["flora"] = {"src": S + "collagen_scar_krea.mp4", "n": col}
nod = frames("nodule_krea.mp4")
if nod:
    # QA: a pink pulse ring flashes over f72-92 (qa/krea_clips_sheet.jpg): use f0-71 only (the capsule is formed by f64)
    by["risks"]["props"]["flora"] = {"src": S + "nodule_krea.mp4", "n": min(nod, 72)}
ses = frames("sessions_krea.mp4")
if ses:
    by["sessions"]["props"]["flora"] = {"src": S + "sessions_krea.mp4", "n": ses}

used = {k: v for k, v in {"ha_swell": ha, "collagen_scar": col, "nodule": nod, "sessions": ses}.items()}
tl = {**{k: v for k, v in T7.items() if k not in ("slots", "notes")}, "reel": REEL, "slots": slots, "tech": 4,
      "notes": ["round 4: t7 cut unchanged; tech4 (v6b standard); no product photo; title without sfx or rule; fibers exit before his opinion",
                "Krea clips in use: " + ", ".join(f"{k} ({v} f)" for k, v in used.items() if v) if any(used.values()) else "Krea clips: none yet (drawn fallbacks)"]}
d = PUB / REEL
d.mkdir(parents=True, exist_ok=True)
(d / "timeline.json").write_text(json.dumps(tl, indent=1, ensure_ascii=False), encoding="utf-8")
(PUB / "current.json").write_text(json.dumps({"reel": REEL}), encoding="utf-8")
rec = ROOT / "research/ostad/fast/reels" / REEL
(rec / "timeline.json").write_text(json.dumps(tl, indent=1, ensure_ascii=False), encoding="utf-8")
print(f"{REEL}: {tl['durationInFrames']} f ({tl['durationInFrames'] / 24:.1f} s); sounds {sum(1 for s in slots if s.get('sfx'))}; fibers ends {by['fibers']['end']} (opinion at {op})")
print("krea:", used)
