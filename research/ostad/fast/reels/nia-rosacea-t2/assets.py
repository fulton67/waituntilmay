"""Nia-C+ rosacea t2: copy the media into the gitignored public folder and build the barrier masks.

  python -I research/ostad/fast/reels/nia-rosacea-t2/assets.py
N1A (cracked) / N1B (sealed) are one block, registered (coordinator QA pair_N1.jpg). The reveal in nia2.tsx is a canvas mix A -> B by
two arrival maps (0 = early, 0.8 = late, 1.0 = never):
  crack.png  the |A-B| crack network on the top (stratum corneum), arrival = geodesic distance along the cracks from the front corner,
             spread to the neighbouring pixels (outside the cracks A == B, so they reveal unseen)
  flush.png  the lower layer (the pink flush), arrival = depth from the top of that layer + smooth noise (a slower organic calm)
"""
import json, shutil
from pathlib import Path
import numpy as np, cv2
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[5]
E = ROOT / "brand/edits"
OUT = ROOT / "brand/remotion/public/fast/nia-rosacea-t2"
OUT.mkdir(parents=True, exist_ok=True)
N = 1024

for src, dst in [
    (E / "nia-rosacea/flora/clips/A_red_to_cream_draft480.mp4", "A_cream.mp4"),
    (E / "nia-rosacea/flora/clips/B_cream_to_clear_draft480.mp4", "B_clear.mp4"),
    (E / "flora-anatomy/rosacea/clips/R1_cephra_1080_10s_t1.mp4", "R1_red.mp4"),
    (E / "nia-rosacea/shop/niac_video_1080.mp4", "shop.mp4"),
    (E / "flora-anatomy/rosacea/stills/R3A_style3d_s3401_r1.png", "R3A_vessels.png"),
    (E / "nia-rosacea/shop/niac_front.jpg", "jar_front.jpg"),
]:
    if not (OUT / dst).exists():
        shutil.copy2(src, OUT / dst)

# render copies (the compositor seeks frame by frame: all-intra 8-bit for the AI example clips; the turntable shot trimmed 16.9-23.9 s)
import subprocess
for src, dst, vf, g in [("R1_red.mp4", "R1_red_i.mp4", "scale=720:1280:flags=lanczos", "1"), ("A_cream.mp4", "A_cream_i.mp4", "null", "1"), ("B_clear.mp4", "B_clear_i.mp4", "null", "1")]:
    if not (OUT / dst).exists():
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(OUT / src), "-vf", vf, "-c:v", "libx264", "-crf", "14", "-g", g, "-pix_fmt", "yuv420p", "-an", str(OUT / dst)], check=True)
if not (OUT / "shop_spin.mp4").exists():
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "16.9", "-t", "7", "-i", str(OUT / "shop.mp4"), "-c:v", "libx264", "-crf", "16", "-g", "12", "-pix_fmt", "yuv420p", "-an", str(OUT / "shop_spin.mp4")], check=True)
OUT.joinpath("n1").mkdir(exist_ok=True)
if not (OUT / "n1/001.jpg").exists():
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(E / "nia-rosacea/flora/clips/N1_niacinamide_barrier_draft480.mp4"), "-q:v", "2", str(OUT / "n1/%03d.jpg")], check=True)

a = cv2.resize(cv2.imread(str(E / "nia-rosacea/flora/N1A_barrier_cracked_s1801.png")), (N, N), interpolation=cv2.INTER_AREA)
b = cv2.resize(cv2.imread(str(E / "nia-rosacea/flora/N1B_barrier_sealed_s1811.png")), (N, N), interpolation=cv2.INTER_AREA)
cv2.imwrite(str(OUT / "N1A.jpg"), a, [cv2.IMWRITE_JPEG_QUALITY, 94])
cv2.imwrite(str(OUT / "N1B.jpg"), b, [cv2.IMWRITE_JPEG_QUALITY, 94])
d = np.abs(a.astype(np.int16) - b.astype(np.int16)).max(axis=2).astype(np.float32)
d = cv2.GaussianBlur(d, (0, 0), 1.2)

# the layers: the top face of the block ends where the stacked cells begin; find the flush layer by B-A redness change
lab_a = cv2.cvtColor(a, cv2.COLOR_BGR2LAB).astype(np.float32); lab_b = cv2.cvtColor(b, cv2.COLOR_BGR2LAB).astype(np.float32)
da = lab_a[..., 1] - lab_b[..., 1]                       # A is redder than B where the flush calms
rows = np.array([da[y].mean() for y in range(N)])
flush_top = int(np.argmax(np.convolve(rows, np.ones(15) / 15, mode="same") > 0.35 * rows.max()))
print("flush layer starts at row", flush_top)
TOP_END = int(0.40 * N)                                   # the top face + the stacked corneocytes (checked on the overlay)
crack = (d > 22)
crack[TOP_END:] = False
crack = ndimage.binary_opening(crack, iterations=1)
ys, xs = np.nonzero(crack)
print("crack px", crack.sum(), "bbox", xs.min(), xs.max(), ys.min(), ys.max())
# geodesic distance along the (dilated) crack network from the front-most crack pixel (largest y)
net = ndimage.binary_dilation(crack, iterations=3)
seed = (ys.max(), xs[ys.argmax()])
dist = np.full((N, N), np.inf, np.float32)
from collections import deque
q = deque([seed]); dist[seed] = 0
while q:
    y, x = q.popleft()
    dv = dist[y, x] + 1
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)):
        yy, xx = y + dy, x + dx
        if 0 <= yy < N and 0 <= xx < N and net[yy, xx] and dist[yy, xx] > dv:
            dist[yy, xx] = dv; q.append((yy, xx))
fin = np.isfinite(dist)
# islands not reached from the seed: their own straight-line distance from the seed
yy, xx = np.mgrid[0:N, 0:N]
eu = np.hypot(yy - seed[0], xx - seed[1]).astype(np.float32)
dist[net & ~fin] = eu[net & ~fin] * 1.3
mx = dist[net].max()
arr = np.where(net, dist / mx, np.nan)
# spread to every pixel of the top region from its nearest network pixel
_, (iy, ix) = ndimage.distance_transform_edt(~net, return_indices=True)
full = arr[iy, ix]
v = 0.8 * full
v[TOP_END + 40:] = 1.0                                    # never (the flush map takes the lower block)
cv2.imwrite(str(OUT / "crack.png"), np.clip(v * 255, 0, 255).astype(np.uint8))

# flush: depth below flush_top + smooth noise
rng = np.random.default_rng(1743)
noise = cv2.GaussianBlur(rng.standard_normal((N, N)).astype(np.float32), (0, 0), 38)
noise = (noise - noise.min()) / (noise.max() - noise.min())
depth = np.clip((yy - flush_top) / max(1, (N * 0.92 - flush_top)), 0, 1)
fv = 0.8 * np.clip(0.65 * depth + 0.35 * noise, 0, 1)
fv[: TOP_END + 40] = 1.0
cv2.imwrite(str(OUT / "flush.png"), np.clip(fv * 255, 0, 255).astype(np.uint8))

# QA overlay
ov = a.copy(); ov[crack] = (255, 120, 40); cv2.line(ov, (0, TOP_END), (N, TOP_END), (0, 0, 255), 2); cv2.line(ov, (0, flush_top), (N, flush_top), (0, 200, 255), 2)
for gx in range(0, N, 128):
    cv2.line(ov, (gx, 0), (gx, N), (80, 80, 80), 1); cv2.line(ov, (0, gx), (N, gx), (80, 80, 80), 1)
cv2.imwrite(str(ROOT / "brand/edits/nia-rosacea/qa_t2_crack_overlay.jpg"), ov)
print("seed", seed)
