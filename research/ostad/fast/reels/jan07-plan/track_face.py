"""Jan 07 reels: HER facial points on every frame of a talk work copy, no lag (method of brand/scripts/oct14_track_v5.py, the accepted
Oct 14 v5 lock): MediaPipe Face Landmarker in IMAGE mode on every frame (no temporal model), the patient picked as the face whose nose
tip is furthest right (Dr. Ostad stands left in both clips; identity only, never position), then a zero-phase Gaussian (sigma 1 f) inside
each detected run. A frame without her face is null and the mark hides, never held. Also every face box per frame (his + hers, padded
to hairline and chin like make_reel.track) for the faces_clear check of the pop-up windows.

  $STYLE -I research/ostad/fast/reels/jan07-plan/track_face.py <reel id>   -> public/fast/<id>/face.json
"""
import json, sys
from pathlib import Path
import numpy as np, cv2, mediapipe as mp

ROOT = Path(__file__).resolve().parents[5]
MODEL = "C:/Users/naimj/tools/models/face_landmarker.task"
# landmark indices used by the marks (image-right side = her left, the side nearer the camera, plus the midline)
IDX = [1, 2, 4, 5, 6, 19, 94, 98, 168, 195, 197, 8, 9, 10, 151,                    # nose + midline
       33, 263, 133, 362, 61, 291, 0, 17, 152, 199, 148, 377,                          # eyes, mouth, chin
       70, 105, 107, 300, 334, 336, 293, 283, 282, 46, 53, 52, 63, 66, 65,             # brows
       162, 21, 54, 103, 67, 389, 251, 284, 332, 297, 338, 356, 454, 127, 234, 93, 323, # temples / face edge
       446, 342, 353, 383, 372, 340, 345, 352, 366, 447, 264, 368, 226, 113, 225, 124, 143, 116, 117, 118, 111, 35, 31,
       346, 347, 348, 280, 330, 266, 425, 411, 427, 436, 432, 422, 424, 410, 287, 273, 335, 406, 321, 405, 314,
       358, 327, 423, 426, 391, 322, 129, 98, 203, 206, 216, 212, 202, 57, 43, 186, 92, 165, 167, 50, 36, 205, 187, 207, 192,
       397, 365, 379, 378, 400, 288, 361, 435, 401, 367, 364, 394, 172, 136, 150, 149, 176, 58, 132, 215, 177]
IDX = sorted(set(IDX))


def smooth(arr, sigma=1.0):
    n = len(arr); out = [None] * n; r = int(3 * sigma)
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2)
    i = 0
    while i < n:
        if arr[i] is None:
            i += 1; continue
        j = i
        while j < n and arr[j] is not None:
            j += 1
        seg = np.array(arr[i:j], float)
        for t in range(len(seg)):
            lo, hi = max(0, t - r), min(len(seg), t + r + 1)
            w = k[lo - t + r:hi - t + r]
            out[i + t] = (seg[lo:hi] * w[:, None, None]).sum(0) / w.sum()
        i = j
    return out


def main():
    rid = sys.argv[1]
    d = ROOT / "brand/remotion/public/fast" / rid
    cap = cv2.VideoCapture(str(d / "talk.mp4"))
    V = mp.tasks.vision
    lm = V.FaceLandmarker.create_from_options(V.FaceLandmarkerOptions(base_options=mp.tasks.BaseOptions(model_asset_path=MODEL),
                                                                      running_mode=V.RunningMode.IMAGE, num_faces=3, min_face_detection_confidence=0.4))
    raw, boxes, i = [], [], 0
    while True:
        ok, fr = cap.read()  # decode order from 0, no seeking (oct14 lesson: an OpenCV seek can land a frame off)
        if not ok:
            break
        H, W = fr.shape[:2]
        r = lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(fr, cv2.COLOR_BGR2RGB)))
        F = [np.array([[p.x * W, p.y * H] for p in f]) for f in r.face_landmarks]
        bx = []
        for L in F:
            x0, y0 = L[:, 0].min(), L[:, 1].min(); fw, fh = np.ptp(L[:, 0]), np.ptp(L[:, 1])
            bx.append([round(x0 - 0.1 * fw), round(y0 - 0.35 * fh), round(fw * 1.2), round(fh * 1.43)])
        boxes.append(bx)
        her = max(F, key=lambda L: L[4, 0]) if F else None
        # with two faces found, hers must be the right one; with one face, accept it only if its nose is right of centre-left (x > 430)
        raw.append(her[IDX] if her is not None and (len(F) > 1 or her[4, 0] > 430) else None)
        i += 1
    sm = smooth(raw)
    pts = [None if p is None else [[round(float(x), 1), round(float(y), 1)] for x, y in p] for p in sm]
    rawj = [None if p is None else [[round(float(x), 1), round(float(y), 1)] for x, y in p] for p in raw]
    out = {"n": i, "idx": IDX, "found": sum(p is not None for p in raw), "pts": pts, "boxes": boxes}
    (d / "face.json").write_text(json.dumps(out, separators=(",", ":")))
    (d / "face_raw.json").write_text(json.dumps({"idx": IDX, "pts": rawj}, separators=(",", ":")))
    print(rid, f"{out['found']}/{i} frames with her face")


if __name__ == "__main__":
    main()
