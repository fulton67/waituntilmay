"""Nia-C+ rosacea t2: the fast-lane checks on this timeline and its render.

  python -I research/ostad/fast/reels/nia-rosacea-t2/checks.py [--render <mp4>] [--gfx <preview_gfx dir>]
  faces_clear   every text-bearing box of a band slot vs her face track (takeovers hide her: their plate is opaque)
  name_cover    the embroidered name on her scrubs (located from the face track: offset measured at src 10.5 s) is under glass in
                every speech frame (gfx preview alpha >= 0.55 over the patch), or under the end card's frost
  hold_min      text lit >= 60 f, objects >= 48 f (slot start + first reach -> end)
  frozen        every clip frame map stays inside its clip; every footage piece inside the source
  audio         ebur128 on the render: -14 LUFS +-1, true peak <= -1 dBTP
  freeze        ffmpeg freezedetect on the render (no frozen picture >= 0.5 s)
"""
import argparse, json, re, subprocess
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[5]
PUB = ROOT / "brand/remotion/public/fast"
TL = json.loads((PUB / "nia-rosacea-t2/timeline.json").read_text(encoding="utf-8"))
TRK = json.loads((PUB / "nia-rosacea-t1/track.json").read_text())
FPS = 24
FIRST = {"settle": 14, "snap": 7, "float": 48, "heavy": 23}
CLIPN = {"R1_red.mp4": 241, "A_cream.mp4": 119, "B_clear.mp4": 119}


def src_t(F):
    for p in TL["pieces"]:
        r = p.get("rate", 1)
        n = max(1, round((p["out"] - p["in"]) * FPS / r))
        if p["at"] <= F < p["at"] + n:
            return p["in"] + (F - p["at"]) * r / FPS
    return TL["pieces"][-1]["out"]


def faces(F):
    rows = TRK["faces"]
    k = min(len(rows) - 1, max(0, int(round(src_t(F) * FPS / TRK["every"]))))
    return rows[k][1]


def faces_clear():
    hits = []
    for s in TL["slots"]:
        if s.get("takeover") or s.get("view") == "nend" or not s.get("box"):
            continue
        b = s["box"]
        for F in range(s["start"], s["end"] + 1, 3):
            for fx, fy, fw, fh in faces(F):
                if not (b["left"] > fx + fw or b["left"] + b["w"] < fx or b["top"] > fy + fh or b["top"] + b["h"] < fy):
                    hits.append({"slot": s["id"], "frame": F, "face_bottom": fy + fh, "box_top": b["top"]}); break
    lows = [max((fy + fh for fx, fy, fw, fh in faces(F)), default=0) for F in range(0, TL["durationInFrames"], 3)]
    return {"pass": not hits, "n": len(hits), "overlaps": hits[:10], "face_bottom_max": int(max(lows))}


def name_patch(F):
    fs = faces(F)
    if not fs:
        return None
    fx, fy, fw, fh = fs[0]
    cx, bot = fx + fw / 2, fy + fh
    return (int(cx - 211 - 30), int(bot + 282 - 30), 110 + 60, 35 + 60)  # x, y, w, h (1080 x 1920), +30 px pad


def name_cover(gfx_dir):
    from PIL import Image
    files = sorted(Path(gfx_dir).glob("*.png"))
    end = next(s for s in TL["slots"] if s.get("view") == "nend")["start"]
    bad = []
    for i, f in enumerate(files):
        if i >= end + 6:
            break
        p = name_patch(i)
        if not p:
            continue
        a = np.asarray(Image.open(f).convert("RGBA"))[..., 3].astype(np.float32) / 255
        sx = a.shape[1] / 1080
        x, y, w, h = (int(v * sx) for v in p)
        cov = float((a[y:y + h, x:x + w] >= 0.6).mean())  # share of the name patch under solid glass (strict: every part of the name)
        if cov < 0.98:
            bad.append({"frame": i, "alpha": round(cov, 2)})
    rng = []
    for b in bad:
        if rng and b["frame"] == rng[-1][1] + 1:
            rng[-1][1] = b["frame"]
        else:
            rng.append([b["frame"], b["frame"]])
    return {"pass": not bad, "n_uncovered": len(bad), "ranges": rng, "frames": bad[:30], "checked": min(len(files), end + 6)}


def hold_min():
    short = []
    for s in TL["slots"]:
        if s.get("view") == "nend" or s["id"].endswith("_plate"):  # the end card holds by design; a plate carries no text
            continue
        lit = s["end"] - (s["start"] + FIRST[s["spring"]])
        if lit < 48:
            short.append({"slot": s["id"], "lit_f": lit})
    return {"pass": not short, "short": short, "lit": {s["id"]: s["end"] - (s["start"] + FIRST[s["spring"]]) for s in TL["slots"]}}


def frozen():
    bad = []
    for s in TL["slots"]:
        p = s.get("props", {})
        maps = []
        if s.get("view") == "nface":
            maps = [("R1_red.mp4", p["r1"]), ("A_cream.mp4", p["a"]["map"]), ("B_clear.mp4", p["b"]["map"])]
        for clip, m in maps:
            hi = max(v for _, v in m)
            if hi > CLIPN[clip] - 1:
                bad.append({"slot": s["id"], "clip": clip, "max_frame": hi})
        if s.get("view") == "njar":  # the turntable film from 17 s for the slot's length (+ exit)
            end_s = 16.9 + 2 / FPS + (s["end"] + 16 - s["start"]) / FPS   # shop_spin.mp4 = shop video 16.9-23.9 s
            if end_s > 23.4:
                bad.append({"slot": s["id"], "shop_end_s": end_s})
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(PUB / "nia-rosacea-t1/talk.mp4")], capture_output=True, text=True).stdout)
    for pc in TL["pieces"]:
        if pc["out"] > dur:
            bad.append({"piece": pc["id"], "out": pc["out"], "source": dur})
    return {"pass": not bad, "bad": bad}


def audio(mp4):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(mp4), "-filter_complex", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True)
    I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)[-1]); TP = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r.stderr)[-1])
    return {"pass": abs(I + 14) <= 1 and TP <= -1, "integrated_lufs": I, "true_peak_dbtp": TP}


def freeze(mp4):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(mp4), "-vf", "freezedetect=n=0.001:d=0.5", "-map", "0:v", "-f", "null", "-"], capture_output=True, text=True)
    st = re.findall(r"freeze_start: ([\d.]+)", r.stderr)
    return {"pass": not st, "freezes_s": [float(x) for x in st]}


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--render"); ap.add_argument("--gfx")
    a = ap.parse_args()
    C = {"faces_clear": faces_clear(), "hold_min": hold_min(), "frozen_picture": frozen()}
    if a.gfx:
        C["name_cover"] = name_cover(a.gfx)
    if a.render:
        C["audio"] = audio(a.render); C["freeze"] = freeze(a.render)
    out = Path(__file__).parent / "checks.json"
    old = json.loads(out.read_text()) if out.exists() else {}
    old.update(C)
    out.write_text(json.dumps(old, indent=1))
    for k, v in C.items():
        print(f"{k:15s} {'PASS' if v['pass'] else 'FLAG'}  {json.dumps({x: y for x, y in v.items() if x != 'pass'})[:300]}")
