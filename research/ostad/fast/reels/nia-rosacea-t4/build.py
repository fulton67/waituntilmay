"""Nia-C+ rosacea, round 4 (2026-12-08): round 3's timeline with Naim's round-4 notes.

  python -I research/ostad/fast/reels/nia-rosacea-t3/build.py   (round 3 stays the source)
  python -I research/ostad/fast/reels/nia-rosacea-t4/build.py
Notes -> changes:
  "i dont like the orange ... white black or something on brand"  -> "tech": 8 (nia4.tsx: ink / grey / white, no sand or umber)
  "i dont like the sound at the begining"                         -> the title's exo_chapter sfx is removed
  "the cream on skin making the rosacea go away doesnt actually make it go away"
      -> round 3 cut from the red face (R1) into A at its frame 60, where the cheeks were already pale and no cream showed, then
         played B only to its pink middle before the beat left. Now: A (no hands: the cream spreads over the red cheeks and nose on
         its own) holds its red first frame, plays whole, B plays through to its clear last frame and holds ~1 s. Meter = measured
         per shown frame. No A2: the two-finger rub is AI hands, which Naim rejected on 2026-12-06.
red_measured.json: per source frame, mean cheek (R-G) minus forehead (R-G), 100 = R1 frame 0 (rebased to A frame 0 here).
"""
import copy, json
from pathlib import Path

HERE = Path(__file__).parent
ROOT = Path(__file__).resolve().parents[5]
PUB = ROOT / "brand/remotion/public/fast"
D = "fast/nia-rosacea-t2/"
tl = copy.deepcopy(json.loads((PUB / "nia-rosacea-t3/timeline.json").read_text(encoding="utf-8")))
tl["reel"] = "nia-rosacea-t4"
tl["tech"] = 8
slots = {s["id"]: s for s in tl["slots"]}
slots["title"].pop("sfx", None)

red = json.loads((HERE / "red_measured.json").read_text())
base = red["a"][0]
a = [round(100 * v / base, 1) for v in red["a"]]
b = [round(100 * v / base, 1) for v in red["b"]]

S, RUB0, RUB1, CLR0, CLR1, OUT = 233, 268, 352, 352, 394, 420
def lin(f0, f1, c0, c1):
    return [[f, round(c0 + (c1 - c0) * (f - f0) / (f1 - f0), 2)] for f in range(f0, f1 + 1)]
face = slots["face"]
p = face["props"]
for k in ("r1", "a", "b"):
    p.pop(k, None)
p["rub"] = {"src": D + "A_cream_i.mp4", "n": 119, "map": [[S, 0]] + lin(RUB0, RUB1, 0, 118), "red": a}
p["clear"] = {"src": D + "B_clear_i.mp4", "n": 119, "at": CLR0, "map": [[S, 0]] + lin(CLR0, CLR1, 0, 118), "red": b}
p["stages"][2]["at"] = CLR0
p["stages"][2]["line"] = "Cream rubbed in, the redness settles."
drop = round(100 - b[-1])
p["meter"] = {"at": CLR0 + 4, "drop": drop, "countAt": CLR1}
face["end"] = OUT
slots["barrier"]["start"] = OUT
tl.setdefault("notes", []).append(f"round 4: no orange (tech 8), no opening sfx, example = A cream {RUB0}-{RUB1} then B {CLR0}-{CLR1}, clear held to {OUT}; measured drop {drop} % (A f0 -> B last)")
for d in (PUB / "nia-rosacea-t4", HERE):
    d.mkdir(parents=True, exist_ok=True)
    (d / "timeline.json").write_text(json.dumps(tl, indent=1, ensure_ascii=False), encoding="utf-8")
print("t4:", len(tl["slots"]), "slots; drop", drop, "%; face", S, "-", OUT, "; sfx", [s["id"] for s in tl["slots"] if s.get("sfx")])
