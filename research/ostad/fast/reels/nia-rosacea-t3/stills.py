"""Nia-C+ rosacea t2: stills sheet, one frame per beat at its hold midpoint (start + first reach .. end), from the render.

  python -I research/ostad/fast/reels/nia-rosacea-t3/stills.py <render.mp4> <out.jpg>
"""
import json, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[5]
TL = json.loads((ROOT / "brand/remotion/public/fast/nia-rosacea-t3/timeline.json").read_text(encoding="utf-8"))
FIRST = {"settle": 14, "snap": 7, "float": 48, "heavy": 23}
src, out = sys.argv[1], sys.argv[2]
picks = []
for s in TL["slots"]:
    if s["id"].endswith("_plate"):
        continue
    a = s["start"] + FIRST[s["spring"]]
    picks.append((s["id"], (a + s["end"]) // 2))
    if s["view"] == "nface":  # the three stages of the example window
        st = s["props"]["stages"]
        picks[-1] = (s["id"] + " 1", (st[0]["at"] + st[1]["at"]) // 2 + 6)
        picks.append((s["id"] + " 2", (st[1]["at"] + st[2]["at"]) // 2 + 6))
        picks.append((s["id"] + " 3", s["end"] - 8))
    if s["view"] == "nbarrier":
        picks[-1] = (s["id"] + " before", s["props"]["f0"] + 26)
        picks.append((s["id"] + " sealed", s["end"] - 10))
tw, th = 360, 640
cols = 6
rows = (len(picks) + cols - 1) // cols
sheet = Image.new("RGB", (cols * tw, rows * (th + 34)), "white")
d = ImageDraw.Draw(sheet)
try:
    font = ImageFont.truetype("arial.ttf", 22)
except OSError:
    font = ImageFont.load_default()
with tempfile.TemporaryDirectory() as tmp:
    for i, (name, f) in enumerate(picks):
        p = Path(tmp) / f"{i}.png"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-vf", f"select=eq(n\\,{f}),scale={tw}:{th}", "-frames:v", "1", str(p)], check=True)
        im = Image.open(p)
        x, y = (i % cols) * tw, (i // cols) * (th + 34)
        sheet.paste(im, (x, y + 34))
        d.text((x + 8, y + 6), f"{name}  f{f}", fill="black", font=font)
sheet.save(out, quality=90)
print(out, [p for p in picks])
