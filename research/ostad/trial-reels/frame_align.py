"""Frame-align a re-cut against its source: for every output frame in [out_from, out_to) find the source frame it shows.
Reports duplicated / skipped / out-of-order frames (the round-1 "glitchy" check) and per-frame diff spikes.
  python -I frame_align.py <render.mp4> <source.mp4> <out_from_frame> <src_from_frame> [count]
Decodes both at 96x170 grey (small = fast, still unique per frame on talking-head footage)."""
import subprocess, sys
import numpy as np

W, H = 96, 170


def frames(path, start=0, count=None):
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-vf", f"scale={W}:{H}:flags=area,format=gray", "-f", "rawvideo", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
    return a[start:start + count] if count else a[start:]


def align(out, src, o0, s0, n=None):
    O = frames(out, o0, n)
    S = frames(src)
    res = []
    guess = s0
    for i, f in enumerate(O):
        lo, hi = max(0, guess - 6), min(len(S), guess + 7)
        d = np.abs(S[lo:hi] - f).mean(axis=(1, 2))
        k = int(np.argmin(d)) + lo
        res.append((i + o0, k, float(d.min())))
        guess = k + 1
    return res


if __name__ == "__main__":
    out, src, o0, s0 = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
    n = int(sys.argv[5]) if len(sys.argv) > 5 else None
    r = align(out, src, o0, s0, n)
    steps = np.diff([k for _, k, _ in r])
    bad = [(r[i + 1][0], r[i][1], r[i + 1][1]) for i, s in enumerate(steps) if s != 1]
    errs = np.array([e for *_, e in r])
    print(f"frames {len(r)}  steps!=1: {len(bad)}  match err median {np.median(errs):.2f} max {errs.max():.2f}")
    for b in bad[:40]:
        print("  out f%d: src %d -> %d" % b)
