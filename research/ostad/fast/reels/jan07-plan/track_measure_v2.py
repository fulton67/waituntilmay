"""Tracking error of the Jan 07 face marks on RENDERED pixels (method of research/ostad/style/oct14/track_measure_v5.py).

  $STYLE -I research/ostad/fast/reels/jan07-plan/track_measure.py <probe.mp4> <out.json>

v2: her face = the detected face whose landmark box (padded 10 %) contains the centroid of the probe dots. v1 took the rightmost
nose, which on frames where MediaPipe misses her and finds only Dr. Ostad measured the dots against HIS face (600-760 px "errors").
A frame where no detected face contains the dots is counted as frames_no_detection, never as an error.

<probe.mp4> = Jan07PlanT1 / Jan07AfterT1 rendered with {"layer": "probe"}: the reel's footage (cut, 1.12x) plus, on every frame a mark
is live, one dot (r 6) per anchor landmark (marks.tsx PROBE_KEYS, one hue each). Per frame: the dots are found (HSV S, V >= 200, hue
within 5, a filled 9-16 px disc), MediaPipe Face Landmarker (IMAGE mode, no smoothing) finds her face (the rightmost) on the SAME
rendered frame, error = |dot centre - that landmark|. Bounds (ostad-video skill): median < 6, p95 <= 15, max <= 15 px.
"""
import json, sys
from pathlib import Path
import numpy as np, cv2, mediapipe as mp

MODEL = "C:/Users/naimj/tools/models/face_landmarker.task"
KEYS = [389, 251, 356, 426, 432, 6, 195, 4, 454, 397, 152]
HUE = {k: (i * 360 / len(KEYS)) / 2 for i, k in enumerate(KEYS)}


def main():
    src, out = sys.argv[1], Path(sys.argv[2])
    V = mp.tasks.vision
    lm = V.FaceLandmarker.create_from_options(V.FaceLandmarkerOptions(base_options=mp.tasks.BaseOptions(model_asset_path=MODEL), running_mode=V.RunningMode.IMAGE, num_faces=3))
    cap = cv2.VideoCapture(src)
    errs, per, i, frames, nodet = [], {}, -1, 0, 0
    while True:
        ok, fr = cap.read()
        if not ok:
            break
        i += 1
        hsv = cv2.cvtColor(fr, cv2.COLOR_BGR2HSV)
        sat = (hsv[..., 1] >= 200) & (hsv[..., 2] >= 200)
        if sat.sum() < 40:
            continue
        dots = []
        for k, h in HUE.items():
            dh = np.abs(hsv[..., 0].astype(int) - h)
            m = (sat & (np.minimum(dh, 180 - dh) <= 5)).astype(np.uint8)
            n, lab, st, cen = cv2.connectedComponentsWithStats(m, 8)
            for j in range(1, n):
                bw, bh, ar = st[j, 2], st[j, 3], st[j, 4]
                if 70 <= ar <= 160 and 9 <= bw <= 16 and 9 <= bh <= 16 and ar >= 0.6 * bw * bh:
                    dots.append((k, cen[j]))
        if not dots:
            continue
        # detect on a clean copy: paint the dots out with their surroundings so they do not bias the landmarker
        clean = fr.copy()
        for _, c in dots:
            cv2.circle(clean, (int(c[0]), int(c[1])), 8, (0, 0, 0), -1)
        clean = cv2.inpaint(clean, ((clean == 0).all(2)).astype(np.uint8), 3, cv2.INPAINT_TELEA)
        r = lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(clean, cv2.COLOR_BGR2RGB)))
        H, W = fr.shape[:2]
        F = [np.array([[p.x * W, p.y * H] for p in f]) for f in r.face_landmarks]
        if not F:
            nodet += 1; continue
        cx, cy = np.mean([c for _, c in dots], axis=0)
        def holds(L):
            x0, y0 = L.min(0); x1, y1 = L.max(0); px, py = 0.1 * (x1 - x0), 0.1 * (y1 - y0)
            return x0 - px <= cx <= x1 + px and y0 - py <= cy <= y1 + py
        cand = [L for L in F if holds(L)]
        if not cand:
            nodet += 1; continue
        her = max(cand, key=lambda L: L[4, 0])
        frames += 1
        for k, c in dots:
            e = float(np.linalg.norm(her[k] - c))
            errs.append(e); per.setdefault(k, []).append(e)
    a = np.array(errs) if errs else np.array([0.0])
    res = {"frames_measured": frames, "frames_no_detection": nodet, "points": len(errs),
           "median_px": round(float(np.median(a)), 2), "p95_px": round(float(np.percentile(a, 95)), 2), "max_px": round(float(a.max()), 2),
           "per_anchor": {str(k): {"median": round(float(np.median(v)), 2), "p95": round(float(np.percentile(v, 95)), 2), "max": round(float(max(v)), 2)} for k, v in per.items()}}
    res["pass"] = res["median_px"] < 6 and res["p95_px"] <= 15 and res["max_px"] <= 15
    out.write_text(json.dumps(res, indent=1))
    print(json.dumps({k: v for k, v in res.items() if k != "per_anchor"}))


if __name__ == "__main__":
    main()
