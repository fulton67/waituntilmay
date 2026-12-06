"""Nia-C+ rosacea t2: master the render's audio to -14 LUFS / <= -1 dBTP (two-pass loudnorm), video stream copied untouched.

  python -I research/ostad/fast/reels/nia-rosacea-t2/master.py <render.mp4> <out.mp4>
Refuses to overwrite an existing file (never overwrite a render).
"""
import json, re, subprocess, sys
from pathlib import Path

src, out = sys.argv[1], Path(sys.argv[2])
if out.exists():
    sys.exit(f"{out} exists: pick a new name")
r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", src, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True)
m = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr, re.S).group(0))
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
      f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000")
subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-map", "0:v", "-map", "0:a", "-c:v", "copy", "-af", af, "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", str(out)], check=True)
print("mastered", out, "from input", m["input_i"], "LUFS", m["input_tp"], "dBTP")
