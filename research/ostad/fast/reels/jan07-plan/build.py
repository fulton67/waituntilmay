"""Jan 07 2025 filler session (P0007): build the two reels from make-reel's output, round t1.

  python -I research/ostad/fast/reels/jan07-plan/build.py

Video one (IMG_1731, 3:20 PM, the plan) -> jan07-plan-t1;  video two (IMG_1740, 3:30 PM, the after-chat) -> jan07-after-t1.
make-reel's own folders (jan07-plan, jan07-after) are kept untouched; this writes NEW reel ids.
  1. cuts: the name is removed by cutting its whole phrase (U2) in measured silence; reel 2 also drops "All right good" and the
     false start "and it's basically," (29.45 -> 30.66 s, both edges in measured silence).
  2. pace (PLAYBOOK 2): every measured silence >= 0.28 s inside a kept piece (a16.wav, 10 ms RMS < floor + 8 dB, the PLAYBOOK cut rule) cut to 0.20 s,
     half each side; footage at 1.12x (Remotion keeps the pitch). Tails stay slow (see TAIL).
  3. overlays in composition frames: the face marks (locked to her tracked face, src/fast/jan07/marks.tsx) and the pop-up windows
     (one at a time, in the face-free band under the faces, src/fast/jan07/Window.tsx), every start on a word onset + 1 f.
Everything is anchored to SOURCE seconds of the talk clip (word onsets from words.json) and mapped through the new pieces.
"""
import json, wave, sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[5]
PUB = ROOT / "brand/remotion/public/fast"
sys.path.insert(0, str(ROOT / "tools"))
from springs import first_reach  # noqa: E402

FPS, RATE, MIN_GAP, KEEP = 24, 1.12, 0.28, 0.20
A = "fast/assets/jan07/"
FL = A + "flora/"

# reel geometry: the window band starts under the lowest padded face box of the whole clip (face.json: plan max 908, after max 1092)
GEO = {"jan07-plan": {"top": 948, "h": 610}, "jan07-after": {"top": 1110, "h": 474}}


def level(rid):
    with wave.open(str(PUB / rid / "a16.wav")) as w:
        sr = w.getframerate(); pcm = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    hop = int(sr * 0.01)
    rms = np.sqrt(np.convolve(pcm ** 2, np.ones(hop) / hop, mode="same")[::hop] + 1e-12)
    db = 20 * np.log10(rms + 1e-9)
    return db, float(np.percentile(db, 10))


def tighten(segs, db, thr):
    out, cuts = [], []
    for a0, b0 in segs:
        i0, i1 = int(a0 * 100), int(b0 * 100)
        q = db[i0:i1] < thr
        runs, i = [], 0
        while i < len(q):
            if q[i]:
                j = i
                while j < len(q) and q[j]:
                    j += 1
                if (j - i) / 100 >= MIN_GAP:
                    runs.append((a0 + i / 100, a0 + j / 100))
                i = j
            else:
                i += 1
        a, b = a0, b0
        for r0, r1 in runs:
            if r0 <= a0 + 0.02:
                a = max(a, r1 - KEEP / 2); continue
            if r1 >= b0 - 0.02:
                b = min(b, r0 + KEEP / 2); continue
            out.append([round(a, 3), round(r0 + KEEP / 2, 3)])
            cuts.append({"silence": [round(r0, 2), round(r1, 2)], "removed": round(r1 - r0 - KEEP, 3)})
            a = r1 - KEEP / 2
        out.append([round(a, 3), round(b, 3)])
    return out, cuts


def build(rid, cfg):
    words = json.loads((PUB / rid / "words.json").read_text(encoding="utf-8"))["words"]
    old = json.loads((PUB / rid / "timeline.json").read_text(encoding="utf-8"))
    db, floor = level(rid)
    segs, cuts = tighten(cfg["segments"], db, floor + 8)  # PLAYBOOK silence: noise floor + 8 dB
    clip = f"fast/{rid}/talk.mp4"
    pieces, at = [], 0
    for k, (a, b) in enumerate(segs):
        n = max(1, round((b - a) * FPS / RATE))
        pieces.append({"id": f"s{k}", "in": a, "out": b, "at": at, "rate": RATE, "clip": clip})
        at += n
    talk_end = at

    def s2f(t):
        """source second -> composition frame (a time inside a removed pause maps to the next kept frame)"""
        for p in pieces:
            n = max(1, round((p["out"] - p["in"]) * FPS / p["rate"]))
            if p["in"] - 1e-6 <= t < p["out"]:
                return min(p["at"] + n - 1, round(p["at"] + (t - p["in"]) * FPS / p["rate"]))
            if t < p["in"]:
                return p["at"]
        return talk_end - 1

    def w(i):  # onset frame + 1 of word i
        return s2f(words[i]["s"]) + 1

    # ---- windows (one at a time; each lit >= 48 f; the next opens >= 8 f after the previous closes)
    wins = []
    for x in cfg["windows"](w):
        wins.append(x)
    wins.sort(key=lambda x: x["s"])
    for i, x in enumerate(wins):
        nxt = wins[i + 1]["s"] if i + 1 < len(wins) else None
        if "out" not in x:
            x["out"] = (nxt - 10) if nxt else max(x["s"] + first_reach("heavy") + 50, min(talk_end - 4, x["s"] + 150))
        x["out"] = max(x["out"], x["s"] + first_reach("heavy") + 48)
        if nxt is not None and x["out"] > nxt - 8:
            raise SystemExit(f"{rid}: window {x['id']} out {x['out']} overlaps next at {nxt}")
    marks = cfg["marks"](w)

    # ---- tail: the end card over muted picture that keeps moving (never past the source end)
    last_win_out = max([x["out"] for x in wins] + [talk_end])
    es = max(talk_end, last_win_out + 8)
    need = es - talk_end + 14 + 62  # end card first reach 14 f + 62 f lit
    left, at2 = need, talk_end
    for k, (tsrc, tin, tmax) in enumerate(cfg["tail"]):  # 1.0x, each source only up to its end (no frozen picture)
        n = min(left, int((tmax - tin) * FPS))
        pieces.append({"id": f"tail{k}", "in": tin, "out": round(tin + n / FPS, 3), "at": at2, "rate": 1.0, "muted": True, "clip": tsrc,
                       "reason": "end card over muted picture at 1.0x"})
        at2 += n; left -= n
        if left <= 0:
            break
    if left > 0:
        raise SystemExit(f"{rid}: tail short by {left} f")
    tn = need
    trate = 1.0
    total = talk_end + tn

    # ---- captions: make-reel's phrases, old frame -> source -> new frame
    def old2src(F):
        for p in old["pieces"]:
            n = round((p["out"] - p["in"]) * FPS)
            if p["at"] <= F < p["at"] + n:
                return p["in"] + (F - p["at"]) / FPS
        return old["pieces"][-1]["out"]
    caps = []
    for c in old["captions"]:
        t0 = old2src(c["from"])
        if not any(a - 0.05 <= t0 < b for a, b in segs):
            continue  # a phrase inside a removed stretch (the false start)
        a, b = s2f(t0), s2f(old2src(c["to"]))
        txt = cfg.get("fix", {}).get(c["text"], c["text"])
        if b > a and txt:
            caps.append({"from": a, "to": min(b, talk_end), "text": txt})
    for i in range(len(caps) - 1):
        caps[i]["to"] = min(caps[i]["to"], caps[i + 1]["from"])

    # ---- slots (title, end) in make-reel's schema so sfx_check / hold-min read them
    tslot = next(s for s in old["slots"] if s["kind"] == "title")
    title = {**tslot, "id": "title", "start": 1, "end": 1 + first_reach("heavy") + 62, "text": {**tslot["text"], "title": cfg["title"]},
             "sfx": {"name": "exo_chapter", "frame": 1 + first_reach("heavy"), "gain": 0.32}}
    if wins and wins[0]["s"] < title["end"] + 8:
        raise SystemExit(f"{rid}: first window {wins[0]['s']} inside the title (ends {title['end']})")
    end = {"id": "end", "kind": "end", "start": es, "end": total, "spring": "settle", "hold": True,
           "sfx": {"name": "card", "frame": es + first_reach("settle"), "gain": 0.16}, "box": {"left": 119, "top": 691, "w": 842}}
    hero = next(x for x in wins if x.get("hero"))
    slots = [title, end] + [{"id": x["id"], "kind": "window", "start": x["s"], "end": x["out"], "spring": "heavy",
                             "box": {"left": 98, "top": GEO[rid]["top"], "w": 884, "h": GEO[rid]["h"]},
                             **({"sfx": {"name": "exo_card", "frame": x["s"] + first_reach("heavy"), "gain": 0.24}} if x is hero else {})} for x in wins]
    tl = {"schema": "fast/1", "reel": cfg["id"], "preset": old["preset"], "fps": FPS, "durationInFrames": total, "clip": clip,
          "pieces": pieces, "captions": caps, "keywords": old.get("keywords", []), "slots": sorted(slots, key=lambda s: s["start"]),
          "jan07": {"face": f"fast/{rid}/face_v2.json", "geo": GEO[rid], "windows": wins, "marks": marks},
          "notes": [f"t1: {len(cuts)} pause cuts ({sum(c['removed'] for c in cuts):.2f} s), footage {RATE}x; name phrase cut whole (U2)",
                    *cfg.get("notes", [])]}
    d = PUB / cfg["id"]
    d.mkdir(parents=True, exist_ok=True)
    (d / "timeline.json").write_text(json.dumps(tl, indent=1, ensure_ascii=False), encoding="utf-8")
    rec = ROOT / "research/ostad/fast/reels" / cfg["id"]
    rec.mkdir(parents=True, exist_ok=True)
    (rec / "timeline.json").write_text(json.dumps(tl, indent=1, ensure_ascii=False), encoding="utf-8")
    (rec / "cuts.json").write_text(json.dumps({"segments": cfg["segments"], "pace_cuts": cuts}, indent=1), encoding="utf-8")
    print(f"{cfg['id']}: {total} f ({total / FPS:.1f} s), talk {talk_end} f, {len(segs)} segments, {len(cuts)} pause cuts, tail rate {trate:.2f}")
    for x in wins:
        print(f"   window {x['id']:8s} {x['s']:5d}-{x['out']:5d} ({x['out'] - x['s']} f)  {x['caps']}")
    for m in marks:
        print(f"   mark   {m['type']:8s} {m['s']:5d}-{m['out']:5d}")
    return tl


# ------------------------------------------------------------------------------------------------ pane helpers
def clip(src, frm, cx, cy, zoom, rate=1.0):
    return {"kind": "clip", "src": A + src + ".mp4", "from": frm, "c": [cx, cy], "zoom": zoom, "rate": rate}


def flora_clip(name, go):
    """a Flora clip retimed per MOTION.md 2: its frames + its measured monotonic progress, inverted for the float spring from `go`"""
    pr = json.loads((PUB / "assets/jan07/flora" / f"{name}f/progress.json").read_text())
    return {"kind": "frames", "dir": FL + name + "f", "n": pr["n"], "pm": pr["pm"], "go": go}


def stills(a, b, wipe):
    return {"kind": "stills", "a": FL + a + ".jpg", "b": FL + b + ".jpg", "wipe": wipe}


def words_of(s):
    return s.split()


# ------------------------------------------------------------------------------------------------ reel 1: the plan (IMG_1731)
def plan_windows(w):
    # word indices: 47 temples. | 84 temporal 95 smooth | 100 benefits | 112 jawline | 132 laugh 143 improve | 155 profile 158 nose
    # 169 bridge | 175 structure
    return [
        {"id": "w1", "s": w(45), "out": w(59) - 2, "caps": "The procedure · temples", "title": "A fine needle at the temple",
         "panes": [clip("IMG_1733", 4.0, 600, 880, 1.45)], "src_note": "IMG_1733 4.0 s on: needle into the temple (clearest entry)"},
        {"id": "w2", "s": w(84), "out": w(97) - 10, "caps": "Temporal atrophy", "title": "Volume lost at the temple leaves a hollow",
         "line": "Filler placed deep lifts it level", "line_at": w(95),
         "panes": [stills("J1A", "J1B", w(95))], "leader": [{"at": w(84) + 10, "to": [0.47, 0.30]}, {"at": w(95) + 4, "to": [0.47, 0.56]}],
         "hero": True, "src_note": "Flora J1A -> J1B (generic tissue), wiped on 'smooth'"},
        {"id": "w3", "s": w(97), "out": w(112) - 10, "caps": "Injecting the temple", "title": "The needle enters at the hollow",
         "panes": [clip("IMG_1732", 12.0, 520, 1000, 1.3)], "src_note": "IMG_1732 12.0 s on: needle at the temple"},
        {"id": "w4", "s": w(112), "out": w(132) - 10, "caps": "Right after", "title": "Temples smooth, not overfilled",
         "panes": [clip("IMG_1734", 2.5, 700, 760, 1.15)], "src_note": "IMG_1734 2.5 s on (his words there: 'how smooth they got ... not overfilled')"},
        {"id": "w5", "s": w(132), "out": w(155) - 10, "caps": "Laugh lines = nasolabial folds", "title": "Filler under the fold lifts the crease",
         "panes": [clip("IMG_1736", 13.5, 560, 1060, 1.55), flora_clip("J2", w(132) + 6)], "src_note": "IMG_1736 13.5 s on (cannula along the fold) | Flora J2 retimed to float from 'laugh lines'"},
        {"id": "w6", "s": w(158), "out": w(175) - 10, "caps": "Nose · bridge", "title": "Filler placed along the bridge",
         "panes": [clip("IMG_1738", 1.0, 600, 800, 1.5)], "src_note": "IMG_1738 1.0 s on: needle along the bridge"},
        {"id": "w7", "s": w(175), "caps": "Structure", "title": "A support line along the bridge", "line": "The profile reads straighter",
         "line_at": w(184), "panes": [stills("J3A", "J3B", w(175) + 30)], "leader": [{"at": w(175) + 34, "to": [0.62, 0.28]}],
         "src_note": "Flora J3A -> J3B stills (the edit was too subtle for a clip)"},
    ]


def plan_marks(w):
    return [
        {"type": "temple", "s": w(25), "out": w(48) + 30},                                   # "hollowness on her temples"
        {"type": "widths", "s": w(51), "out": w(59) + 4},                                    # "simple treatment ... proportions"
        {"type": "contour", "s": w(65), "out": w(73) + 6, "jaw": w(71), "cheek": w(66), "chin": w(72)},  # cheeks / jawline / chin
        {"type": "temple", "s": w(84), "out": w(97) - 4, "entry": w(87)},                  # "temporal atrophy" + "injecting here"
        {"type": "contour", "s": w(112), "out": w(123) - 6, "jaw": w(112), "cheek": w(119)},  # "lift up the jawline ... cheekbone"
        {"type": "fold", "s": w(132), "out": w(147), "entry": w(139)},                     # "laugh lines" + cannula path
        {"type": "nose", "s": w(155), "out": w(192) + 8, "entry": w(169), "tip": w(175)},   # profile / bridge / structure
    ]


# ------------------------------------------------------------------------------------------------ reel 2: the after-chat (IMG_1740)
def after_windows(w):
    # 41 temples 44 smoother | 46 shape 56 pretty | 64 laugh | 78 bridge 81 nose | 89 strut | 103 nice 106 bruising (spliced indices)
    return [
        {"id": "w1", "s": w(41), "out": w(52) - 10, "caps": "Temples", "title": "Smoother: the hollow filled level",
         "panes": [stills("J1A", "J1B", w(44))], "leader": [{"at": w(44) + 4, "to": [0.47, 0.56]}], "hero": True,
         "src_note": "Flora J1A -> J1B, wiped on 'smoother'"},
        {"id": "w2", "s": w(52), "out": w(64) - 10, "caps": "An example of his approach", "title": "Before · right after",
         "panes": [{"kind": "ba", "before": {"src": "fast/jan07-plan/talk.mp4", "from": 2.6, "c": [778, 722], "zoom": 2.2},
                    "after": {"src": "fast/jan07-after/talk.mp4", "from": 14.2, "c": [818, 806], "zoom": 2.01}}],
         "src_note": "IMG_1731 2.6 s (3:20 PM, before) | IMG_1740 14.2 s (3:30 PM, right after)"},
        {"id": "w3", "s": w(64), "out": w(78) - 10, "caps": "Laugh lines (nasolabial folds)", "title": "Much softer: filler under the fold",
         "panes": [clip("IMG_1736", 13.5, 560, 1060, 1.55), flora_clip("J2", w(66))], "src_note": "IMG_1736 13.5 s | Flora J2 retimed to float from 'got (much softer)'"},
        {"id": "w4", "s": w(78), "out": w(103) - 10, "caps": "Nose · a better strut", "title": "Filler placed along the bridge",
         "line": "A support line that lifts it", "line_at": w(89),
         "panes": [clip("IMG_1738", 1.0, 600, 800, 1.5), stills("J3A", "J3B", w(89) + 4)], "leader": [{"at": w(89) + 8, "to": [0.62, 0.28], "pane": 1}],
         "src_note": "IMG_1738 1.0 s (needle along the bridge) | Flora J3A -> J3B wiped on 'strut'"},
        {"id": "w5", "s": w(103), "caps": "Why no bruising", "title": "A blunt cannula pushes vessels aside",
         "line": "A sharp needle can nick one", "line_at": w(106),
         "panes": [{"kind": "pair", "a": FL + "V1A.jpg", "b": FL + "V1B.jpg", "la": "Needle: nicks a vessel", "lb": "Cannula: slides past", "at": w(103) + 18}],
         "leader": [{"at": w(103) + 30, "to": [0.70, 0.55]}],
         "src_note": "Flora V1A | V1B stills (tissue cross-section, instrument tip only, no hands); his words, IMG_1734: 'I use a cannula ... the chance of bruising is significantly less'"},
    ]


def after_marks(w):
    return [
        {"type": "temple", "s": w(26), "out": w(35)},                     # her "my temples"
        {"type": "nose", "s": w(29), "out": w(35) + 4},                    # "my nose just look straighter"
        {"type": "temple", "s": w(41), "out": w(45) + 12},                 # "her temples are definitely smoother"
        {"type": "outline", "s": w(46), "out": w(57)},                     # "the shape of her face"
        {"type": "fold", "s": w(64), "out": w(70)},                        # "her laugh lines got much softer"
        {"type": "nose", "s": w(78), "out": w(101), "entry": w(78), "tip": w(89)},  # bridge / strut / lifted
    ]


CFG = {
    "jan07-plan": {"id": "jan07-plan-t1", "title": "Temples, laugh lines, nose", "segments": [[6.77, 57.978]],
                   "windows": plan_windows, "marks": plan_marks,
                   "tail": [("fast/jan07-after/talk.mp4", 0.3, 4.0)],
                   "notes": ["sentence 0 (introduction with the patient's first name) cut whole; starts on 'She presents'",
                             "tail picture: the 3:30 PM after-shot (muted, 1.0x) under the end card: IMG_1731 ends 0.8 s after his last word"]},
    "jan07-after": {"id": "jan07-after-t1", "title": "Right after her filler", "segments": [[5.03, 9.24], [9.79, 29.45], [30.66, 34.80]],
                    "windows": after_windows, "marks": after_marks,
                    "tail": [("fast/jan07-after/talk.mp4", 34.80, 36.66), (A + "IMG_1734.mp4", 10.0, 24.0)],
                    "fix": {"just looks supernatural": "just looks super natural", "supernatural": "super natural"},
                    "notes": ["cut 0-5.03 s: 'So here we're done with the treatment, and <name>, what do you think about the whole thing?' "
                              "(no measured silence between the name and the question: energy stays >= 15 dB over the floor 3.05-4.93 s)",
                              "tail: IMG_1740 to its end, then IMG_1734 10 s on (muted, 1.0x) under the end card", "cut 9.24-9.79 'All right good'; cut 29.45-30.66 false start 'and it's basically,'"]},
}

if __name__ == "__main__":
    for rid, cfg in CFG.items():
        build(rid, cfg)
