"""face_check (FAST LANE t9): does any graphic cover his face? Measured on rendered pixels.

  python -I face_check.py <final.mp4> <preview_gfx dir (quarter-scale RGBA PNGs from tools/dead_frames.py --reel)> <timeline.json> <out.json>

Face: OpenCV YuNet on the final render every 2nd frame, the best-scoring box kept when it stays within 160 px of the last kept centre
(this drops the clay busts and tissue loupes). Frames with no detection reuse the nearest kept box (his head moves slowly).
Graphics: alpha > 0.1 in the gfx pass. Coverage is the share of the box covered, both unpadded and padded by 12 % on every side.
Exempt: the full-frame takeovers, i.e. the cream-room takeover slots, the dive until 20 f after its dock (the shrink into the chest
band), the room split, and the end card (full-frame blur, unchanged from t7/t8). In those he is meant to be off screen.
"""
import json, sys
from pathlib import Path
import numpy as np
import cv2
from PIL import Image

YUNET = "C:/Users/naimj/tools/models/face_detection_yunet_2023mar.onnx"
final, gdir, tlp, out = sys.argv[1:5]
tl = json.loads(Path(tlp).read_text(encoding="utf-8"))
ex = []
for s in tl["slots"]:
    v, p = s.get("view"), s.get("props", {})
    if v == "takeover":
        ex.append((s["start"], s["end"] + 20, s["id"]))
    elif v == "dive":
        ex.append((s["start"], p.get("dock", s["start"]) + 20, s["id"] + " (full frame, then the dock shrink into the chest band)"))
    elif s["id"] == "end":
        ex.append((s["start"], 99999, "end card (full-frame blur, unchanged from t7/t8)"))
    elif v == "split" and p.get("room"):
        ex.append((s["start"], s["end"] + 16, s["id"] + " (room)"))
exempt = lambda f: next((n for a, b, n in ex if a <= f <= b), None)

yn = cv2.FaceDetectorYN.create(YUNET, "", (540, 960), 0.55, 0.3, 50)
gpng = sorted(Path(gdir).glob("*.png"))
cap = cv2.VideoCapture(final)
boxes, last, i = {}, None, -1
while True:
    ok, img = cap.read()
    i += 1
    if not ok:
        break
    if i % 2:
        continue
    _, d = yn.detect(cv2.resize(img, (540, 960)))
    cand = sorted([[float(v) * 2 for v in r[:4]] + [float(r[-1])] for r in (d if d is not None else [])], key=lambda b: -b[4])
    for b in cand:
        c = (b[0] + b[2] / 2, b[1] + b[3] / 2)
        if last is None or abs(c[0] - last[0]) + abs(c[1] - last[1]) < 160:
            boxes[i] = b; last = c
            break
n = i
keys = sorted(boxes)
rows, worst = [], {"unpadded": 0.0, "padded": 0.0}
viol = []
for f in range(0, min(n, len(gpng)), 2):
    if exempt(f):
        continue
    k = min(keys, key=lambda k: abs(k - f))
    x, y, w, h, sc = boxes[k]
    a = np.asarray(Image.open(gpng[f]).convert("RGBA"))[:, :, 3] > 25
    def cov(pad):
        x0, y0 = int((x - pad * w) / 4), int((y - pad * h) / 4)
        x1, y1 = int((x + w + pad * w) / 4) + 1, int((y + h + pad * h) / 4) + 1
        r = a[max(0, y0):y1, max(0, x0):x1]
        return float(r.mean()) if r.size else 0.0
    u, p = cov(0.0), cov(0.12)
    worst["unpadded"] = max(worst["unpadded"], u); worst["padded"] = max(worst["padded"], p)
    if u > 0.0:
        viol.append({"f": f, "unpadded": round(u, 4), "padded": round(p, 4), "box": [round(v) for v in (x, y, w, h)], "detected_at": k})
    rows.append({"f": f, "chin_y": round(y + h), "unpadded": round(u, 4), "padded": round(p, 4)})
rep = {"frames": n, "checked": len(rows), "detections": len(boxes), "exempt": [[a, b, nm] for a, b, nm in ex],
       "max_unpadded": round(worst["unpadded"], 4), "max_padded": round(worst["padded"], 4), "violations": viol[:60],
       "chin_y_range": [min(r["chin_y"] for r in rows), max(r["chin_y"] for r in rows)], "pass": not viol}
Path(out).write_text(json.dumps(rep, indent=1))
print(f"face_check: {'PASS' if not viol else 'FAIL'}  checked {len(rows)} f, {len(viol)} with face pixels under a graphic; "
      f"max unpadded {rep['max_unpadded']:.3f}, padded {rep['max_padded']:.3f}; chin y {rep['chin_y_range']}")
