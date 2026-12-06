"""Nia-C+ rosacea reel, round 2 (t2): the speech cut. Imported by build.py.

Naim on round 1: stutters, false starts and dead air; her name was left in. This cut:
  - drops "Okay." and the whole "Hi, my name is ..." phrase (U2). The reel opens on "I'm one of the nurses": there is no measured silence
    between the name and "I'm" (coarticulated), so the head cut sits at the whisper boundary 2.445 s, re-transcribed clean from there
    ("I'm one of the nurses here"; from 2.41 the name's tail is still audible). It is the reel's first frame, so it is not a join.
  - drops the stutter "a medical / med-" (9.155-10.11 s): "We have | medical grade niacinamide cream here". In point 10.11 is in a
    measured silence (10.02-10.19 under floor + 8 dB); out point 9.155 is the quietest 10 ms between "have" and "a" (floor + 9 dB, a
    30 ms dip; no longer silence exists there). The join re-transcribes as "we have medical grade niacinamide cream here".
  - pace (PLAYBOOK 2): every measured silence >= MIN_GAP (10 ms RMS under floor + 12 dB, as t7) inside a kept piece -> KEEP s, half
    each side; then RATE 1.12x (Remotion atempo keeps her pitch). Tail (end card) at 1.0x, muted.
"""
import json, wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[5]
T1 = ROOT / "brand/remotion/public/fast/nia-rosacea-t1"
WORDS = json.loads((T1 / "words.json").read_text(encoding="utf-8"))["words"]
FPS, RATE, MIN_GAP, KEEP = 24, 1.12, 0.28, 0.20
KEPT = [(2.445, 9.155), (10.11, 40.20)]   # source seconds of speech kept
TAIL_S = 2.6                              # end card over her silence after the last word (1.0x, muted)

with wave.open(str(T1 / "a16.wav")) as w:
    pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
HOP = 160
n = len(pcm) // HOP
db = 20 * np.log10(np.sqrt((pcm[: n * HOP].reshape(n, HOP) ** 2).mean(1) + 1e-12))
FLOOR = float(np.percentile(db, 10))
THR = FLOOR + 12

segs, cuts = [], []
for a0, b0 in KEPT:
    i0, i1 = int(round(a0 * 100)), int(round(b0 * 100))
    q = db[i0:i1] < THR
    runs, i = [], 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]:
                j += 1
            if (j - i) / 100 >= MIN_GAP:
                runs.append((a0 + i / 100, a0 + j / 100))
            i = j
        else:
            i += 1
    a, b = a0, b0
    for r0, r1 in runs:
        if r0 <= a0 + 0.02:
            a = max(a, r1 - KEEP / 2); continue
        if r1 >= b0 - 0.02:
            b = min(b, r0 + KEEP / 2); continue
        o, inn = r0 + KEEP / 2, r1 - KEEP / 2
        segs.append((round(a, 3), round(o, 3)))
        after = next((x["w"] for x in reversed(WORDS) if x["s"] <= r0 - 0.05), "")
        before = next((x["w"] for x in WORDS if x["s"] >= r1 - 0.25), "")
        cuts.append({"after": after, "before": before, "silence": round(r1 - r0, 2), "removed": round(inn - o, 3), "at_src": round(o, 3)})
        a = inn
    segs.append((round(a, 3), round(b, 3)))

pieces, at = [], 0
for k, (a, b) in enumerate(segs):
    nf = max(1, round((b - a) * FPS / RATE))
    pieces.append({"id": f"s{k}", "in": a, "out": b, "at": at, "rate": RATE})
    at += nf
SPEECH_END = at
last_out = segs[-1][1]
# the source ends 0.39 s after her last word, so the muted tail under the end card's frost is taken from the unused head of the take
# (0.34 s on: she stands, before the name phrase; muted, so nothing of it is heard). The frost is fully up before this cut (build.py).
TAIL_IN = 0.34
pieces.append({"id": "tail", "in": TAIL_IN, "out": round(TAIL_IN + TAIL_S, 3), "at": at, "muted": True, "rate": 1.0, "reason": "end card over muted unused footage (1.0x); the source ends 0.39 s after her last word"})
DUR = at + round(TAIL_S * FPS)


def src_to_out(t):
    """source second -> output frame (a time inside a removed span maps to the next kept frame)"""
    for p in pieces:
        r = p.get("rate", 1)
        nf = max(1, round((p["out"] - p["in"]) * FPS / r))
        if p["in"] - 1e-6 <= t < p["out"]:
            return min(p["at"] + nf - 1, round(p["at"] + (t - p["in"]) * FPS / r))
        if t < p["in"]:
            return p["at"]
    return DUR - 1


def out_to_src(F):
    for p in pieces:
        r = p.get("rate", 1)
        nf = max(1, round((p["out"] - p["in"]) * FPS / r))
        if p["at"] <= F < p["at"] + nf:
            return p["in"] + (F - p["at"]) * r / FPS
    return pieces[-1]["out"]


def kept_words():
    out = []
    for x in WORDS:
        mid = (x["s"] + x["e"]) / 2
        if any(a <= mid < b for a, b in KEPT):
            out.append({**x, "f": src_to_out(max(x["s"], next(a for a, b in KEPT if a <= mid < b)))})
    return out


if __name__ == "__main__":
    print(f"floor {FLOOR:.1f} dB; {len(cuts)} pause cuts, {sum(c['removed'] for c in cuts):.2f} s removed; {len(pieces)} pieces; {DUR} f = {DUR / FPS:.2f} s (speech ends f{SPEECH_END})")
    for c in cuts:
        print("  ", c)
    print(" ".join(f"{x['w']}@{x['f']}" for x in kept_words()).replace("Devin", "[NAME]"))
