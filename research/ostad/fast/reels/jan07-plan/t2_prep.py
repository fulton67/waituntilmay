"""Jan 07 one reel, round 3 (T2): the measured inputs for the markup and the injection animations. Local only (no AI, no upload).

  $STYLE -I research/ostad/fast/reels/jan07-plan/t2_prep.py

1. stills of HER face from her own footage, on unoccluded frames inside the longest stable tracked runs (picked on a face-box
   contact sheet): 3:20 = IMG_1731 work copy 21.5 s, 3:30 = IMG_1740 work copy 33.0 s. Written with their landmarks (face_v2).
2. IMG_1736 (cannula along her right nasolabial fold) tracked on every frame 11-24 s, MediaPipe IMAGE mode, the one face.
3. gap fill: a gap of <= 8 f between two tracked frames is filled by linear interpolation (the mark holds its path through a
   short occlusion instead of popping off); longer gaps stay null, and build_t2 places no live mark across them.
4. render measurements (renders are 1600 x 1195 JPGs):
   J1A / J1B  the top of the subcutaneous (yellow) band on the block's front face, per column: the skin line that dips over the
              hollow (A) and runs level once filled (B).
   J3A / J3B  the dorsum: the nose's right silhouette edge per row, radix -> tip (dip at the bridge in A, straight in B).
   V1A / V1B  the needle's nick (centroid of the deep-red blood) and the cannula tip (the vessel's deflection apex).
Writes public/fast/assets/jan07/t2/measure.json (+ stills, face tracks) and an overlay sheet in the scratch dir for review.
"""
import json, sys
from pathlib import Path

import cv2, numpy as np

ROOT = Path(__file__).resolve().parents[5]
PUB = ROOT / "brand/remotion/public/fast"
OUT = PUB / "assets/jan07/t2"
FL = PUB / "assets/jan07/flora"
MODEL = "C:/Users/naimj/tools/models/face_landmarker.task"
sys.path.insert(0, str(Path(__file__).parent))
from track_face import IDX, smooth  # noqa: E402

STILLS = {"her_320": ("jan07-plan", 21.5), "her_330": ("jan07-after", 33.0)}


def fill(pts, maxgap=8):
    out = list(pts); n = len(out); i = 0; filled = 0
    while i < n:
        if out[i] is None:
            j = i
            while j < n and out[j] is None:
                j += 1
            if 0 < i and j < n and j - i <= maxgap:
                a, b = np.array(out[i - 1], float), np.array(out[j], float)
                for k in range(i, j):
                    t = (k - i + 1) / (j - i + 1)
                    out[k] = (a + (b - a) * t).round(1).tolist()
                filled += j - i
            i = j
        else:
            i += 1
    return out, filled


def track_asset(name, t0, t1):
    import mediapipe as mp
    V = mp.tasks.vision
    lm = V.FaceLandmarker.create_from_options(V.FaceLandmarkerOptions(base_options=mp.tasks.BaseOptions(model_asset_path=MODEL),
                                                                      running_mode=V.RunningMode.IMAGE, num_faces=1, min_face_detection_confidence=0.4))
    cap = cv2.VideoCapture(str(PUB / f"assets/jan07/{name}.mp4"))
    raw, i = [], 0
    while True:
        ok, fr = cap.read()
        if not ok:
            break
        if t0 * 24 <= i <= t1 * 24:
            H, W = fr.shape[:2]
            r = lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(fr, cv2.COLOR_BGR2RGB)))
            raw.append(np.array([[p.x * W, p.y * H] for p in r.face_landmarks[0]])[IDX] if r.face_landmarks else None)
        else:
            raw.append(None)
        i += 1
    sm = smooth(raw)
    pts = [None if p is None else np.asarray(p).round(1).tolist() for p in sm]
    pts, filled = fill(pts)
    return {"n": i, "idx": IDX, "pts": pts, "found": sum(p is not None for p in raw), "filled": filled, "range": [t0, t1]}


def bg_mask(im):
    corner = np.median(np.concatenate([im[:40, :40].reshape(-1, 3), im[:40, -40:].reshape(-1, 3)]), 0)
    return np.abs(im.astype(int) - corner).sum(2) > 38


def j1_line(path, x0, x1, n=36):
    im = cv2.imread(str(path)); hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    yel = (hsv[..., 0] >= 18) & (hsv[..., 0] <= 32) & (hsv[..., 1] >= 70) & (hsv[..., 2] >= 150)
    yel = cv2.morphologyEx(yel.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)).astype(bool)
    pts = []
    for x in np.linspace(x0, x1, n):
        col = np.where(yel[:, int(x)])[0]
        pts.append([round(float(x), 1), round(float(col.min()), 1) if len(col) else None])
    ys = np.array([p[1] if p[1] is not None else np.nan for p in pts], float)
    ok = ~np.isnan(ys)
    ys = np.interp(np.arange(n), np.where(ok)[0], ys[ok])
    ys = np.convolve(np.pad(ys, 2, mode="edge"), np.ones(5) / 5, mode="valid")
    return [[p[0], round(float(y), 1)] for p, y in zip(pts, ys)]


def j3_profile(path, y0, y1, n=40):
    im = cv2.imread(str(path)); m = bg_mask(im)
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)).astype(bool)
    pts = []
    for y in np.linspace(y0, y1, n):
        row = np.where(m[int(y)])[0]
        pts.append([round(float(row.max()), 1), round(float(y), 1)])
    xs = np.convolve(np.pad([p[0] for p in pts], 2, mode="edge"), np.ones(5) / 5, mode="valid")
    return [[round(float(x), 1), p[1]] for x, p in zip(xs, pts)]


def v1_points():
    a = cv2.imread(str(FL / "V1A.jpg")); hsv = cv2.cvtColor(a, cv2.COLOR_BGR2HSV)
    red = ((hsv[..., 0] <= 6) | (hsv[..., 0] >= 172)) & (hsv[..., 1] >= 120) & (hsv[..., 2] >= 60) & (hsv[..., 2] <= 190)
    ys, xs = np.where(red)
    nick = [round(float(np.median(xs)), 1), round(float(np.median(ys)), 1)]
    b = cv2.imread(str(FL / "V1B.jpg")); g = cv2.cvtColor(b, cv2.COLOR_BGR2HSV)
    metal = (g[..., 1] <= 40) & (g[..., 2] >= 120) & (g[..., 2] <= 235) & ~bg_mask(b) == False  # placeholder, refined below
    # the cannula: low-saturation, mid-grey shaft inside the block region; its rightmost pixel cluster is the tip
    grey = (g[..., 1] <= 45) & (g[..., 2] >= 90) & (g[..., 2] <= 215)
    fg = bg_mask(b)
    shaft = grey & fg
    shaft = cv2.morphologyEx(shaft.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    nlab, lab, st, cen = cv2.connectedComponentsWithStats(shaft, 8)
    j = 1 + int(np.argmax(st[1:, 2] * (st[1:, 2] > 2 * st[1:, 3])))  # the longest wide-and-thin component
    ys2, xs2 = np.where(lab == j)
    k = np.argmax(xs2)
    tip = [round(float(xs2[k]), 1), round(float(ys2[k]), 1)]
    tail = [round(float(xs2.min()), 1), round(float(ys2[np.argmin(xs2)]), 1)]
    # needle: thin grey shaft entering from the left toward the nick
    ga = cv2.cvtColor(a, cv2.COLOR_BGR2HSV)
    sha = ((ga[..., 1] <= 45) & (ga[..., 2] >= 90) & (ga[..., 2] <= 215) & bg_mask(a)).astype(np.uint8)
    nl, la, sa, ca = cv2.connectedComponentsWithStats(cv2.morphologyEx(sha, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)), 8)
    j = 1 + int(np.argmax(sa[1:, 2] * (sa[1:, 2] > 2 * sa[1:, 3])))
    ya, xa = np.where(la == j)
    ntail = [round(float(xa.min()), 1), round(float(ya[np.argmin(xa)]), 1)]
    return {"nick": nick, "needle_tail": ntail, "cannula_tip": tip, "cannula_tail": tail}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    meas = {"stills": {}}
    for key, (rid, t) in STILLS.items():
        cap = cv2.VideoCapture(str(PUB / rid / "talk.mp4"))
        k = round(t * 24); i = 0
        while i <= k:
            ok, fr = cap.read(); i += 1
        cv2.imwrite(str(OUT / f"{key}.jpg"), fr, [cv2.IMWRITE_JPEG_QUALITY, 94])
        F = json.loads((PUB / rid / "face_v2.json").read_text())
        meas["stills"][key] = {"src": f"fast/assets/jan07/t2/{key}.jpg", "from": rid, "t": t, "frame": k, "idx": F["idx"], "pts": F["pts"][k]}
    # face tracks: IMG_1736 (fold beat) and the after talk, gap-filled
    t36 = track_asset("IMG_1736", 11.0, 24.0)
    (OUT / "face_IMG_1736.json").write_text(json.dumps(t36, separators=(",", ":")))
    for rid in ("jan07-plan", "jan07-after"):
        F = json.loads((PUB / rid / "face_v2.json").read_text())
        F["pts"], F["filled"] = fill(F["pts"])
        (PUB / rid / "face_v3.json").write_text(json.dumps(F, separators=(",", ":")))
        print(rid, "gap-filled frames", F["filled"])
    print("IMG_1736 found", t36["found"], "filled", t36["filled"])
    meas["J1A"] = j1_line(FL / "J1A.jpg", 300, 790)
    meas["J1B"] = j1_line(FL / "J1B.jpg", 300, 790)
    meas["J3A"] = j3_profile(FL / "J3A.jpg", 250, 900)
    meas["J3B"] = j3_profile(FL / "J3B.jpg", 250, 900)
    meas["V1"] = v1_points()
    (OUT / "measure.json").write_text(json.dumps(meas, indent=1))
    # overlay sheet for review
    tiles = []
    for nm, key in (("J1A", "J1A"), ("J1B", "J1B"), ("J3A", "J3A"), ("J3B", "J3B")):
        im = cv2.imread(str(FL / f"{nm}.jpg"))
        cv2.polylines(im, [np.array(meas[key], np.int32)], False, (40, 40, 220), 4)
        tiles.append(cv2.resize(im, (640, 478)))
    for nm in ("V1A", "V1B"):
        im = cv2.imread(str(FL / f"{nm}.jpg"))
        for q in meas["V1"].values():
            cv2.circle(im, (int(q[0]), int(q[1])), 14, (40, 40, 220), 4)
        tiles.append(cv2.resize(im, (640, 478)))
    sheet = np.vstack([np.hstack(tiles[:3]), np.hstack(tiles[3:])])
    cv2.imwrite(sys.argv[1] if len(sys.argv) > 1 else str(OUT / "_overlay.jpg"), sheet)
    print(json.dumps({k: (v if k == "V1" else len(v)) for k, v in meas.items() if k != "stills"}))


if __name__ == "__main__":
    main()
