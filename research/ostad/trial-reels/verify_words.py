"""Clipped-word check (Naim, round 1: "'repeated' is cut off ... cut off mid word"): re-transcribe each finished trial reel around
every join with local faster-whisper and print the words that straddle it, plus the RMS of the 30 ms on each side of the audio cut.
  python -I verify_words.py <name> ...   -> build/<name>/words_check.json"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from faster_whisper import WhisperModel

HERE = Path(__file__).resolve().parent
CFG = json.loads((HERE / "trial2.json").read_text(encoding="utf-8"))
SR = 16000
m = WhisperModel("large-v3", device="cpu", compute_type="int8")
for name in sys.argv[1:]:
    work = Path(CFG["_work_dir"]) / name
    plan = json.loads((work / "plan.json").read_text())
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", plan["out"], "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32)
    res = []
    for j in plan.get("joins_s", []):
        a, b = max(0.0, j - 4.0), j + 4.0
        seg = x[int(a * SR):int(b * SR)]
        segs, _ = m.transcribe(seg, language="en", word_timestamps=True, beam_size=5, vad_filter=False)
        ws = [(w.word.strip(), round(a + w.start, 2), round(a + w.end, 2)) for s in segs for w in s.words]
        i = int(j * SR)
        rms = lambda s: float(np.sqrt((s ** 2).mean())) if len(s) else 0.0
        res.append({"join_s": j, "text": " ".join(w for w, *_ in ws),
                    "around": [w for w in ws if j - 1.2 <= w[1] <= j + 1.2],
                    "rms_30ms_before": round(rms(x[i - 480:i]), 4), "rms_30ms_after": round(rms(x[i:i + 480]), 4)})
    (work / "words_check.json").write_text(json.dumps(res, indent=1))
    print(name)
    for r in res:
        print(f"  join {r['join_s']:.2f}s  rms before/after {r['rms_30ms_before']}/{r['rms_30ms_after']}\n    {r['text']}")
