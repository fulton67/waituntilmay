"""Sculptra product-talk, round 5 (t9): the t8 cut unchanged (59.0 s), the beats redesigned for variety (BEATS.md), "tech": 5.

  python -I research/ostad/fast/reels/sculptra-product-talk-t9/build.py

Naim on round 4 (2026-12-04): "kind of a boring video", "I don't actually see scarring", the text under the visuals could be other
images, big motion for what needs visualising and small animation on the details, the face panel should be Krea, spend carefully.
Krea round-5 renders (research/ostad/style/sculptra/FLORA.md, round 5) drop in when their file is in public/fast/assets/sculptra/:
  scar_pull_krea.mp4 / .png   normal dermis -> a contracted scar band pulling the skin surface into a dimple   (B3 hero, B5 tile)
  face_round_krea.mp4         generic bust: volume loss -> evenly rounded                                      (B9 left)
  face_sculpt_krea.mp4        generic bust: volume loss -> cheekbone, jaw angle and chin defined              (B9 right)
  skin_surface_krea.png       macro skin surface                                                              (B8 dive start)
Without them: the round-4 Krea collagen clip (B3/B5), the drawn contour (B9, tech4) and a dive that starts on the cross-section.
"""
import json, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[5]
PUB = ROOT / "brand/remotion/public/fast"
A = PUB / "assets/sculptra"
T8 = json.loads((PUB / "sculptra-product-talk-t8/timeline.json").read_text(encoding="utf-8"))
REEL = "sculptra-product-talk-t9"
S = "fast/assets/sculptra/"


def frames(name):
    p = A / name
    if not p.exists():
        return None
    r = subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v:0", "-show_entries", "stream=nb_read_frames",
                        "-of", "csv=p=0", str(p)], capture_output=True, text=True, check=True)
    return int(r.stdout.strip())


has = lambda n: (A / n).exists()
old = {s["id"]: s for s in T8["slots"]}
cap_at = lambda prefix: next(c["from"] for c in T8["captions"] if c["text"].lower().startswith(prefix))

ha, nod, ses, col, pl = frames("ha_swell_krea.mp4"), frames("nodule_krea.mp4"), frames("sessions_krea.mp4"), frames("collagen_scar_krea.mp4"), frames("splla.mp4")
scar = frames("scar_pull_krea.mp4")
fr, fs = frames("face_round_krea.mp4"), frames("face_sculpt_krea.mp4")
surf = has("skin_surface_krea.png")
NOD_N = min(nod, 72)  # QA round 4: a pink pulse ring flashes over f72-92; use f0-71

slots = [dict(old["title0"])]

# B1 split: the two materials, his chest band
slots.append({"id": "materials", "kind": "tech", "view": "split", "start": 82, "end": 168, "spring": "settle", "props": {
    "a": {"med": {"img": S + "splla_a.png", "span": 0.8, "cy": 0.52}, "label": "Sculptra: PLLA particles", "at": 82},
    # 5c: the HA takeover (B7) keeps the gel clip; here the gel itself, macro (R11), so the render isn't shown twice
    "b": {"med": {"img": S + "ha_macro_krea.png", "span": 0.85, "cy": 0.5} if has("ha_macro_krea.png") else {"clip": {"src": S + "ha_swell_krea.mp4", "n": ha, "map": [[0, 0], [145, ha - 1]]}, "span": 0.8, "cy": 0.52},
          "label": "Hyaluronic acid: a gel", "at": 129}}})

# B2 takeover: the mechanism, labels pinned on the render (window 856 x 982 inside the glass)
slots.append({"id": "mechanism", "kind": "tech", "view": "takeover", "start": 168, "end": 284, "spring": "heavy", "props": {
    "caps": "How Sculptra works", "title": "A tissue response that makes collagen",
    "med": {"clip": {"src": S + "splla.mp4", "n": pl, "map": [[0, 0], [202, 0], [262, pl - 1]]}, "span": 1.0, "cy": 0.5},
    "marks": [{"text": "PLLA particles", "u": 0.3, "v": 0.6, "lx": 220, "ly": 110, "at": 171},
              {"text": "Tissue response", "u": 0.64, "v": 0.59, "lx": 640, "ly": 110, "at": 199},
              {"text": "New collagen", "u": 0.48, "v": 0.63, "lx": 300, "ly": 880, "at": 247}],
    "months": [[0, 0], [202, 0], [226, 1], [250, 2], [274, 3]], "monthsNote": "Builds gradually", "ink": [[178, 290]]}})

# B3 hero: scar that reads as scar (the Krea scar-pull clip; fallback: the round-4 woven -> parallel clip)
if scar:
    hero_med = {"clip": {"src": S + "scar_pull_krea.mp4", "n": scar, "map": [[0, 0], [297, scar - 1]]}, "span": 0.86, "cy": 0.43}
    # window 860 x 406 at S = 1000 shows ~0.41 of the image height: cy 0.43 -> v 0.23-0.63, push-in towards v 0.40 keeps the dimple off the top edge
    # measured on the R1 still (scar_pull_krea.png): dimple u 0.49 v 0.28-0.33, scar knot u 0.50 v 0.57 (v 0.47-0.62)
    hero_marks = [{"text": "Skin pulled down", "u": 0.47, "v": 0.31, "lx": 190, "ly": 190, "at": 311},
                  {"text": "Scar tissue", "u": 0.54, "v": 0.55, "lx": 690, "ly": 250, "at": 318}]
else:
    hero_med = {"clip": {"src": S + "collagen_scar_krea.mp4", "n": col, "map": [[0, 0], [297, col - 1]]}, "span": 0.86, "cy": 0.48}
    hero_marks = [{"text": "Dense, parallel scar-type collagen", "u": 0.5, "v": 0.6, "lx": 430, "ly": 56, "at": 309}]
slots.append({"id": "scar", "kind": "tech", "view": "hero", "start": 285, "end": cap_at("personally") - 10, "spring": "settle", "props": {
    "med": hero_med, "marks": hero_marks, "focus": {"u": 0.5, "v": 0.4}, "bracket": {"u": 0.9, "v0": 0.55, "v1": 0.66, "at": 311}}})

# B5 strip: the risks as images, lit on his words; HA slides over on "but not with hyaluronic acid"
scar_tile = {"img": S + "scar_pull_krea.png", "span": 0.55, "cx": 0.5, "cy": 0.42} if has("scar_pull_krea.png") else {"img": S + "col_scar_krea.png", "span": 0.55, "cx": 0.5, "cy": 0.6}
# 5c: the Scarring tile gets its own view (R10: a close, side-on look at the scar bundle tethering the puckered surface), not the B3 hero's end frame
scar_push = {"u": 0.49, "v": 0.3, "amt": 0.12}
if has("scar_close_krea.png"):
    scar_tile = {"img": S + "scar_close_krea.png", "span": 0.9, "cx": 0.5, "cy": 0.4}
    scar_push = {"u": 0.5, "v": 0.18, "amt": 0.12}  # dimple u 0.50 v 0.17, knot u 0.47 v 0.55 (read on the still)
# round 5b (Naim: "inflammation and nodules are the same images"): Inflammation gets its own Krea still (R9, from splla_b like the nodule)
inf = has("inf_inflammation_krea.png")
inf_tile = {"med": {"img": S + "inf_inflammation_krea.png", "span": 0.5, "cx": 0.51, "cy": 0.58}, "label": "Inflammation", "at": 446,
            "push": {"u": 0.51, "v": 0.58, "amt": 0.14}, "warm": {"u": 0.51, "v": 0.58, "at": 450}} if inf else            {"med": {"img": S + "nod_nodule_krea.png", "span": 0.5, "cx": 0.52, "cy": 0.6}, "label": "Inflammation", "at": 446}
slots.append({"id": "risks", "kind": "tech", "view": "strip", "start": 432, "end": 625, "spring": "settle", "props": {
    "caps": "With biostimulators like Sculptra", "top": 1216,
    "tiles": [inf_tile,
              {"med": {"clip": {"src": S + "nodule_krea.mp4", "n": NOD_N, "map": [[0, 58], [487, 58], [620, NOD_N - 1]]}, "span": 0.5, "cx": 0.52, "cy": 0.6}, "label": "Nodules", "at": 487,
               "pulse": {"u": 0.52, "v": 0.6, "at": 520}},
              {"med": scar_tile, "label": "Scarring", "at": 506, "push": scar_push}],  # pulls in on the dimple
    # 5c: the gel spread smoothly along one plane, calm tissue around it (R12), a different HA view from B1 and B7
    "over": {"med": {"img": S + "ha_spread_krea.png", "span": 0.75, "cy": 0.55} if has("ha_spread_krea.png") else {"img": S + "sha_swell.png", "span": 0.7, "cy": 0.55},
             "label": "Not with hyaluronic acid", "at": 603}}})

# B7 takeover: HA, a smooth gel
slots.append({"id": "ha", "kind": "tech", "view": "takeover", "start": 715, "end": 811, "spring": "heavy", "props": {
    "caps": "Hyaluronic acid", "title": "No such issue",
    "med": {"clip": {"src": S + "ha_swell_krea.mp4", "n": ha, "map": [[0, 0], [745, ha - 1]]}, "span": 1.0, "cy": 0.5},
    "marks": [{"text": "A smooth gel", "u": 0.5, "v": 0.46, "lx": 300, "ly": 110, "at": 750}], "ink": [[725, 817]]}})

# B8 dive: the skin treated again and again -> through it -> docks into his chest band, annotated
sess = [894, 936, 961]
dive = {"caps": "Repeated treatments", "sessions": sess, "through": 975, "dock": 1000,
        "med": {"clip": {"src": S + "sessions_krea.mp4", "n": ses, "map": [[0, 0], [904, 19], [946, 38], [971, 58], [1037, 77], [1090, ses - 1]]}, "span": 0.9, "cx": 0.5, "cy": 0.55},
        "dockMed": {"span": 0.86, "cx": 0.5, "cy": 0.5},
        "inj": [{"u": 0.38, "v": 0.25}, {"u": 0.5, "v": 0.245}, {"u": 0.62, "v": 0.25}],  # on the skin surface, inside the full-frame view (u 0.22-0.78)
        "bracket": {"u": 0.9, "v0": 0.66, "v1": [[0, 0.62], [904, 0.6], [946, 0.58], [971, 0.55]]},
        "pulses": [{"u": 0.72, "v": 0.57, "at": 1092}, {"u": 0.72, "v": 0.57, "at": 1123}],
        "marks": [{"text": "Scar tissue", "u": 0.42, "v": 0.6, "lx": 210, "ly": 64, "at": 1037, "until": 1086},
                  {"text": "Nodule", "u": 0.72, "v": 0.57, "lx": 560, "ly": 64, "at": 1090},
                  {"text": "Inflammation", "u": 0.7, "v": 0.6, "lx": 330, "ly": 120, "at": 1121}],
        "later": 1154, "ink": [[841, 1006]]}
if surf:
    dive["surface"] = {"img": S + "skin_surface_krea.png", "span": 0.6, "cx": 0.5, "cy": 0.5}
    dive["inj"] = [{"u": 0.36, "v": 0.42}, {"u": 0.55, "v": 0.52}, {"u": 0.66, "v": 0.38}]
slots.append({"id": "sessions", "kind": "tech", "view": "dive", "start": 831, "end": 1176, "spring": "heavy", "props": dive})

# B9 face shapes: Krea busts side by side on the cream room; fallback: the drawn contour (tech4)
# arrows measured on the R3-R5 stills: panel shows u 0.28-0.72 (S = 924 px); face edge u 0.35/0.65 at v 0.54 (A), 0.31/0.69 (B round);
# cheekbone v 0.44 u 0.30, jaw angle v 0.56 u 0.35, chin v 0.63 (C sculpt). Round = outward arrows to the new edge; sculpt = lift arrows to the cheekbone, jaw angle, chin.
if fr and fs:
    slots.append({"id": "contour", "kind": "tech", "view": "split", "start": 1201, "end": 1351, "spring": "heavy", "props": {
        "room": True, "top": 452, "h": 1040, "vs": False, "ink": [[1211, 1357]],
        "a": {"med": {"clip": {"src": S + "face_round_krea.mp4", "n": fr, "map": [[0, 0], [1214, fr - 1]]}, "span": 0.9, "cy": 0.48}, "caps": "Biostimulator", "label": "Rounds out the face", "at": 1204,
              "arrows": [{"u1": 0.42, "v1": 0.5, "u2": 0.325, "v2": 0.52, "at": 1222}, {"u1": 0.58, "v1": 0.5, "u2": 0.675, "v2": 0.52, "at": 1224}, {"u1": 0.44, "v1": 0.585, "u2": 0.35, "v2": 0.6, "at": 1226}, {"u1": 0.56, "v1": 0.585, "u2": 0.65, "v2": 0.6, "at": 1228}]},
        "b": {"med": {"clip": {"src": S + "face_sculpt_krea.mp4", "n": fs, "map": [[0, 0], [1322, fs - 1]]}, "span": 0.9, "cy": 0.48}, "caps": "Hyaluronic acid, placed", "label": "Sculpts the face", "at": 1248,
              "arrows": [{"u1": 0.41, "v1": 0.5, "u2": 0.335, "v2": 0.44, "at": 1326}, {"u1": 0.59, "v1": 0.5, "u2": 0.665, "v2": 0.44, "at": 1328}, {"u1": 0.43, "v1": 0.61, "u2": 0.365, "v2": 0.56, "at": 1330}, {"u1": 0.57, "v1": 0.61, "u2": 0.635, "v2": 0.56, "at": 1332}, {"u1": 0.5, "v1": 0.72, "u2": 0.5, "v2": 0.645, "at": 1334}]}}})
else:
    c = dict(old["contour"])
    slots.append(c)

slots.append(dict(old["end"]))

tl = {**{k: v for k, v in T8.items() if k not in ("slots", "notes")}, "reel": REEL, "slots": slots, "tech": 5,
      "notes": ["round 5: t8 cut unchanged; tech5 layout families (BEATS.md)",
                "krea r5: " + ", ".join(f"{k}={'yes' if v else 'no'}" for k, v in {"scar_pull": scar, "face_round": fr, "face_sculpt": fs, "skin_surface": surf, "inflammation (5b)": inf}.items())]}
d = PUB / REEL
d.mkdir(parents=True, exist_ok=True)
(d / "timeline.json").write_text(json.dumps(tl, indent=1, ensure_ascii=False), encoding="utf-8")
(PUB / "current.json").write_text(json.dumps({"reel": REEL}), encoding="utf-8")
rec = ROOT / "research/ostad/fast/reels" / REEL
(rec / "timeline.json").write_text(json.dumps(tl, indent=1, ensure_ascii=False), encoding="utf-8")
print(f"{REEL}: {tl['durationInFrames']} f; slots {[ (s['id'], s.get('view')) for s in slots]}")
print(tl["notes"][1])
