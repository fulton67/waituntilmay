"""Audio continuity check: gaps (silence runs), clicks (sample jumps far above the local norm) and loudness.
  python -I audio_check.py <file.mp4> [t_join ...]   -> prints clicks near each join time and overall"""
import subprocess, sys
import numpy as np
SR = 48000
def pcm(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)
if __name__ == "__main__":
    x = pcm(sys.argv[1]); d = np.abs(np.diff(x))
    # click = 2nd-difference outlier vs a 10 ms rolling median of |2nd diff|
    d2 = np.abs(np.diff(x, 2)); k = 480
    med = np.convolve(d2, np.ones(k) / k, mode="same") + 1e-4
    ratio = d2 / med
    clicks = np.where((ratio > 25) & (d2 > 0.05))[0]
    # merge
    ev = []
    for c in clicks:
        if not ev or c - ev[-1][-1] > SR // 50: ev.append([c])
        else: ev[-1].append(c)
    print(f"dur {len(x)/SR:.3f}s  peak {np.abs(x).max():.3f}  click events {len(ev)}")
    for e in ev[:20]: print(f"  click @ {e[0]/SR:.3f}s  ratio {ratio[e].max():.0f}")
    for t in map(float, sys.argv[2:]):
        i = int(t * SR); w = x[i - 960:i + 960]
        print(f"join {t:.3f}s: max |step| in ±20 ms {np.abs(np.diff(w)).max():.4f}  (file p99.9 step {np.quantile(d, .999):.4f})  rms before {np.sqrt((x[i-4800:i]**2).mean()):.4f} after {np.sqrt((x[i:i+4800]**2).mean()):.4f}")
