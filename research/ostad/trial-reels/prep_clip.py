"""Retime a Flora/Krea clip into the hook's PNG frames (cephra MOTION.md section 2: measure the clip's own progress, pick frames on
a target curve; frames are picked, never blended or slowed with <OffthreadVideo playbackRate>).
  python -I prep_clip.py <clip.mp4> <out_dir> <n_out> <hold_in> <change> [src_a src_b] [--reverse]
n_out frames total; frames [0, hold_in) show the first state; the change runs over `change` frames on easeInOutQuad; the rest holds
the end state. src_a..src_b (clip frames) bounds the part of the clip used (default: whole clip, trimmed to its monotonic part).
Writes <out_dir>/0000.png.. (clip native size; Remotion scales) + progress.json (measured curve, chosen frames)."""
import json, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image


def ease(t):  # easeInOutQuad
    return 2 * t * t if t < .5 else 1 - (-2 * t + 2) ** 2 / 2


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    rev = "--reverse" in sys.argv
    clip, out, n_out, hold, change = args[0], Path(args[1]), int(args[2]), int(args[3]), int(args[4])
    out.mkdir(parents=True, exist_ok=True)
    for p in out.glob("*.png"): p.unlink()
    with tempfile.TemporaryDirectory() as td:
        subprocess.run(["ffmpeg", "-v", "error", "-i", clip, f"{td}/%05d.png"], check=True)
        fs = sorted(Path(td).glob("*.png"))
        a = int(args[5]) if len(args) > 5 else 0
        b = int(args[6]) if len(args) > 6 else len(fs) - 1
        fs = fs[a:b + 1]
        if rev: fs = fs[::-1]
        small = [np.asarray(Image.open(f).convert("L").resize((96, 170))).astype(np.float32) for f in fs]
        step = np.array([0.0] + [np.abs(small[i] - small[i - 1]).mean() for i in range(1, len(small))])
        # the change measured against the end state: progress = 1 - |f - last| / |first - last| (monotonic by construction after cummax)
        tot = np.abs(small[0] - small[-1]).mean() + 1e-6
        prog = np.maximum.accumulate(np.clip(1 - np.array([np.abs(s - small[-1]).mean() for s in small]) / tot, 0, 1))
        picks = []
        for t in range(n_out):
            if t < hold: p = 0.0
            elif t >= hold + change: p = 1.0
            else: p = ease((t - hold) / change)
            k = int(np.searchsorted(prog, p - 1e-9))
            picks.append(min(k, len(fs) - 1))
        for i, k in enumerate(picks):
            Image.open(fs[k]).convert("RGB").save(out / f"{i:04d}.png")
        w, h = Image.open(fs[0]).size
        (out / "progress.json").write_text(json.dumps({"clip": clip, "src": [a, b], "reverse": rev, "size": [w, h], "picks": picks,
                                                       "prog": [round(float(x), 3) for x in prog], "step_max": round(float(step.max()), 2),
                                                       "step_median": round(float(np.median(step[1:])), 2)}))
        print(f"{out.name}: {n_out} frames from {len(fs)} src ({w}x{h}); step max {step.max():.2f} median {np.median(step[1:]):.2f}")


if __name__ == "__main__":
    main()
