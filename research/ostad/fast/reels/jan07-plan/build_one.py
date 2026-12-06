"""Jan 07 2025 (P0007), round 2: ONE reel from both talks -> jan07-one-t1 (Naim: merge the two, thinner face lines).

  python -I research/ostad/fast/reels/jan07-plan/build_one.py

Story (Naim): "this is what she wants" -> "this is what we're gonna give her" (temples, laugh lines, nose) -> quick procedure pop-ups
-> "this is how it turned out". Part 1 = IMG_1731 (3:20 PM), part 2 = a short reaction from IMG_1740 (3:30 PM).
  - every segment edge is inside a measured silence (a16.wav, 10 ms RMS < floor + 8 dB; listed beside each segment);
    the patient's name stays cut (IMG_1731 0-6.77 s and IMG_1740 0-5.03 s are not used);
  - pace as t1: silences >= 0.28 s inside a segment cut to 0.20 s, footage 1.12x;
  - each procedure window appears ONCE (temples needle, temporal atrophy, laugh lines, nose); part 2 carries only the 3:20 vs 3:30
    compare and the cannula / no-bruising pair;
  - the join: a hard cut in silence under one chapter card in the title-card style ("Right after · 3:30 PM / How it turned out"),
    with the chapter sound (footage stays raw: no dissolve on the picture);
  - face marks and pointer lines at stroke 0.55 x (pen 4 -> 2.2 px at 1080 wide, hairline feel).
"""
import json, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from build import FPS, RATE, A, FL, GEO, PUB, ROOT, first_reach, level, tighten, clip, flora_clip, stills  # noqa: E402

STROKE = 0.55

PARTS = [
    {"rid": "jan07-plan", "segments": [
        [6.77, 18.60],    # "She presents ... wants us to inject her temples. This is a simple treatment ... better proportions." (in 6.62-6.92, out 18.47-18.88)
        [23.92, 29.85],   # "she does have ... temporal atrophy. By injecting here, we can actually make that area smooth," (23.86-23.97, 29.65-30.19)
        [38.95, 57.95],   # "She has ... laugh lines ... improve that. And then lastly ... better bridge ... structure ... you'll see that perform." (38.86-39.07, 57.52-58.84)
    ]},
    {"rid": "jan07-after", "segments": [
        [5.03, 9.24],     # "I love it. That's what I need and my temples and my nose just look straighter." (4.95-5.11, 9.17-9.31)
        [9.79, 12.40],    # "So if you notice her temples are definitely smoother." (9.70-9.88, 12.32-12.74)
        [13.55, 22.59],   # "The shape of her face just looks super natural. She looks very pretty ... more natural and her laugh lines got much softer." (13.19-13.67, 22.53-22.65)
        [32.66, 34.80],   # "And the nice thing is there's no bruising." (32.61-32.71, 34.68-35.00)
    ]},
]
TAIL = [("fast/jan07-after/talk.mp4", 34.80, 36.66), (A + "IMG_1734.mp4", 10.0, 24.0)]


def block_db(rid):
    """10 ms block RMS in dB and its floor (p10): the meter check.py's cuts_quiet uses"""
    import wave
    import numpy as np
    with wave.open(str(PUB / rid / "a16.wav")) as wv:
        x = np.frombuffer(wv.readframes(wv.getnframes()), np.int16).astype(np.float32) / 32768
    n = len(x) // 160
    db = 20 * np.log10(np.sqrt((x[: n * 160].reshape(n, 160) ** 2).mean(1) + 1e-12))
    return db, float(np.percentile(db, 10))


def nudge(segs, outer, db, thr):
    """a pace-cut edge whose +-40 ms (the cuts_quiet window) still touches speech slides up to 80 ms, inside its silence, to the
    position with the quietest +-40 ms (segment edges chosen by hand stay where they are)"""
    fixed = {round(x, 3) for ab in outer for x in ab}
    loud = lambda t: db[max(0, int(t * 100) - 4): int(t * 100) + 4].max()
    out = [list(s) for s in segs]
    for s in out:
        for j in (0, 1):
            t = s[j]
            if round(t, 3) in fixed or loud(t) < thr:
                continue
            cands = [round(t + d / 100, 2) for d in range(-8, 9)]
            s[j] = min(cands, key=loud)
    return out


def main():
    pieces, at, maps, segs_all, cuts_all = [], 0, {}, {}, {}
    for part in PARTS:
        rid = part["rid"]; clipp = f"fast/{rid}/talk.mp4"
        db, floor = level(rid)
        segs, cuts = tighten(part["segments"], db, floor + 8)
        bdb, bfl = block_db(rid)
        segs = nudge(segs, part["segments"], bdb, bfl + 8)
        segs_all[rid], cuts_all[rid] = segs, cuts
        mine = []
        for a, b in segs:
            n = max(1, round((b - a) * FPS / RATE))
            p = {"id": f"{'p' if rid.endswith('plan') else 'a'}{len(mine)}", "in": a, "out": b, "at": at, "rate": RATE, "clip": clipp}
            pieces.append(p); mine.append(p); at += n
        maps[rid] = mine
    talk_end = at
    join = maps["jan07-after"][0]["at"]

    def s2f(rid, t):
        ps = maps[rid]
        for p in ps:
            n = max(1, round((p["out"] - p["in"]) * FPS / p["rate"]))
            if p["in"] - 1e-6 <= t < p["out"]:
                return min(p["at"] + n - 1, round(p["at"] + (t - p["in"]) * FPS / p["rate"]))
            if t < p["in"]:
                return p["at"]
        last = ps[-1]
        return last["at"] + max(1, round((last["out"] - last["in"]) * FPS / last["rate"])) - 1

    words = {rid: json.loads((PUB / rid / "words.json").read_text(encoding="utf-8"))["words"] for rid in maps}

    def kept(rid, i):
        t = words[rid][i]["s"]
        return any(a - 0.05 <= t < b for a, b in segs_all[rid])

    def W(rid):
        def w(i):
            if not kept(rid, i):
                raise SystemExit(f"{rid}: word {i} '{words[rid][i]['w']}' is not in a kept segment")
            return s2f(rid, words[rid][i]["s"]) + 1
        return w

    p, q = W("jan07-plan"), W("jan07-after")
    gp, ga = GEO["jan07-plan"], GEO["jan07-after"]

    # ---- windows: each procedure once; part-1 windows in the plan clip's face-free band, part-2 in the after clip's
    wins = [
        {"id": "w1", "s": p(45), "out": p(51) + 30, "caps": "The procedure · temples", "title": "A fine needle at the temple",
         "panes": [clip("IMG_1733", 4.0, 600, 880, 1.45)], "src_note": "IMG_1733 4.0 s on: needle into the temple, on 'inject her temples'"},
        {"id": "w2", "s": p(84), "caps": "Temporal atrophy", "title": "Volume lost at the temple leaves a hollow",
         "line": "Filler placed deep lifts it level", "line_at": p(95),
         "panes": [stills("J1A", "J1B", p(95))], "leader": [{"at": p(84) + 10, "to": [0.47, 0.30]}, {"at": p(95) + 4, "to": [0.47, 0.56]}],
         "hero": True, "src_note": "Flora J1A -> J1B (generic tissue), wiped on 'smooth'"},
        {"id": "w3", "s": p(132), "out": p(147) + 4, "caps": "Laugh lines = nasolabial folds", "title": "Filler under the fold lifts the crease",
         "panes": [clip("IMG_1736", 13.5, 560, 1060, 1.55), flora_clip("J2", p(132) + 6)],
         "src_note": "IMG_1736 13.5 s on (cannula along the fold) | Flora J2 retimed to float from 'laugh lines'"},
        {"id": "w4", "s": p(158), "caps": "Nose · bridge", "title": "Filler placed along the bridge",
         "line": "A support line that lifts it", "line_at": p(175),
         "panes": [clip("IMG_1738", 1.0, 600, 800, 1.5), stills("J3A", "J3B", p(175) + 4)], "leader": [{"at": p(175) + 8, "to": [0.62, 0.28], "pane": 1}],
         "src_note": "IMG_1738 1.0 s (needle along the bridge) | Flora J3A -> J3B wiped on 'structure'"},
        {"id": "w5", "s": q(41), "out": q(64) - 4, "caps": "3:20 PM vs 3:30 PM", "title": "Before · right after", "top": ga["top"], "h": ga["h"],
         "panes": [{"kind": "ba", "before": {"src": "fast/jan07-plan/talk.mp4", "from": 2.6, "c": [778, 722], "zoom": 2.2},
                    "after": {"src": "fast/jan07-after/talk.mp4", "from": 14.2, "c": [818, 806], "zoom": 2.01}}],
         "src_note": "IMG_1731 2.6 s (3:20 PM, before) | IMG_1740 14.2 s (3:30 PM, right after), on 'her temples'"},
        {"id": "w6", "s": q(102), "caps": "Why no bruising", "title": "A blunt cannula pushes vessels aside", "top": ga["top"], "h": ga["h"],
         "line": "A sharp needle can nick one", "line_at": q(102) + 14,
         "panes": [{"kind": "pair", "a": FL + "V1A.jpg", "b": FL + "V1B.jpg", "la": "Needle: nicks a vessel", "lb": "Cannula: slides past", "at": q(102) + 18}],
         "leader": [{"at": q(102) + 30, "to": [0.70, 0.55]}],
         "src_note": "Flora V1A | V1B stills (tissue cross-section, instrument tip only, no hands); his words, IMG_1734: 'I use a cannula ... the chance of bruising is significantly less'"},
    ]
    wins.sort(key=lambda x: x["s"])
    chap_s = join + 1
    chap = {"id": "chapter", "kind": "chapter", "start": chap_s, "end": chap_s + first_reach("heavy") + 62, "spring": "heavy",
            "text": {"caps": "Right after · 3:30 PM", "title": "How it turned out"},
            "sfx": {"name": "exo_chapter", "frame": chap_s + first_reach("heavy"), "gain": 0.28}}
    for i, x in enumerate(wins):
        nxt = wins[i + 1]["s"] if i + 1 < len(wins) else None
        if x["s"] < join and nxt is not None and nxt >= join:
            nxt = chap["start"]  # the last part-1 window closes before the chapter card
        if "out" not in x:
            x["out"] = (nxt - 10) if nxt else x["s"] + first_reach("heavy") + 56
        x["out"] = max(x["out"], x["s"] + first_reach("heavy") + 48)
        if nxt is not None and x["out"] > nxt - 8:
            raise SystemExit(f"window {x['id']} out {x['out']} overlaps next at {nxt}")
    if wins[[x["s"] for x in wins].index(min(x["s"] for x in wins if x["s"] >= join))]["s"] < chap["end"] + 8:
        raise SystemExit("first part-2 window inside the chapter card")

    marks = [
        {"type": "temple", "s": p(25), "out": p(47) + 20},                                   # "hollowness on her temples ... inject her temples"
        {"type": "widths", "s": p(51), "out": p(58) + 4},                                    # "simple treatment ... better proportions"
        {"type": "temple", "s": p(84), "out": p(95) + 8, "entry": p(87)},                    # "temporal atrophy" + "injecting here"
        {"type": "fold", "s": p(132), "out": p(147), "entry": p(139)},                       # "laugh lines" + cannula path
        {"type": "nose", "s": p(155), "out": p(187), "entry": p(169), "tip": p(175)},         # profile / bridge / structure
        {"type": "temple", "s": q(26), "out": q(32)},                                        # her "my temples"
        {"type": "nose", "s": q(29), "out": q(32) + 4},                                      # "my nose just look straighter"
        {"type": "temple", "s": q(41), "out": q(44) + 12},                                   # "her temples are definitely smoother"
        {"type": "outline", "s": q(46), "out": q(52) + 4},                                   # "the shape of her face"
        {"type": "fold", "s": q(64), "out": q(68) + 6},                                      # "her laugh lines got much softer"
    ]

    # ---- tail: end card over muted picture at 1.0x, never past a source end
    last_win_out = max([x["out"] for x in wins] + [talk_end])
    es = max(talk_end, last_win_out + 8)
    need = es - talk_end + 14 + 62
    left, at2 = need, talk_end
    for k, (tsrc, tin, tmax) in enumerate(TAIL):
        n = min(left, int((tmax - tin) * FPS))
        pieces.append({"id": f"tail{k}", "in": tin, "out": round(tin + n / FPS, 3), "at": at2, "rate": 1.0, "muted": True, "clip": tsrc,
                       "reason": "end card over muted picture at 1.0x"})
        at2 += n; left -= n
        if left <= 0:
            break
    if left > 0:
        raise SystemExit(f"tail short by {left} f")
    total = talk_end + need

    # ---- captions: each talk's make-reel phrases, old frame -> source -> new frame
    caps, olds = [], {}
    fix = {"just looks supernatural": "just looks super natural", "supernatural": "super natural"}
    for rid in maps:
        old = olds[rid] = json.loads((PUB / rid / "timeline.json").read_text(encoding="utf-8"))

        def old2src(F, old=old):
            for pc in old["pieces"]:
                n = round((pc["out"] - pc["in"]) * FPS)
                if pc["at"] <= F < pc["at"] + n:
                    return pc["in"] + (F - pc["at"]) / FPS
            return old["pieces"][-1]["out"]
        for c in old["captions"]:
            t0, t1 = old2src(c["from"]), old2src(c["to"])
            if not any(a - 0.05 <= t0 < b for a, b in segs_all[rid]):
                continue
            a, b = s2f(rid, t0), s2f(rid, t1)
            txt = fix.get(c["text"], c["text"])
            if b > a and txt:
                caps.append({"from": a, "to": min(b, talk_end), "text": txt})
    caps.sort(key=lambda c: c["from"])
    for i in range(len(caps) - 1):
        caps[i]["to"] = min(caps[i]["to"], caps[i + 1]["from"])

    tslot_p = next(s for s in olds["jan07-plan"]["slots"] if s["kind"] == "title")
    tslot_a = next(s for s in olds["jan07-after"]["slots"] if s["kind"] == "title")
    chap["top"] = tslot_a.get("top")
    title = {**tslot_p, "id": "title", "start": 1, "end": 1 + first_reach("heavy") + 62, "text": {**tslot_p["text"], "title": "Temples, laugh lines, nose"},
             "sfx": {"name": "exo_chapter", "frame": 1 + first_reach("heavy"), "gain": 0.32}}
    if wins[0]["s"] < title["end"] + 8:
        raise SystemExit(f"first window {wins[0]['s']} inside the title (ends {title['end']})")
    end = {"id": "end", "kind": "end", "start": es, "end": total, "spring": "settle", "hold": True,
           "sfx": {"name": "card", "frame": es + first_reach("settle"), "gain": 0.16}, "box": {"left": 119, "top": 691, "w": 842}}
    hero = next(x for x in wins if x.get("hero"))
    slots = [title, chap, end] + [{"id": x["id"], "kind": "window", "start": x["s"], "end": x["out"], "spring": "heavy",
                                   "box": {"left": 98, "top": x.get("top", gp["top"]), "w": 884, "h": x.get("h", gp["h"])},
                                   **({"sfx": {"name": "exo_card", "frame": x["s"] + first_reach("heavy"), "gain": 0.24}} if x is hero else {})} for x in wins]
    tl = {"schema": "fast/1", "reel": "jan07-one-t1", "preset": olds["jan07-plan"]["preset"], "fps": FPS, "durationInFrames": total,
          "clip": "fast/jan07-plan/talk.mp4", "pieces": pieces, "captions": caps, "keywords": olds["jan07-plan"].get("keywords", []),
          "slots": sorted(slots, key=lambda s: s["start"]),
          "jan07": {"face": "fast/jan07-plan/face_v2.json",
                    "faces": {"fast/jan07-plan/talk.mp4": "fast/jan07-plan/face_v2.json", "fast/jan07-after/talk.mp4": "fast/jan07-after/face_v2.json"},
                    "stroke": STROKE, "geo": gp, "windows": wins, "marks": marks},
          "notes": ["round 2: one reel from IMG_1731 (part 1) + IMG_1740 (part 2), joined in silence under the chapter card",
                    f"pause cuts: plan {len(cuts_all['jan07-plan'])}, after {len(cuts_all['jan07-after'])}; footage {RATE}x; name phrases not used",
                    f"face marks and pointers at stroke {STROKE} x"]}
    d = PUB / "jan07-one-t1"; d.mkdir(parents=True, exist_ok=True)
    (d / "timeline.json").write_text(json.dumps(tl, indent=1, ensure_ascii=False), encoding="utf-8")
    rec = ROOT / "research/ostad/fast/reels/jan07-one-t1"; rec.mkdir(parents=True, exist_ok=True)
    (rec / "timeline.json").write_text(json.dumps(tl, indent=1, ensure_ascii=False), encoding="utf-8")
    (rec / "cuts.json").write_text(json.dumps({"parts": PARTS, "pieces": segs_all, "pace_cuts": cuts_all}, indent=1), encoding="utf-8")
    print(f"jan07-one-t1: {total} f ({total / FPS:.1f} s), talk {talk_end} f, join at f{join}")
    for x in wins:
        print(f"   window {x['id']:4s} {x['s']:5d}-{x['out']:5d} ({(x['out'] - x['s']) / FPS:.1f} s)  {x['caps']}")
    print(f"   chapter {chap['start']}-{chap['end']}")
    for m in marks:
        print(f"   mark   {m['type']:8s} {m['s']:5d}-{m['out']:5d}")


if __name__ == "__main__":
    main()
