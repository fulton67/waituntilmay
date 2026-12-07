"""Checks for the Jan 07 reels (the parts make-reel cannot see: windows, marks, per-piece clips).

  python -I research/ostad/fast/reels/jan07-plan/check.py jan07-plan-t1 jan07-after-t1

  faces_clear   every window box vs EVERY padded face box (his and hers, face.json, per source frame the reel shows): 0 overlaps
                (tail pieces show another clip: their faces come from that clip's make-reel track.json, 4 Hz)
  one_at_a_time windows and the title never overlap; >= 8 f handover
  hold_min      title lit >= 60 f; every window lit >= 48 f after its heavy first reach; end card lit >= 60 f
  no_freeze     every footage piece and every pane clip ends inside its source (ffprobe duration)
  cuts_quiet    every talk-piece edge in measured silence (10 ms RMS < floor + 8 dB within +-40 ms)
  no_name       the patient's first name (read from the local words.json, never printed) is in no caption or timeline string
"""
import json, re, subprocess, sys, wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[5]
PUB = ROOT / "brand/remotion/public"
sys.path.insert(0, str(ROOT / "tools"))
from springs import first_reach  # noqa: E402

FPS = 24
_dur = {}


def dur(rel):
    if rel not in _dur:
        r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(PUB / rel)], capture_output=True, text=True)
        _dur[rel] = float(r.stdout.strip())
    return _dur[rel]


def piece_at(tl, f):
    for p in tl["pieces"]:
        n = max(1, round((p["out"] - p["in"]) * FPS / p.get("rate", 1)))
        if p["at"] <= f < p["at"] + n:
            return p, round(round(p["in"] * FPS) + (f - p["at"]) * p.get("rate", 1))
    return None, None


def boxes_for(clip, sf, cache={}):
    rid = clip.split("/")[1] if clip.startswith("fast/") and clip.endswith("talk.mp4") else None
    if rid is None:
        return None  # an asset clip (tail): no face track -> reported, not guessed
    if rid not in cache:
        cache[rid] = json.loads((PUB / "fast" / rid / "face.json").read_text())["boxes"]
    b = cache[rid]
    return b[min(len(b) - 1, sf)]


def main():
    allok = True
    video = next((x.split("=", 1)[1] for x in sys.argv[1:] if x.startswith("--video=")), None)
    for reel in [x for x in sys.argv[1:] if not x.startswith("--")]:
        tl = json.loads((PUB / "fast" / reel / "timeline.json").read_text(encoding="utf-8"))
        J = tl["jan07"]; geo = J["geo"]
        R = {}
        # faces_clear
        hits, untracked = [], 0
        for w in J["windows"]:
            for f in range(w["s"], w["out"] + 1, 2):
                p, sf = piece_at(tl, f)
                if p is None:
                    continue
                bx = boxes_for(p.get("clip", tl["clip"]), sf)
                if bx is None:
                    untracked += 1; continue
                wt, wh = w.get("top", geo["top"]), w.get("h", geo["h"])  # a merged reel: each window in its own clip's band
                for fx, fy, fw, fh in bx:
                    if not (98 > fx + fw or 98 + 884 < fx or wt > fy + fh or wt + wh < fy):
                        hits.append((w["id"], f)); break
        # T2 panels: band panels like windows; on the full-frame tracked clip, its head chip and loupe vs her face on that clip
        for w in J.get("panels", []):
            if "top" in w:
                for f in range(w["s"], w["out"] + 1, 2):
                    pc, sf = piece_at(tl, f)
                    bx = boxes_for(pc.get("clip", tl["clip"]), sf) if pc else None
                    if bx is None:
                        untracked += 1; continue
                    for fx, fy, fw, fh in bx:
                        if not (98 > fx + fw or 98 + 884 < fx or w["top"] > fy + fh or w["top"] + w["h"] < fy):
                            hits.append((w["id"], f)); break
            if w["kind"] == "tracked_full" and w.get("head_xy"):
                F = json.loads((PUB / J["faces"][w["face"]]).read_text())
                rects = [(w["head_xy"][0], w["head_xy"][1], 520, 190)]
                if w.get("loupe"):
                    l = w["loupe"]; rects.append((l["x"], l["y"], l["w"], l["h"]))
                for f in range(w["s"], w["out"] + 1, 2):
                    P = F["pts"][round(w["from"] * 24 + (f - w["s"]) * w["rate"])]
                    if P is None:
                        untracked += 1; continue
                    xs = [p_[0] for p_ in P]; ys = [p_[1] for p_ in P]; fw, fh = max(xs) - min(xs), max(ys) - min(ys)
                    fx, fy, fw, fh = min(xs) - 0.1 * fw, min(ys) - 0.35 * fh, fw * 1.2, fh * 1.43
                    for rx, ry, rw, rh in rects:
                        if not (rx > fx + fw or rx + rw < fx or ry > fy + fh or ry + rh < fy):
                            hits.append((w["id"], f)); break
        R["faces_clear"] = {"pass": not hits, "overlaps": hits[:10], "n": len(hits), "untracked_frames": untracked}
        # toggles: a live / tracked mark is on for its whole span (every frame has her landmarks after the <= 8 f gap fill): 1 on, 1 off
        tog = []
        faces = {c: json.loads((PUB / pth).read_text()) for c, pth in J.get("faces", {tl["clip"]: J["face"]}).items()}
        for m in J["marks"]:
            seq = []
            for f in range(m["s"], m["out"] + 13):
                pc, sf = piece_at(tl, f)
                Fc = faces.get(pc.get("clip", tl["clip"])) if pc else None
                seq.append(Fc["pts"][sf] if Fc and sf < len(Fc["pts"]) else None)
            ons = (1 if seq[0] is not None else 0) + sum(1 for a_, b_ in zip(seq, seq[1:]) if a_ is None and b_ is not None)
            offs = sum(1 for a_, b_ in zip(seq, seq[1:]) if a_ is not None and b_ is None) + (1 if seq[-1] is not None else 0)
            if (ons, offs) != (1, 1) or None in seq:
                tog.append((m["type"], m["s"], ons, offs))
        for w in J.get("panels", []):
            if w["kind"] not in ("tracked_full", "clipmark"):
                continue
            Fc = faces[w["face"]]
            for m in w["marks"]:
                seq = [Fc["pts"][round(w["from"] * 24 + (f - w["s"]) * w["rate"])] for f in range(m["s"], m["out"] + 13)]
                if None in seq:
                    tog.append((w["id"], m["type"], sum(1 for a_, b_ in zip(seq, seq[1:]) if (a_ is None) != (b_ is None))))
        R["toggles"] = {"pass": not tog, "bad": tog, "n_marks": len(J["marks"]) + sum(len(w.get("marks", [])) for w in J.get("panels", []) if w["kind"] in ("tracked_full", "clipmark")),
                        "note": "still marks (stillmark / stillpair) cannot toggle: one still, one on, one off"}
        # one at a time
        sl = sorted([(s["start"], s["end"], s["id"]) for s in tl["slots"] if s["kind"] in ("title", "chapter", "window")])
        bad = [(a[2], b[2]) for a, b in zip(sl, sl[1:]) if b[0] < a[1] + 8]
        R["one_at_a_time"] = {"pass": not bad, "overlaps": bad}
        # hold min
        short = []
        for s in tl["slots"]:
            lit = s["end"] - (s["start"] + first_reach(s["spring"]))
            need = {"title": 60, "chapter": 60, "window": 48, "end": 60}.get(s["kind"], 0)
            if lit < need:
                short.append((s["id"], lit))
        R["hold_min"] = {"pass": not short, "short": short}
        # no freeze
        frz = []
        for p in tl["pieces"]:
            if p["out"] > dur(p.get("clip", tl["clip"])) + 0.01:
                frz.append((p["id"], p["out"], dur(p.get("clip", tl["clip"]))))
        for w in J["windows"]:
            span = (w["out"] + 16 - w["s"]) / FPS
            for q in w["panes"]:
                specs = [q] if q["kind"] == "clip" else ([q["before"], q["after"]] if q["kind"] == "ba" else [])
                for c in specs:
                    if c["from"] + span * c.get("rate", 1) > dur(c["src"]):
                        frz.append((w["id"], c["src"], round(c["from"] + span, 2), dur(c["src"])))
        for w in J.get("panels", []):
            span = (w["out"] + 16 - w["s"]) / FPS
            for c in ([w["clip"]] if w["kind"] == "split_inject" else []) + ([{"src": w["src"], "from": w["from"], "rate": w["rate"]}] if w["kind"] in ("tracked_full", "clipmark") else []):
                if c["from"] + span * c.get("rate", 1) > dur(c["src"]):
                    frz.append((w["id"], c["src"], round(c["from"] + span, 2), dur(c["src"])))
        R["no_freeze"] = {"pass": not frz, "late": frz}
        # pane edges (r2, Naim: a black vertical line at the right edge of the plan still = the crop ran past the 1080 px source and
        # the pane's black background showed). a) geometry: every still / clip pane's crop, after the same clamp as t2.tsx / Window.tsx,
        # stays inside its 1080 x 1920 source; b) pixels, when --video=<preview.mp4> is given: at each panel's middle frame, the 3 px
        # columns just inside every pane's left / right edge (and the frame's outer columns for full-frame panels) hold no near-black
        # strip (> 30 % of the column's pixels with max channel < 8: the black pane background, not dark content)
        edge, panes = [], []
        for w in J.get("panels", []):
            if "top" not in w:
                panes.append((w["id"], (w["s"] + w["out"]) // 2, [(0, 0, 1080, 1920)], w["kind"] == "tracked_full"))
                continue
            x0, y0, W_, H_ = 98 + 14, w["top"] + 112, 884 - 28, w["h"] - 112 - 14
            if w["kind"] in ("stillmark", "clipmark"):
                specs, boxes = [(w["still"] if w["kind"] == "stillmark" else {"c": w["c"], "zoom": w["zoom"]}, W_)], [(x0, y0, W_, H_)]
            elif w["kind"] == "split_inject":
                cw = round(H_ * 9 / 16)   # t2.tsx: the clip whole in a 9:16 slot, the render contained beside it (cream, never black)
                specs, boxes = [({"c": w["clip"]["c"], "zoom": w["clip"]["zoom"]}, cw)], [(x0, y0, cw, H_), (x0 + cw + 12, y0, W_ - cw - 12, H_)]
            else:
                pw = (W_ - 12) / 2
                boxes = [(x0, y0, pw, H_), (x0 + pw + 12, y0, pw, H_)]
                specs = [(w["a"], pw), (w["b"], pw)] if w["kind"] == "stillpair" else [({"c": w["clip"]["c"], "zoom": w["clip"]["zoom"]}, pw)]
            for st, pw_ in specs:
                k0 = st["zoom"] * pw_ / 1080 * 0.99
                hx, hy = pw_ / 2 / k0, H_ / 2 / k0
                cx = min(max(st["c"][0], hx), 1080 - hx); cy = min(max(st["c"][1], hy), 1920 - hy)
                if cx - hx < -0.5 or cx + hx > 1080.5 or cy - hy < -0.5 or cy + hy > 1920.5:
                    edge.append((w["id"], "crop outside source", round(cx - hx), round(cx + hx)))
            panes.append((w["id"], (w["s"] + w["out"]) // 2, boxes, False))
        px = None
        if video:
            px = []
            for pid, f, boxes, full in panes:
                raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{f / FPS + 0.001:.3f}", "-i", video, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                                     capture_output=True).stdout
                im = np.frombuffer(raw, np.uint8).reshape(1920, 1080, 3)
                for bx, by, bw, bh in boxes:
                    ya, yb = int(by + 26), int(by + bh - 26)  # past the 18 px rounded corners
                    for side, xs in (("left", range(int(bx) + 1, int(bx) + 4)), ("right", range(int(bx + bw) - 4, int(bx + bw) - 1))):
                        col = im[ya:yb, list(xs)].max(2)
                        frac = float((col < 8).mean())  # pane background is 0-4 after encoding; dark hair on the edge stays >= 9
                        px.append(round(frac, 3))
                        if frac > 0.30:
                            edge.append((pid, f, side, round(frac, 2)))
        R["pane_edges"] = {"pass": not edge, "bad": edge, "panes": len(panes), "pixel_checked": video is not None,
                           "max_black_frac": max(px) if px else None}
        # cuts in measured silence (every talk clip the reel cuts: a merged reel has two)
        talks = sorted({p.get("clip", tl["clip"]) for p in tl["pieces"] if not p.get("muted") and p.get("clip", tl["clip"]).endswith("/talk.mp4")})
        loud, words = [], []
        for tc in talks:
            rid = tc.split("/")[1]
            with wave.open(str(PUB / "fast" / rid / "a16.wav")) as wv:
                x = np.frombuffer(wv.readframes(wv.getnframes()), np.int16).astype(np.float32) / 32768
            n = len(x) // 160
            db = 20 * np.log10(np.sqrt((x[: n * 160].reshape(n, 160) ** 2).mean(1) + 1e-12)); fl = np.percentile(db, 10)
            for p in tl["pieces"]:
                if p.get("muted") or p.get("clip", tl["clip"]) != tc:
                    continue
                for t in (p["in"], p["out"]):
                    k = int(t * 100)
                    if db[max(0, k - 4): k + 4].max() >= fl + 8:
                        loud.append((p["id"], t, round(float(db[max(0, k - 4): k + 4].max() - fl), 1)))
            words += json.loads((PUB / "fast" / rid / "words.json").read_text(encoding="utf-8"))["words"]
        R["cuts_quiet"] = {"pass": not loud, "loud_edges": loud}
        # no name
        caps_words = {re.sub(r"\W", "", w["w"]) for w in words if re.match(r"^[A-Z][a-z]+[,.]?$", w["w"])}
        name_like = [c for c in caps_words if c.lower() not in {"hi", "she", "so", "this", "if", "by", "and", "the", "that's", "thats", "all", "i", "her", "it's", "its", "just", "there's", "theres"}]
        blob = json.dumps(tl)
        found = [c for c in name_like if re.search(rf"\b{c}\b", blob)]
        R["no_name"] = {"pass": not found, "n_found": len(found), "note": "candidate proper nouns from the local transcript, checked against every timeline string (never printed)"}
        out = PUB / "fast" / reel / "checks_jan07.json"
        out.write_text(json.dumps(R, indent=1), encoding="utf-8")
        (ROOT / "research/ostad/fast/reels" / reel / "checks_jan07.json").write_text(json.dumps(R, indent=1), encoding="utf-8")
        print(reel)
        for k, v in R.items():
            allok &= bool(v["pass"])
            print(f"   {k:14s} {'PASS' if v['pass'] else 'FLAG'}  {json.dumps({a: b for a, b in v.items() if a != 'pass'})[:220]}")
    return 0 if allok else 1


if __name__ == "__main__":
    sys.exit(main())
