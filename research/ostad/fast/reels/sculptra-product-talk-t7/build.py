"""Sculptra product-talk, round 3 (t7): the t4 cut, tighter and faster, with the round-3 technical visuals (tech3.tsx).

  python -I research/ostad/fast/reels/sculptra-product-talk-t7/build.py

(t5 / t6 are make-reel test runs, so round 3 takes the next free id.)
Naim on round 2 (2026-12-04): "the pace ... could be a bit faster ... so people can understand it and watch it at a more digestible
rate"; "far from the brand identity colour-wise"; circles "inside the glass structure ... using the blues"; use the HA he actually uses.
  1. pace: every measured silence >= MIN_GAP inside a kept piece (a16.wav, 10 ms RMS under noise floor + 12 dB; whisper's word ends
     run into the pauses, so the audio decides) is cut down to KEEP s, half left on each side; then the footage plays at
     RATE (Remotion renders the audio with ffmpeg atempo, so his pitch is kept). The muted end-card tail stays at 1.0 (60 f card).
  2. every t4 slot / caption / word anchor is mapped t4 frame -> source second -> t7 frame (a time inside a removed pause maps to the
     next kept frame).
  3. "tech": 3 = tech3.tsx (brand blues, loupes inside glass, readable sessions / fibres / contour).
  4. HA = Juvederm Voluma, his stated favourite (clinic-library catalog: "My favorite filler is Juvederm Voluma"; Volux for the
     jawline). compare2 shows the clinic's own photo of the Voluma XC boxes (brand/intake/product/06286, IMG_4320 frame) - real, not AI.
"""
import json, wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[5]
PUB = ROOT / "brand/remotion/public/fast"
T4 = json.loads((PUB / "sculptra-product-talk-t4/timeline.json").read_text(encoding="utf-8"))
WORDS = json.loads((PUB / "sculptra-product-talk-t3/words.json").read_text(encoding="utf-8"))["words"]
REEL = "sculptra-product-talk-t7"
FPS = 24
RATE = 1.12
MIN_GAP = 0.28   # s of measured silence (level < floor + THR_DB) inside a kept piece before we cut
KEEP = 0.20      # s of that silence left in, half each side (source time; ~4 f on screen at RATE)
FIRST_REACH = {"settle": 14, "snap": 7, "float": 48, "heavy": 23}
S = "fast/assets/sculptra/"

# ---------------------------------------------------------------- audio level (16 kHz mono work copy)
with wave.open(str(PUB / "sculptra-product-talk-t3/a16.wav")) as w:
    sr = w.getframerate()
    pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
HOP = int(sr * 0.01)
rms = np.sqrt(np.convolve(pcm ** 2, np.ones(HOP) / HOP, mode="same")[::HOP] + 1e-12)
db = 20 * np.log10(rms + 1e-9)
FLOOR = float(np.percentile(db, 10))
THR = FLOOR + 12  # quiet = under noise floor + 12 dB


# ---------------------------------------------------------------- tighten each t4 piece
t4_pieces = T4["pieces"]
speech = [p for p in t4_pieces if not p.get("muted")]
tail = next(p for p in t4_pieces if p.get("muted"))
segs, cuts = [], []
for p in speech:
    i0, i1 = int(p["in"] * 100), int(p["out"] * 100)
    q = db[i0:i1] < THR
    runs, i = [], 0
    while i < len(q):  # silence runs (10 ms hops) inside the piece
        if q[i]:
            j = i
            while j < len(q) and q[j]:
                j += 1
            if (j - i) / 100 >= MIN_GAP:
                runs.append((p["in"] + i / 100, p["in"] + j / 100))
            i = j
        else:
            i += 1
    a, b = p["in"], p["out"]
    for r0, r1 in runs:
        if r0 <= p["in"] + 0.02:            # leading silence: start later
            a = max(a, r1 - KEEP / 2)
            continue
        if r1 >= p["out"] - 0.02:           # trailing silence: end sooner
            b = min(b, r0 + KEEP / 2)
            continue
        out_t, in_t = r0 + KEEP / 2, r1 - KEEP / 2
        segs.append({"in": round(a, 3), "out": round(out_t, 3)})
        before = next((w["w"] for w in WORDS if w["s"] >= r1 - 0.25), "")  # labels only (whisper word edges drift into pauses)
        after = next((w["w"] for w in reversed(WORDS) if w["s"] <= r0 - 0.05), "")
        cuts.append({"after": after, "before": before, "silence": round(r1 - r0, 2), "removed": round(in_t - out_t, 3), "at_src": round(out_t, 3)})
        a = in_t
    segs.append({"in": round(a, 3), "out": round(b, 3)})

pieces, at = [], 0
for k, sg in enumerate(segs):
    n = max(1, round((sg["out"] - sg["in"]) * FPS / RATE))
    pieces.append({"id": f"s{k}", "in": sg["in"], "out": sg["out"], "at": at, "rate": RATE})
    at += n
at_tail = at
tail_n = round((tail["out"] - tail["in"]) * FPS)
pieces.append({**tail, "at": at_tail, "rate": 1.0, "reason": "end card over his silence (1.0x)"})
DUR = at_tail + tail_n


def t4_to_src(F):
    for p in t4_pieces:
        n = round((p["out"] - p["in"]) * FPS)
        if p["at"] <= F < p["at"] + n:
            return p["in"] + (F - p["at"]) / FPS
    last = t4_pieces[-1]
    return last["out"] if F >= last["at"] else t4_pieces[0]["in"]


def src_to_t7(t):
    for p in pieces:
        r = p.get("rate", 1)
        n = max(1, round((p["out"] - p["in"]) * FPS / r))
        if p["in"] - 1e-6 <= t < p["out"]:
            return min(p["at"] + n - 1, round(p["at"] + (t - p["in"]) * FPS / r))
        if t < p["in"]:
            return p["at"]  # inside a removed pause (or a cut between pieces): the next kept frame
    return DUR - 1


def m(F):
    return src_to_t7(t4_to_src(F))


TIME_KEYS = {"at", "nodule", "scar", "halo", "later", "points", "from"}


def remap(o):
    if isinstance(o, dict):
        r = {}
        for k, v in o.items():
            if k in TIME_KEYS and isinstance(v, (int, float)):
                r[k] = m(v)
            elif k == "sessions":
                r[k] = [m(x) for x in v]
            elif k == "months":
                r[k] = [[0, 0]] + [[m(a), b] for a, b in v[1:]]
            else:
                r[k] = remap(v)
        return r
    if isinstance(o, list):
        return [remap(x) for x in o]
    return o


caps = []
for c in T4["captions"]:
    a, b = m(c["from"]), m(c["to"])
    if b > a:
        caps.append({**c, "from": a, "to": b})


def hero(name, start, spring, gain):
    return {"name": name, "frame": start + FIRST_REACH[spring], "gain": gain}


slots = []
for s in T4["slots"]:
    if s["kind"] == "end":
        slots.append({**s, "start": at_tail, "end": DUR, "sfx": hero("card", at_tail, "settle", 0.16)})
        continue
    n = {**s, "start": m(s["start"]), "end": m(s["end"])}
    if "props" in s:
        n["props"] = remap(s["props"])
    if s.get("sfx"):
        n["sfx"] = hero(s["sfx"]["name"], n["start"], s["spring"], s["sfx"]["gain"])
    slots.append(n)

by = {s["id"]: s for s in slots}
# HA = his Juvederm Voluma; the second comparison shows the clinic's own product photo
by["compare1"]["props"]["b"]["label"] = "Juvéderm Voluma (HA)"
by["compare2"]["props"]["b"] = {"src": S + "voluma_clinic.jpg", "photo": True, "label": "Juvéderm Voluma: no such issue", "at": by["compare2"]["props"]["b"]["at"]}
by["contour"]["props"]["right"]["caps"] = "Juvéderm Voluma, placed"
# the collagen clip must finish growing before the cutaway closes: play it faster if the faster cut shortened the window
mech = by["mechanism"]["props"]
room = by["mechanism"]["end"] - 14 - mech["clip"]["from"]
mech["clip"]["rate"] = round(max(1.0, mech["clip"]["len"] / max(1, room)), 3)

tl = {**{k: v for k, v in T4.items() if k not in ("pieces", "captions", "slots", "notes")},
      "reel": REEL, "durationInFrames": DUR, "pieces": pieces, "captions": caps, "slots": slots, "tech": 3,
      "notes": [f"round 3: pauses > {MIN_GAP} s cut to {KEEP} s, footage at {RATE}x (pitch kept), tech3 visuals, Juvederm Voluma",
                f"{len(cuts)} pause cuts, {sum(c['removed'] for c in cuts):.2f} s removed; floor {FLOOR:.1f} dB"]}
d = PUB / REEL
d.mkdir(parents=True, exist_ok=True)
(d / "timeline.json").write_text(json.dumps(tl, indent=1, ensure_ascii=False), encoding="utf-8")
(PUB / "current.json").write_text(json.dumps({"reel": REEL}), encoding="utf-8")
rec = ROOT / "research/ostad/fast/reels" / REEL
(rec / "timeline.json").write_text(json.dumps(tl, indent=1, ensure_ascii=False), encoding="utf-8")
(rec / "cuts.json").write_text(json.dumps(cuts, indent=1), encoding="utf-8")
print(f"{REEL}: {DUR} f ({DUR / FPS:.1f} s) vs t4 {T4['durationInFrames']} f ({T4['durationInFrames'] / FPS:.1f} s); {len(pieces)} pieces, "
      f"{len(cuts)} pause cuts ({sum(c['removed'] for c in cuts):.2f} s), {len(caps)} captions; mechanism clip rate {mech['clip']['rate']}")
for s in slots:
    print(f"  {s['id']:10s} {s['start']:5d}-{s['end']:5d} ({s['end'] - s['start']} f)" + (f" sfx {s['sfx']['frame']}" if s.get("sfx") else ""))
