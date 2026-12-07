"""Jan 07 one reel, round 3 -> jan07-one-t2 (Jan07OneT2). The T1 cut unchanged (Naim kept the story); the overlays rebuilt.

  python -I research/ostad/fast/reels/jan07-plan/build_t2.py      (after t2_prep.py)

Naim on T1 r1: the face lines "glitch" (measured: 26 / 7 / 23 / 6 / 12 visibility toggles on the part-1 marks: his gloves cover her
face through most of IMG_1731), they "don't really examine anything", the nose is "just some nose animation", "very formula".
  - part-1 markup moves onto a STILL of her face (IMG_1731 21.5 s, unoccluded; Jan 08's accepted method): zone -> entry x -> path ->
    product beads, each on his word; live marks only in part 2 where the track is unbroken (gap-filled <= 8 f), and the build refuses
    any live / tracked mark with a null frame in its span (the toggle rule: exactly 1 on, 1 off).
  - the temple and the nose show the injection happening (t2.tsx InjectView over J1 / J3): path, beads, the MEASURED line morphing.
  - one layout family per beat: title / still plan / full-frame render takeover / full-frame real clip with tracked marks / split
    clip + animation / chapter / live marks + 3:20 vs 3:30 stills / full-frame needle vs cannula / end.
"""
import json, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from build import FPS, RATE, A, FL, GEO, PUB, ROOT, first_reach, level, tighten, clip, flora_clip  # noqa: E402
from build_one import PARTS, TAIL, STROKE, block_db, nudge  # noqa: E402

T2 = A + "t2/"


def main():
    M = json.loads((PUB / "assets/jan07/t2/measure.json").read_text())
    pieces, at, maps, segs_all = [], 0, {}, {}
    for part in PARTS:
        rid = part["rid"]; clipp = f"fast/{rid}/talk.mp4"
        db, floor = level(rid)
        segs, _ = tighten(part["segments"], db, floor + 8)
        bdb, bfl = block_db(rid)
        segs = nudge(segs, part["segments"], bdb, bfl + 8)
        segs_all[rid] = segs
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

    def W(rid):
        def w(i):
            t = words[rid][i]["s"]
            if not any(a - 0.05 <= t < b for a, b in segs_all[rid]):
                raise SystemExit(f"{rid}: word {i} '{words[rid][i]['w']}' is not in a kept segment")
            return s2f(rid, t) + 1
        return w
    p, q = W("jan07-plan"), W("jan07-after")
    gp, ga = GEO["jan07-plan"], GEO["jan07-after"]
    title_end = 1 + first_reach("heavy") + 62
    chap_s = join + 1
    chap_e = chap_s + first_reach("heavy") + 62
    HR = first_reach("heavy")

    # ---------------------------------------------------------------- measured geometry on the renders
    j1a, j1b = M["J1A"], M["J1B"]
    di = max(range(len(j1a)), key=lambda i: j1a[i][1])            # the deepest point of the skin line over the hollow
    xd, yd = j1a[di]
    j1_path = [[xd - 470, yd + 110], [xd - 220, yd + 112], [xd - 20, yd + 105]]   # in from the side, deep under the hollow
    j3a, j3b = M["J3A"], M["J3B"]
    ins = lambda pt, d=26: [pt[0] - d, pt[1]]                     # just inside the skin line
    j3_path = [ins(j3a[i]) for i in (4, 9, 14, 19, 24)]           # radix -> along the bridge (the dip) -> supratip

    still = lambda key, c, zoom, marks, label=None: {"src": M["stills"][key]["src"], "idx": M["stills"][key]["idx"], "pts": M["stills"][key]["pts"],
                                                     "c": c, "zoom": zoom, "marks": marks, **({"label": label} if label else {})}

    # ---------------------------------------------------------------- panels (one at a time, each its own family)
    s1 = next(p(i) for i in range(29, 48) if p(i) >= title_end + 8)
    panels = []
    s2 = p(84)
    # r2 (Naim: the plan "can't be a still frame"): the pre-procedure consult clip IMG_1730 (she faces camera, both temples clear,
    # no hands on her face, tracked on all 197 f), punched in with her whole head in the pane; the window closes before the clip ends
    F30 = json.loads((PUB / "assets/jan07/t2/face_IMG_1730.json").read_text())
    if any(P is None or P[F30["idx"].index(4)][0] < 540 for P in F30["pts"]):
        raise SystemExit("IMG_1730 track: a frame without her face (or on his)")
    p_out = min(s2 - 10, s1 + int(F30["n"]) - 16 - 6)
    panels.append({"id": "plan", "kind": "clipmark", "s": s1, "out": p_out, "top": gp["top"], "h": gp["h"],
                   "caps": "What she wants · temples", "title": "The plan on her own face",
                   "src": A + "IMG_1730.mp4", "from": 0.0, "rate": 1.0, "face": A + "IMG_1730.mp4", "c": [760, 700], "zoom": 1.83,
                   "marks": [{"type": "temple", "s": s1 + 6, "out": p_out - 8, "entry": p(45), "beads": [p(46), p(47), p(47) + 8]},
                             {"type": "widths", "s": p(56), "out": p_out - 8}]})
    s3 = p(132)
    panels.append({"id": "temple", "kind": "inject_full", "s": s2, "out": s3 - 10, "caps": "Temporal atrophy", "title": "Volume lost leaves a hollow",
                   "inj": {"a": FL + "J1A.jpg", "b": FL + "J1B.jpg", "size": [1600, 1195], "lineA": j1a, "lineB": j1b, "line_at": s2 + 10,
                           "path": j1_path, "path_at": p(87), "beads": [{"t": t, "at": p(88) + 6 * i} for i, t in enumerate((0.62, 0.78, 0.94))],
                           "morph": p(95), "labels": [{"text": "Hollow", "at": s2 + 14, "p": [xd, yd - 40], "out": p(95)},
                                                      {"text": "Level", "at": p(95) + 10, "p": [xd, yd - 70]}]}})
    s4 = p(155)
    panels.append({"id": "fold", "kind": "tracked_full", "s": s3, "out": s4 - 10, "src": A + "IMG_1736.mp4", "from": 13.5, "rate": 1.0,
                   "face": "fast/assets/jan07/IMG_1736.mp4",   # r2: no head chip, no loupe (Naim: the two small boxes repeated the clip)
                   "caps": "Laugh lines = nasolabial folds", "title": "Filler threaded under the fold",
                   "marks": [{"type": "fold", "side": "R", "s": s3 + 8, "out": s4 - 18, "beads": [s3 + 20 + 12 * i for i in range(4)]}]})
    panels.append({"id": "nose", "kind": "split_inject", "s": s4, "out": chap_s - 10, "top": gp["top"], "h": gp["h"],
                   "caps": "Nose · bridge", "title": "Filler laid along the bridge",
                   "clip": clip("IMG_1738", 1.0, 540, 960, 1.03),   # r2: the whole 9:16 frame in a 9:16 slot (t2.tsx); 3 % over-fit so the drift never shows an edge
                   "inj": {"a": FL + "J3A.jpg", "b": FL + "J3B.jpg", "size": [1600, 1195], "lineA": j3a, "lineB": j3b, "line_at": s4 + 10,
                           "path": j3_path, "path_at": p(169), "beads": [{"t": t, "at": p(170) + 7 * i} for i, t in enumerate((0.2, 0.42, 0.64, 0.86))],
                           "morph": p(175), "labels": []}})
    s5 = q(46)

    def head_fit(key, pw=(884 - 28 - 12) / 2, ph=ga["h"] - 112 - 14):
        """r2 (Naim: "looks cropped"): the zoom and centre that put her WHOLE head (landmark box + hair / chin margin) in the slot"""
        P = M["stills"][key]["pts"]; xs = [q_[0] for q_ in P]; ys = [q_[1] for q_ in P]
        fh = max(ys) - min(ys); need_h = fh * 1.75; need_w = (max(xs) - min(xs)) * 1.5
        k = min(ph / need_h, pw / need_w)
        cy = (min(ys) + max(ys)) / 2 - fh * 0.08
        return [round((min(xs) + max(xs)) / 2), round(cy)], round(k * 1080 / pw, 3)
    ca, za = head_fit("her_320"); cb, zb = head_fit("her_330")
    panels.append({"id": "compare", "kind": "stillpair", "s": s5, "out": q(64) - 4, "top": ga["top"], "h": ga["h"],
                   "caps": "Same light, same angle", "title": "3:20 PM vs 3:30 PM",
                   "a": still("her_320", ca, za, [{"type": "temple", "s": s5 + 10, "out": q(64) - 10}], "3:20 PM · before"),
                   "b": still("her_330", cb, zb, [{"type": "temple", "s": s5 + 20, "out": q(64) - 10, "entry": s5 + 30,
                                                            "beads": [s5 + 36, s5 + 41, s5 + 46]}], "3:30 PM · right after")})
    # r2: the needle-vs-cannula takeover is gone (Naim: he doesn't talk about the cannula in this cut); "no bruising" stays on his
    # live footage and the caption

    # live marks (part 2 only: the track there is unbroken)
    marks = [
        {"type": "temple", "s": q(41), "out": q(44) + 12, "entry": q(41) + 6, "beads": [q(42), q(43), q(44)]},    # "her temples are definitely smoother"
        {"type": "fold", "s": q(64), "out": q(68) + 6, "beads": [q(66), q(67), q(68)]},                             # "her laugh lines got much softer"
    ]

    # ---------------------------------------------------------------- one at a time, holds
    seq = sorted([(x["s"], x["out"], x["id"]) for x in panels] + [(1, title_end, "title"), (chap_s, chap_e, "chapter")])
    for a_, b_ in zip(seq, seq[1:]):
        if b_[0] < a_[1] + 8:
            raise SystemExit(f"overlap: {a_} then {b_}")
    for x in panels:
        if x["out"] - (x["s"] + HR) < 48:
            raise SystemExit(f"{x['id']} lit {x['out'] - x['s'] - HR} f < 48")

    # ---------------------------------------------------------------- tail, captions, slots (as T1)
    last = max([x["out"] for x in panels] + [talk_end])
    es = max(talk_end, last + 8)
    need = es - talk_end + 14 + 62
    left, at2 = need, talk_end
    for k, (tsrc, tin, tmax) in enumerate(TAIL):
        n = min(left, int((tmax - tin) * FPS))
        pieces.append({"id": f"tail{k}", "in": tin, "out": round(tin + n / FPS, 3), "at": at2, "rate": 1.0, "muted": True, "clip": tsrc,
                       "reason": "end card over muted picture at 1.0x"})
        at2 += n; left -= n
        if left <= 0:
            break
    total = talk_end + need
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
    title = {**tslot_p, "id": "title", "start": 1, "end": title_end, "text": {**tslot_p["text"], "title": "Temples, laugh lines, nose"},
             "sfx": {"name": "exo_chapter", "frame": 1 + HR, "gain": 0.32}}
    chap = {"id": "chapter", "kind": "chapter", "start": chap_s, "end": chap_e, "spring": "heavy", "top": tslot_a.get("top"),
            "text": {"caps": "Right after · 3:30 PM", "title": "How it turned out"}, "sfx": {"name": "exo_chapter", "frame": chap_s + HR, "gain": 0.28}}
    end = {"id": "end", "kind": "end", "start": es, "end": total, "spring": "settle", "hold": True,
           "sfx": {"name": "card", "frame": es + first_reach("settle"), "gain": 0.16}, "box": {"left": 119, "top": 691, "w": 842}}
    hero = "temple"
    slots = [title, chap, end] + [{"id": x["id"], "kind": "window", "start": x["s"], "end": x["out"], "spring": "heavy", "family": x["kind"],
                                   "box": {"left": 98, "top": x.get("top", 0), "w": 884, "h": x.get("h", 1920)},
                                   **({"sfx": {"name": "exo_card", "frame": x["s"] + HR, "gain": 0.24}} if x["id"] == hero else {})} for x in panels]
    ink = [[x["s"], x["out"] + 16] for x in panels if x["kind"] in ("inject_full", "vessel_full")]
    tl = {"schema": "fast/1", "reel": "jan07-one-t2", "preset": olds["jan07-plan"]["preset"], "fps": FPS, "durationInFrames": total,
          "clip": "fast/jan07-plan/talk.mp4", "pieces": pieces, "captions": caps, "keywords": olds["jan07-plan"].get("keywords", []),
          "slots": sorted(slots, key=lambda s: s["start"]),
          "jan07": {"face": "fast/jan07-plan/face_v3.json",
                    "faces": {"fast/jan07-plan/talk.mp4": "fast/jan07-plan/face_v3.json", "fast/jan07-after/talk.mp4": "fast/jan07-after/face_v3.json",
                              "fast/assets/jan07/IMG_1736.mp4": T2 + "face_IMG_1736.json", A + "IMG_1730.mp4": T2 + "face_IMG_1730.json"},
                    "stroke": STROKE, "geo": gp, "windows": [], "marks": marks, "panels": panels, "ink": ink},
          "notes": ["round 3 (T2): T1's cut; part-1 markup on a still of her face, injection animations over J1 / J3, one family per beat",
                    "r2: no sand sub-lines; plan on moving IMG_1730 with tracked marks; media-sized pair slots; fold without the small boxes; no cannula takeover"]}
    d = PUB / "jan07-one-t2"; d.mkdir(parents=True, exist_ok=True)
    (d / "timeline.json").write_text(json.dumps(tl, indent=1, ensure_ascii=False), encoding="utf-8")
    rec = ROOT / "research/ostad/fast/reels/jan07-one-t2"; rec.mkdir(parents=True, exist_ok=True)
    (rec / "timeline.json").write_text(json.dumps(tl, indent=1, ensure_ascii=False), encoding="utf-8")
    print(f"jan07-one-t2: {total} f ({total / FPS:.1f} s), talk {talk_end} f, join f{join}, chapter {chap_s}-{chap_e}")
    for x in panels:
        print(f"   {x['id']:8s} {x['kind']:13s} {x['s']:5d}-{x['out']:5d} ({(x['out'] - x['s']) / FPS:.1f} s)  {x['title']}")
    for m in marks:
        print(f"   live {m['type']:7s} {m['s']:5d}-{m['out']:5d}")


if __name__ == "__main__":
    main()
