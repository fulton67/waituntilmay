"""Burnt-in caption changes of a posted reel: per frame, the mask of near-white pixels in the caption strip (full resolution);
a caption change = the mask changes by more than `thr` of the strip. Measures the "leads" in trial2.json: the PICTURE cuts on the frame where the
caption changes (a split edit), so no frame shows the next line's caption before the cut (round-2 serum finding).
  python -I capband.py <file> <f0> <f1> [y0 y1]"""
import subprocess, sys
import numpy as np


def mask_track(path, f0, f1, y0=1560, y1=1700, fps=24):
    h = y1 - y0
    vf = f"select='between(n\,{f0}\,{f1 - 1})',crop=1080:{h}:0:{y0},format=gray"
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", vf, "-vsync", "0", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(-1, h, 1080)
    return a > 225


def changes(path, f0, f1, y0=1560, y1=1700, thr=0.004):
    m = mask_track(path, f0, f1, y0, y1)
    d = (m[1:] != m[:-1]).mean(axis=(1, 2))
    return [(f0 + k + 1, round(float(v), 4)) for k, v in enumerate(d) if v > thr]


if __name__ == "__main__":
    a = sys.argv[1:]
    print(changes(a[0], int(a[1]), int(a[2]), *(int(v) for v in a[3:5])))
