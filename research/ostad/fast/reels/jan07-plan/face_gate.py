"""face.json v2 for the Jan 07 reels: the identity gate track_face.py lacked.

  python -I research/ostad/fast/reels/jan07-plan/face_gate.py <reel id>   -> public/fast/<id>/face_v2.json

track_face.py picks her as the face with the rightmost nose. On a few frames of IMG_1731 (source 687-693, 939-940, 1200, 1232) his
glove covers her face, MediaPipe misses her and returns HIS face twice, so "rightmost" was him: the Gaussian then dragged the marks
across the air onto his face (probe render, comp f457-461: 41 px). Gate: a raw frame whose nose tip (lm 4) sits > 90 px from the
median nose of the raw frames within +-12 f is null (the mark hides, never held), then the same zero-phase Gaussian (sigma 1) per run.
Boxes are copied unchanged (faces_clear uses every face).
"""
import json, sys, statistics
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[5]
sys.path.insert(0, str(Path(__file__).parent))
from track_face import smooth  # noqa: E402


def main():
    rid = sys.argv[1]
    d = ROOT / "brand/remotion/public/fast" / rid
    raw = json.loads((d / "face_raw.json").read_text())
    base = json.loads((d / "face.json").read_text())
    k = raw["idx"].index(4)
    P = raw["pts"]
    xs = [None if p is None else p[k][0] for p in P]
    gated, dropped = [], []
    for i, p in enumerate(P):
        if p is None:
            gated.append(None); continue
        near = [x for x in xs[max(0, i - 12): i + 13] if x is not None]
        if abs(xs[i] - statistics.median(near)) > 90:
            gated.append(None); dropped.append(i)
        else:
            gated.append(np.array(p, float))
    sm = smooth(gated)
    pts = [None if p is None else [[round(float(x), 1), round(float(y), 1)] for x, y in p] for p in sm]
    out = {**base, "pts": pts, "found": sum(p is not None for p in gated), "gate": {"rule": "nose > 90 px from +-12 f median -> null", "dropped": dropped}}
    (d / "face_v2.json").write_text(json.dumps(out, separators=(",", ":")))
    print(rid, "dropped", dropped, f"found {out['found']}/{base['n']}")


if __name__ == "__main__":
    main()
