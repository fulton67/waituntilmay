"""QA for a trial reel v2 (reads brand/edits/trial-reels-v2/build/<name>/plan.json written by assemble.py).
  python -I qa.py <name>   -> build/<name>/qa.json + build/<name>/sheet.jpg (hook every 8 f + 5 frames around every join)
Measured, not eyeballed:
  frames   every output frame of every reel piece vs the source frame it must be (decoded at 96x170 grey): a neighbouring source
           frame matching better = a dropped / doubled frame. Crossfade frames are skipped.
  freezes  runs of identical output frames that the source does not also have
  audio    sample-step clicks within +-40 ms of each join (vs the file's own p99.9 step), audio vs video duration
  tags     codec, pix_fmt, range, size, fps"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from frame_align import frames  # noqa: E402
from audio_check import pcm, SR  # noqa: E402

name = sys.argv[1]
CFG = json.loads((HERE / "trial2.json").read_text(encoding="utf-8"))
work = Path(CFG["_work_dir"]) / name
plan = json.loads((work / "plan.json").read_text())
out, src, fps = plan["out"], plan["src"], plan["fps"]
ov = CFG[name].get("overlap", 8)
O, S = frames(out), frames(src)
q = {"name": name, "out": out, "frames_out": len(O), "frames_expected": plan["total_frames"]}

# ---- frame exactness per piece
t = plan["hook_frames"] - ov
bad, errs = [], []
for fa, fb in plan.get("vpieces") or [c["piece"] for c in plan["cuts"] if "piece" in c]:
    for i in range(fb - fa):
        o = t + i
        if o < plan["hook_frames"] or o >= len(O):  # inside the crossfade
            continue
        k = fa + i
        e = [np.abs(O[o] - S[j]).mean() if 0 <= j < len(S) else 1e9 for j in (k - 1, k, k + 1)]
        errs.append(e[1])
        if min(e[0], e[2]) + 0.05 < e[1] and np.abs(S[k] - S[k - 1 if e[0] < e[2] else k + 1]).mean() > 0.3:
            bad.append({"out_f": o, "src_f": k, "err": [round(x, 2) for x in e]})
    t += fb - fa
q["frames"] = {"checked": len(errs), "wrong_frame": len(bad), "examples": bad[:10], "err_median": round(float(np.median(errs)), 3), "err_max": round(float(np.max(errs)), 3)}

# ---- freezes the source does not have
d = np.abs(np.diff(O, axis=0)).mean(axis=(1, 2))
ds = np.abs(np.diff(S, axis=0)).mean(axis=(1, 2))
q["freeze"] = {"identical_steps_out": int((d < 0.05).sum()), "identical_steps_src": int((ds < 0.05).sum()),
               "hook_identical_steps": int((d[:plan["hook_frames"] - 1] < 0.02).sum())}
med = float(np.median(d))
q["spikes"] = [{"f": int(i), "step": round(float(d[i]), 1)} for i in np.where(d > max(10 * med, 8))[0]]

# ---- audio
x = pcm(out)
st = np.abs(np.diff(x))
p999 = float(np.quantile(st, .999))
joins = []
for j in plan.get("joins_s", []):
    i = int(j * SR)
    w = st[max(0, i - int(.04 * SR)): i + int(.04 * SR)]
    joins.append({"t": j, "max_step": round(float(w.max()), 4), "vs_p999": round(float(w.max() / p999), 2)})
q["audio"] = {"p999_step": round(p999, 4), "joins": joins, "peak": round(float(np.abs(x).max()), 3), "dur_s": round(len(x) / SR, 3), "video_dur_s": round(len(O) / fps, 3)}
pr = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_name,pix_fmt,color_range,color_space,color_transfer,width,height,r_frame_rate,bit_rate,sample_rate",
                                "-of", "json", out], capture_output=True, text=True).stdout)
q["streams"] = pr["streams"]
(work / "qa.json").write_text(json.dumps(q, indent=1))

# ---- stills sheet: hook every 8 f, then -2..+2 around every join
sel = list(range(0, plan["hook_frames"], 8)) + [plan["hook_frames"] - 1]
for j in plan.get("joins_s", []):
    f = round(j * fps)
    sel += [k for k in range(f - 2, f + 3) if 0 <= k < len(O)]
sel = sorted(set(sel))
tmp = work / "sheet_frames"
tmp.mkdir(exist_ok=True)
for p in tmp.glob("*.png"): p.unlink()
expr = "+".join(f"eq(n\\,{k})" for k in sel)
subprocess.run(["ffmpeg", "-v", "error", "-i", out, "-vf", f"select='{expr}',scale=216:384", "-vsync", "0", str(tmp / "%03d.png")], check=True)
ims = sorted(tmp.glob("*.png"))
cols = 10
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (cols * 216, rows * 404), "white")
from PIL import ImageDraw
dr = ImageDraw.Draw(sheet)
for i, (p, k) in enumerate(zip(ims, sel)):
    sheet.paste(Image.open(p), ((i % cols) * 216, (i // cols) * 404))
    dr.text(((i % cols) * 216 + 4, (i // cols) * 404 + 386), f"f{k} {k / fps:.2f}s", fill="black")
sheet.save(work / "sheet.jpg", quality=86)
print(json.dumps({k: q[k] for k in ("frames_out", "frames_expected", "frames", "freeze", "spikes", "audio")}, indent=1))
