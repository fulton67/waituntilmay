"""Nia-C+ rosacea reel, round 2 (t2): Naim's round-1 notes as one new timeline (tech 6 = brand/remotion/src/fast/nia2.tsx).

  python -I research/ostad/fast/reels/nia-rosacea-t2/assets.py   (once: media copies + barrier masks, gitignored public folder)
  python -I research/ostad/fast/reels/nia-rosacea-t2/build.py
  cd brand/remotion && npx remotion render src/fast/index.ts NiaRosaceaT2 "../edits/nia-rosacea/Ostad - Nia-C rosacea t2 preview.mp4" --crf=20 --concurrency=6

The speech cut is cut.py (name phrase and the "a medical / med-" stutter out, pauses >= 0.28 s -> 0.20 s, 1.12x).
Beats (one visual at a time, each handed to the next; the chest band is never empty, which also keeps the embroidered name on her
scrubs covered): BEATS.md.
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
import cut  # noqa: E402

ROOT = cut.ROOT
REEL = "nia-rosacea-t2"
PUB = ROOT / "brand/remotion/public/fast"
D = PUB / REEL
REC = Path(__file__).parent
FPS = cut.FPS
TOK = json.loads((ROOT / "brand/kit/tokens.json").read_text(encoding="utf-8"))["motion"]["spring"]
FIRST = {"settle": 14, "snap": 7, "float": 48, "heavy": 23}

KW = cut.kept_words()


def wf(word, after=0):
    """output frame of the first kept word starting with `word` at or after output frame `after`"""
    w = word.lower()
    for x in KW:
        if x["f"] >= after and x["w"].lower().strip(".,?!").startswith(w):
            return x["f"]
    raise KeyError(word)


# ---------------------------------------------------------------- captions: 1-3 words, cut on at the onset
def captions():
    ph, cur = [], []
    START = {"It's", "It", "If", "This", "We", "I"}   # whisper left these sentence starts without the full stop before them
    for i, x in enumerate(KW):
        cur.append(x)
        nxt = KW[i + 1] if i + 1 < len(KW) else None
        end = (x["w"][-1] in ".,?!" and x["w"] != "Dr.") or len(cur) == 3 or (nxt and (nxt["f"] - x["f"] > 14 or nxt["w"] in START))
        if end:
            ph.append(cur); cur = []
    if cur:
        ph.append(cur)
    out = []
    for k, p in enumerate(ph):
        t = " ".join(x["w"] if x["w"] == "Dr." else x["w"].strip(".,?!") for x in p)
        t = t.replace("Niacinamide", "niacinamide").replace("Production", "production")
        to = ph[k + 1][0]["f"] if k + 1 < len(ph) else cut.SPEECH_END
        out.append({"from": p[0]["f"], "to": to, "text": t})
    return out


# ---------------------------------------------------------------- spring step (spring.ts closed form) for the clip frame maps
def step(t, s):
    if t <= 0:
        return 0.0
    k, c, m = s["stiffness"], s["damping"], s["mass"]
    w = (k / m) ** 0.5; z = c / (2 * (k * m) ** 0.5)
    if z < 1:
        wd = w * (1 - z * z) ** 0.5
        return 1 - np.exp(-z * w * t) * (np.cos(wd * t) + (z * w / wd) * np.sin(wd * t))
    if z == 1:
        return 1 - np.exp(-w * t) * (1 + w * t)
    r = (z * z - 1) ** 0.5; r1 = -w * (z - r); r2 = -w * (z + r)
    return 1 - (r2 * np.exp(r1 * t) - r1 * np.exp(r2 * t)) / (r2 - r1)


def chase(f, keys, name):
    s = TOK[name]["$value"]
    x = keys[0][1]
    for i in range(1, len(keys)):
        if keys[i][0] > f:
            break
        x += (keys[i][1] - keys[i - 1][1]) * step((f - keys[i][0]) / FPS, s)
    return x


def sp(f, start, name):
    return step((f - start) / FPS, TOK[name]["$value"])


# ---------------------------------------------------------------- measured cheek redness (R - G) of the example clips
def redness():
    cache = REC / "redness.json"
    if cache.exists():
        return json.loads(cache.read_text())

    def frames(p, w=480, h=854):
        r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-vf", f"scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
        return np.frombuffer(r, np.uint8).reshape(-1, h, w, 3).astype(np.float32)

    def red(F, rois):
        return [float(np.mean([(f[int(y0 * 854):int(y1 * 854), int(x0 * 480):int(x1 * 480), 0] - f[int(y0 * 854):int(y1 * 854), int(x0 * 480):int(x1 * 480), 1]).mean()
                               for x0, x1, y0, y1 in rois])) for f in F]
    roi_r1 = [(0.20, 0.36, 0.40, 0.50), (0.64, 0.80, 0.40, 0.50)]   # cheeks, nose excluded (from the strips)
    roi_ab = [(0.18, 0.34, 0.36, 0.47), (0.66, 0.82, 0.36, 0.47)]
    r = {"method": "mean(R - G) over both cheek boxes, 480 x 854 frames", "roi_r1": roi_r1, "roi_ab": roi_ab,
         "r1": red(frames(D / "R1_red.mp4"), roi_r1), "a": red(frames(D / "A_cream.mp4"), roi_ab), "b": red(frames(D / "B_clear.mp4"), roi_ab)}
    cache.write_text(json.dumps(r))
    return r


# ---------------------------------------------------------------- the beats
BAND = {"left": 98, "top": 948, "w": 884, "h": 470}
caps = captions()
slots = []


def slot(id_, view, start, end, spring, props, sfx=None, box=None, takeover=False, ink=False):
    s = {"id": id_, "kind": "tech", "view": view, "start": int(start), "end": int(end), "spring": spring, "props": props}
    if ink:
        s["props"]["ink"] = [[int(start) + 8, int(end) + 6]]
    if box:
        s["box"] = box
    if takeover:
        s["takeover"] = True
    if sfx:
        s["sfx"] = {"name": sfx[0], "frame": int(start) + FIRST[spring], "gain": sfx[1]}
    slots.append(s)
    return s


# 0 hook (f0): the card is in the band from frame 0 (it covers the name on her scrubs)
t_def = wf("about") - 2
slot("title", "ntitle", 0, t_def, "heavy", {"box": BAND, "caps": "Rosacea-prone skin", "title": "Red, reactive cheeks?",
                                            "line": "A nurse explains the cream she recommends, and how it works."}, sfx=("exo_chapter", 0.32), box=BAND)
# 1 niacinamide: the term lands on her word, splits into "= vitamin B3", the molecule draws (definition: physician-check)
w_nia = wf("niacinamide")
t_jar = wf("cream") - 6
slot("define", "ndefine", t_def, t_jar, "settle", {"box": BAND, "word": w_nia, "split": w_nia + 9, "line": w_nia + 14,
                                                    "lineText": "Skin cells use it to make more ceramides, the fats that seal the barrier."}, box=BAND)
# 2 "medical grade niacinamide cream": the card grows into the plate; the clinic's turntable film + the label facts
w_cream = wf("cream")
t_face = wf("rosacea") + 1
slot("jar", "njar", t_jar, t_face + 10, "heavy", {"from": BAND, "clipFrom": 2, "pct": 5, "rows": [
    {"at": w_cream + 4, "text": "niacinamide"}, {"at": wf("and", w_cream) + 2, "text": "+ ceramides, fatty acids"},
    {"at": wf("think", w_cream) + 4, "text": "+ vitamin B5"}, {"at": wf("important", w_cream), "text": "1.75 oz / 50 g"}]}, takeover=True, ink=True)
# 3 the example window: rosacea-prone -> the redness -> inflammation calming (R1 red hold, A f60-119, B)
w_red = wf("redness")
w_bring = wf("bring")
t_bar = wf("ceramides") - 12
A_AT = wf("it's", w_red) - 4
B_AT = A_AT + 40
r1_map = [[t_face, 0], [t_face + 30, 18], [t_face + 60, 36], [A_AT, 55]]
a_map = [[A_AT, 60], [A_AT + 14, 80], [A_AT + 28, 100], [B_AT - 4, 118]]
b_map = [[B_AT, 0], [B_AT + 20, 30], [B_AT + 40, 70], [t_bar, 118]]
R = redness()
ref = float(np.mean(R["r1"][:61]))
red_series = []
for f in range(t_face, t_bar + 20):
    c1 = R["r1"][int(round(min(240, max(0, chase(f, r1_map, "float")))))]
    ca = R["a"][int(round(min(118, max(0, chase(f, a_map, "float")))))]
    cb = R["b"][int(round(min(118, max(0, chase(f, b_map, "float")))))]
    kA = min(1, max(0, sp(f, A_AT, "settle"))) if f >= A_AT else 0
    kB = min(1, max(0, sp(f, B_AT, "snap"))) if f >= B_AT else 0
    v = (c1 * (1 - kA) + ca * kA) * (1 - kB) + cb * kB
    red_series.append(round(100 * v / ref, 1))
drop = round(100 * (1 - R["b"][118] / ref))
WIN = {"left": 98, "top": 918, "w": 380, "h": 660}
PANEL = {"left": 500, "top": 918, "w": 482, "h": 640}
slot("face", "nface", t_face, t_bar, "heavy", {
    "win": WIN, "panel": PANEL, "cheek": [0.64, 0.44],
    "stages": [
        {"at": t_face, "caps": "Example", "title": "Rosacea-prone skin", "line": "A flush that keeps coming back on the cheeks and nose."},
        {"at": w_red + 1, "caps": "The redness", "title": "Widened vessels", "line": "Small blood vessels just under the skin."},
        {"at": w_bring, "caps": "Inflammation", "title": "Calming the flush", "line": "Cream on, the redness settles."},
    ],
    "r1": r1_map, "a": {"at": A_AT, "map": a_map}, "b": {"at": B_AT, "map": b_map},
    "loupe": {"at": w_red + 4, "out": w_bring},
    "meter": {"at": w_bring + 4, "f0": t_face, "red": red_series, "drop": drop, "countAt": B_AT + 8},
}, box={"left": 98, "top": 918, "w": 884, "h": 660})
# 4 ceramides + the barrier (hero): full-frame block, mortar fills along the cracks on "strengthen", irritants bounce on "barrier"
w_cer = wf("ceramides")
w_str = wf("strengthen")
w_bar = wf("barrier")
t_oil = wf("helps") + 4
P_SRC = json.loads((REC / "n1_progress.json").read_text())["p"]
b_frames, half, sealf = [], None, None
for f in range(t_bar, t_oil + 30):
    pt = min(1.0, max(0.0, sp(f, w_cer + 14, "float")))        # target progress: from "ceramides", landing on "skin barrier"
    k = int(np.searchsorted(np.array(P_SRC), pt))            # k = p_src^-1(p_tgt), nearest at or above
    b_frames.append(min(len(P_SRC) - 1, k))
    if half is None and pt >= 0.5:
        half = f
    if sealf is None and pt >= 0.9:
        sealf = f
slot("barrier", "nbarrier", t_bar, t_oil + 6, "heavy", {
    "caps": "Niacinamide → the skin makes more ceramides",
    "title": {"text": "Ceramides = the fats between skin cells", "at": [w_cer + 1, w_cer + 4, w_cer + 7, w_cer + 10, w_cer + 13, w_cer + 16, w_cer + 19]},
    "label2": {"text": "Barrier sealed: water stays in, irritants stay out", "at": w_str + 2},
    "frames": b_frames, "f0": t_bar, "half": half, "bounce": max(sealf, w_bar + 2), "mortar": [240, 176],
}, sfx=("swish", 0.24), takeover=True, ink=True)
# 5 oil production: a drawn pore + oil gland, the drop shrinks on "production"
w_prod = wf("production")
t_cmp = wf("experiencing") - 4
slot("oil", "noil", t_oil, t_cmp, "settle", {"box": BAND, "caps": "Oil production", "title": {"text": "Less oil at the surface", "at": [wf("oil") + 1, wf("oil") + 4, w_prod, w_prod + 3, w_prod + 6]},
                                             "line": "Oil (sebum) is made in small glands beside each pore.", "less": w_prod + 6}, box=BAND)
# 6 "a great product if you're experiencing rosacea": the example red and calm, one scale, the jar between
t_prod = wf("questions") - 6
# a glass plate in the gap between the two windows, behind the jar: it keeps the embroidered name on her scrubs covered
slots.append({"id": "compare_plate", "kind": "argument", "start": int(t_cmp) - 16, "end": int(t_prod), "spring": "settle", "text": {"caps": " ", "title": " ", "line": " "},
              "box": {"left": 250, "top": 1030, "w": 500, "h": 190}})  # kit GlassCard, empty: a plain glass plate; the kit card sizes to its text, so three blank rows give it ~187 px (covers the embroidered chest band)
slots.insert(next(i for i, x in enumerate(slots) if x["id"] == "oil"), slots.pop())  # drawn under the oil card: it is up before the oil card leaves, never over its text
slot("compare", "ncompare", t_cmp, t_prod, "settle", {"top": 930, "caps": "Example · rosacea-prone skin", "left": "Flushed", "right": "Calmer", "at2": t_cmp + 16},
     box={"left": 98, "top": 916, "w": 884, "h": 640})
# 7 "any questions, call our office": the real jar + the office
slot("product", "nproduct", t_prod, cut.SPEECH_END - 6, "settle", {"box": BAND, "caps": {"text": "Questions?", "at": wf("questions") + 1},
                                                                   "title": {"text": "Call our office", "at": [wf("call") + 1, wf("our", wf("call")) + 1, wf("office", wf("call")) + 1]},
                                                                   "line": "Nia-C+ Intensive Recovery Complex · 1.75 oz / 50 g"}, box=BAND)
# 8 end card over the tail
END0 = cut.SPEECH_END - 12  # the frost is up (settle, 14 f) by the tail cut; her last word "them" plays under the card's rise
slot("end", "nend", END0, cut.DUR, "settle", {"lines": ["Rosacea-prone skin?", "Ask our office about Nia-C+."], "handle": "@drarielostad"},
     sfx=("card", 0.16))
slots[-1]["hold"] = True
slots[-1]["sfx"]["frame"] = END0 + 4 + FIRST["settle"]

tl = {"schema": "fast/1", "reel": REEL, "preset": "product-talk", "fps": FPS, "durationInFrames": cut.DUR, "clip": "fast/nia-rosacea-t1/talk.mp4",
      "pieces": cut.pieces, "captions": caps, "tech": 6,
      "keywords": ["niacinamide", "rosacea", "redness", "inflammation", "ceramides", "barrier", "oil"],
      "slots": slots,
      "notes": [f"round 2: name phrase + 'a medical / med-' stutter cut; {len(cut.cuts)} pauses >= {cut.MIN_GAP} s cut to {cut.KEEP} s ({sum(c['removed'] for c in cut.cuts):.2f} s); {cut.RATE}x",
                "physician-check: niacinamide = vitamin B3, raises ceramide synthesis (Tanno 2000), reduces sebum (Draelos 2006); rosacea / redness lines",
                f"redness meter: measured mean(R-G) on the example's cheeks, ref = R1 red hold {ref:.1f}, B end {R['b'][118]:.1f} -> -{drop} %"]}
D.mkdir(parents=True, exist_ok=True)
(D / "timeline.json").write_text(json.dumps(tl, indent=1, ensure_ascii=False), encoding="utf-8")
(REC / "timeline.json").write_text(json.dumps(tl, indent=1, ensure_ascii=False), encoding="utf-8")
(REC / "cuts.json").write_text(json.dumps({"kept_src": cut.KEPT, "pause_cuts": cut.cuts, "pieces": cut.pieces}, indent=1), encoding="utf-8")
print(f"{REEL}: {cut.DUR} f ({cut.DUR / FPS:.2f} s); {len(cut.pieces)} pieces; {len(caps)} captions; redness drop {drop} %")
for s in slots:
    print(f"  {s['id']:8s} {s['start']:4d}-{s['end']:4d} ({s['end'] - s['start']:3d} f)" + (f"  sfx {s['sfx']['frame']}" if s.get("sfx") else ""))
