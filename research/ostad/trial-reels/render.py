"""Render the trial-reel re-cuts (reels.json) one at a time: brand/remotion TrialHook -> out_dir/Day N - <name> (trial).mp4
  python -I research/ostad/trial-reels/render.py <out_dir> [name ...]"""
import json, subprocess, sys, tempfile
from pathlib import Path
ROOT = Path(__file__).resolve().parents[3]
R = json.loads((Path(__file__).parent / "reels.json").read_text(encoding="utf-8"))
out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
names = sys.argv[2:] or list(R)
NICE = {"aging": "Filler fatigue", "exomind": "Exomind", "serum": "Hyaluronic Peptide Serum", "aviclear": "AviClear", "rosacea": "Rosacea", "frown": "Treat the source"}
for k in names:
    c = R[k]
    props = {x: c[x] for x in ("src", "fps", "srcDur", "hook", "main")}
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf-8") as t:
        json.dump(props, t, ensure_ascii=False)
    dst = out / f"Day {c['day']} - {NICE[k]} (trial reel).mp4"
    r = subprocess.run(f'npx remotion render src/trial/index.ts TrialHook "{dst}" --props="{t.name}" --gl=angle --concurrency=4 --log=error',
                       shell=True, cwd=ROOT / "brand/remotion")
    print(k, "OK" if r.returncode == 0 else f"FAILED {r.returncode}", dst, flush=True)
