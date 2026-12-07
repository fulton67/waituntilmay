"""Jan 07 T2 r2: every procedure clip of the visit tracked locally (MediaPipe IMAGE mode, one face, no upload), gap-filled <= 8 f,
then the unbroken runs listed (Naim r2: the plan must be on moving footage of her face, never a frozen still). Writes
public/fast/assets/jan07/t2/face_<clip>.json for each clip and prints the runs >= 48 f with the face size and the gap count.

  $STYLE -I research/ostad/fast/reels/jan07-plan/t2_runs.py IMG_1730 IMG_1732 ...
"""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from t2_prep import OUT, track_asset  # noqa: E402

def track_her(name):
    """two-person clips (IMG_1730: both of them in frame): MediaPipe finds up to 2 faces per frame and HER face is the one whose nose
    is right of the frame centre (she sits right of him in every frame); a frame where only he is found stays null (gap-filled <= 8 f)"""
    import cv2, numpy as np, mediapipe as mp
    from t2_prep import MODEL, PUB, IDX, smooth, fill
    V = mp.tasks.vision
    lm = V.FaceLandmarker.create_from_options(V.FaceLandmarkerOptions(base_options=mp.tasks.BaseOptions(model_asset_path=MODEL),
                                                                      running_mode=V.RunningMode.IMAGE, num_faces=2, min_face_detection_confidence=0.4))
    cap = cv2.VideoCapture(str(PUB / f"assets/jan07/{name}.mp4")); raw = []
    while True:
        ok, fr = cap.read()
        if not ok:
            break
        H, W = fr.shape[:2]
        r = lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(fr, cv2.COLOR_BGR2RGB)))
        her = [np.array([[q.x * W, q.y * H] for q in f_]) for f_ in r.face_landmarks if f_[4].x * W > W / 2]
        raw.append(her[0][IDX] if her else None)
    pts = [None if q is None else np.asarray(q).round(1).tolist() for q in smooth(raw)]
    pts, filled = fill(pts)
    return {"n": len(raw), "idx": IDX, "pts": pts, "found": sum(q is not None for q in raw), "filled": filled, "range": [0, 999], "who": "her (nose right of centre)"}


TWO = {"IMG_1730"}  # both of them in frame: keep her face, never his

if __name__ == "__main__":
    for name in sys.argv[1:]:
        p = OUT / f"face_{name}.json"
        if name in TWO:
            t = track_her(name)
            p.write_text(json.dumps(t, separators=(",", ":")))
        elif p.exists():
            t = json.loads(p.read_text())
        else:
            t = track_asset(name, 0, 999)
            p.write_text(json.dumps(t, separators=(",", ":")))
        pts = t["pts"]; runs = []; i = 0
        while i < len(pts):
            if pts[i] is None:
                i += 1; continue
            j = i
            while j < len(pts) and pts[j] is not None:
                j += 1
            if j - i >= 48:
                idx = t["idx"]; P = pts[(i + j) // 2]
                L = {k: P[n] for n, k in enumerate(idx)}
                eye = abs(L[263][0] - L[33][0])
                runs.append((round(i / 24, 2), round(j / 24, 2), j - i, round(eye), [round(L[4][0]), round(L[4][1])]))
            i = j
        print(name, "found", t["found"], "of", t["n"], "filled", t["filled"])
        for r in runs:
            print("   run", r)
