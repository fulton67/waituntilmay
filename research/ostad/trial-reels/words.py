"""Word timestamps of a posted reel's own audio (local faster-whisper large-v3; nothing leaves this PC).
  python -I words.py <out_dir> <name>=<file.mp4> ...   -> <out_dir>/<name>.json  [{w, s, e}]"""
import json, sys
from pathlib import Path
from faster_whisper import WhisperModel
out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
m = WhisperModel("large-v3", device="cpu", compute_type="int8")  # this PC's CUDA lacks cublas64_12
for arg in sys.argv[2:]:
    name, f = arg.split("=", 1)
    segs, _ = m.transcribe(f, language="en", word_timestamps=True, vad_filter=False, beam_size=5)
    W = [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)} for s in segs for w in s.words]
    (out / f"{name}.json").write_text(json.dumps(W, indent=0), encoding="utf-8")
    print(name, len(W), "words", flush=True)
