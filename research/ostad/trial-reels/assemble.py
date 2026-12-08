"""Trial reels v2: join the Flora hook (Remotion PNG sequence, HookV2) to the posted reel with ffmpeg only.
  python -I assemble.py <name> [--hook-only] [--no-hook-render] [--out DIR]

Why not Remotion for the reel (round 1, TrialHook): OffthreadVideo re-decoded the posted long-GOP H.264 at seek points, the hook's
tail froze (rosacea round 1: one source frame held 8 frames while the audio ran) and the cut landed mid-word with a click.
Here the reel is decoded once, start to end, and cut with trim=start_frame/end_frame (exact frames); every audio cut sits in the
quietest 10 ms of a measured pause between words (words JSON from words.py) with 8 ms fades, and the whole file is encoded once.

Timeline (trial2.json, per reel):
  hook   n frames of the HookV2 render; its audio is the source line hook.audio=[a, b] (cut in pauses), padded with silence
         to n - overlap frames, so the next piece's picture and sound start together at the start of the crossfade.
  pieces [[a, b], ...] source seconds (video + audio together), each boundary snapped to a pause and to a frame.
  overlap frames of the hook -> reel transition (fade through white: the pale plate brightens, then the reel; a plain
         dissolve ghosted the AI face over his, round-2 sheet), 0 = hard cut (used for the serum L-cut, where the
         hook's line continues unbroken into the first piece).
Delivery (research/ostad/style/gradients/MOVING.md): limited-range yuv420p, BT.601 matrix kept (the posted files are bt470bg),
libx264 crf 14 high, +faststart, AAC 320k 48 kHz. hdr: true -> the HLG master path (10-bit HEVC, bt2020/HLG tags, hook graphics
through brand/scripts/reel_hdr.py's sRGB -> HLG LUT at 75 % reference white; footage pixels untouched)."""
import json, subprocess, sys
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
REM = ROOT / "brand/remotion"
SR = 48000
CFG = json.loads((HERE / "trial2.json").read_text(encoding="utf-8"))
WORDS = HERE / "words"  # words.py output (local faster-whisper on the posted files)


def pcm(path, speech=True):
    """mono PCM for MEASURING cuts; speech=True band-limits to 300-3400 Hz so room/fan rumble and low music do not hide the pauses
    (the cut itself always takes the untouched source audio)"""
    af = ["-af", "highpass=f=300,lowpass=f=3400"] if speech else []
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), *af, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)


HOP = 480  # 10 ms


def rms_track(x, t0, t1):
    i0 = max(0, int(t0 * SR))
    n = max(1, int((t1 - t0) * SR) // HOP)
    seg = x[i0:i0 + n * HOP]
    n = len(seg) // HOP
    return np.sqrt((seg[:n * HOP].reshape(n, HOP) ** 2).mean(axis=1)), i0 / SR


def snap(x, t, fps, words=None, search=0.45):
    """cut time near t: the middle of the measured silence (10 ms RMS under 2.5x the local noise floor, >= 40 ms) whose
    is the longest within +-search of t, then the nearest frame still inside that silence. Whisper word times only give t: on these files they
    run 0.1-0.4 s early, so a cut placed from them alone lands inside a word (round-2 finding, serum 'dry' / 'treatments')."""
    r, base = rms_track(x, t - 2.0, t + 2.0)
    floor = float(np.quantile(r, 0.05))
    thr = max(2.5 * floor, 0.006)
    lo, hi = int((t - search - base) * 100), int((t + search - base) * 100)
    runs, k = [], lo
    while k < hi:
        if r[k] < thr:
            j = k
            while j < len(r) and r[j] < thr: j += 1
            if j - k >= 4: runs.append((k, j))
            k = j
        else:
            k += 1
    if runs:
        k, j = max(runs, key=lambda q: q[1] - q[0])  # the longest pause in the window (a sentence break beats a breath inside a phrase)
        p0, p1 = base + k / 100, base + j / 100
    else:  # no silence: the quietest 10 ms
        m = lo + int(np.argmin(r[lo:hi]))
        p0, p1 = base + m / 100, base + (m + 1) / 100
    q = (p0 + p1) / 2
    f = round(q * fps)
    if not (p0 <= f / fps <= p1):
        inside = [k for k in (int(np.floor(q * fps)), int(np.ceil(q * fps))) if p0 <= k / fps <= p1]
        f = inside[0] if inside else f
    return f, (round(p0, 3), round(p1, 3), round(q, 3), "silence" if runs else "quietest")


def speech_onset(x, t):
    """first 10 ms after t whose RMS rises above 4x the local floor (the measured start of the next word)"""
    r, base = rms_track(x, t - 2.0, t + 2.0)
    thr = max(4 * float(np.quantile(r, 0.05)), 0.02)
    k = int((t - base) * 100)
    while k < len(r) and r[k] < thr: k += 1
    return base + k / 100


def run(cmd, **kw):
    print("  $", " ".join(str(c) for c in cmd)[:400], flush=True)
    subprocess.run([str(c) for c in cmd], check=True, **kw)


def main():
    name = sys.argv[1]
    c = CFG[name]
    out_dir = Path(sys.argv[sys.argv.index("--out") + 1]) if "--out" in sys.argv else Path(CFG["_out_dir"])
    out_dir.mkdir(parents=True, exist_ok=True)
    work = Path(CFG["_work_dir"]) / name
    work.mkdir(parents=True, exist_ok=True)
    src, fps, ov = c["src"], c["fps"], c.get("overlap", 8)
    words = json.loads((WORDS / f"{c.get('words', name)}.json").read_text(encoding="utf-8")) if c.get("audio", True) else []
    x = pcm(src) if c.get("audio", True) else None
    nsrc = int(subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", src], capture_output=True, text=True).stdout.strip().strip(",").split(",")[0])

    # ---- cut points
    plan = {"name": name, "src": src, "fps": fps, "src_frames": nsrc, "cuts": []}
    h = c["hook"]
    if x is not None and h.get("audio"):
        sw = h.get("search", 0.45)
        sw = sw if isinstance(sw, list) else [sw, sw]  # per end: [in, out]
        ha0, i0 = snap(x, h["audio"][0], fps, words, sw[0])
        ha1, i1 = snap(x, h["audio"][1], fps, words, sw[1])
        plan["cuts"] += [{"at": "hook audio in", "frame": ha0, "pause": i0}, {"at": "hook audio out", "frame": ha1, "pause": i1}]
        if h.get("audio_exact"):  # the hook's sound is not tied to any source picture: exact sample times (rosacea 'so|it's' has no pause)
            ta0, ta1 = h["audio_exact"]
            ha0, ha1 = ta0 * fps, ta1 * fps
            plan["cuts"] += [{"at": "hook audio exact (s)", "in": ta0, "out": ta1}]
    else:
        ha0 = ha1 = None
    pieces = []
    for pc in c["pieces"]:
        if isinstance(pc, dict):  # exact frames, measured by hand (serum: caption-aware split edits)
            fa, fb = pc["f"][0], (nsrc if pc["f"][1] is None else pc["f"][1])
            if c.get("lcut") and not pieces and ha1 is not None: fa = ha1
            pieces.append((fa, fb))
            plan["cuts"].append({"piece": [fa, fb], "sec": [round(fa / fps, 3), round(fb / fps, 3)], "why": pc.get("why", "")})
            continue
        a, b = pc
        fa = 0 if a <= 0 else (snap(x, a, fps, words)[0] if x is not None else round(a * fps))
        fb = nsrc if b is None or b >= nsrc / fps else (snap(x, b, fps, words)[0] if x is not None else round(b * fps))
        if c.get("lcut") and not pieces and ha1 is not None: fa = ha1  # serum: the first piece continues the hook's line unbroken
        pieces.append((fa, fb))
        plan["cuts"].append({"piece": [fa, fb], "sec": [round(fa / fps, 3), round(fb / fps, 3)]})

    # ---- hook frames: n = audio length + overlap (+ tail)
    n = h.get("n") or (int(round(ha1 - ha0)) + ov + h.get("tail", 0))
    plan["hook_frames"] = n
    hook_dir = work / "hook"
    if "--no-hook-render" not in sys.argv:
        # the render's change ends on the key word's onset (cephra: the reveal lands on its word), starting `hold` frames in
        cl = h["clip"]
        sh = (speech_onset(x, ha0 / fps) - h["props"]["words"][0]["t"]) if ha0 is not None else 0.0  # whisper runs early on these files
        plan["caption_shift_s"] = round(sh, 3)
        key_f = round((cl["key_t"] + sh) * fps - (ha0 or 0)) if "key_t" in cl else cl["end_f"]
        run([sys.executable, "-I", HERE / "prep_clip.py", ROOT / cl["path"], REM / "public" / h["props"]["dir"], n, cl["hold"], max(8, key_f - cl["hold"]),
             *([cl["src"][0], cl["src"][1]] if cl.get("src") else [])])
        props = dict(h["props"], n=n, fps=fps)
        if ha0 is not None:
            props["words"] = [dict(w, f=round((w["t"] + sh) * fps - ha0)) for w in h["props"]["words"]]
        else:
            props["words"] = [dict(w, f=round(w["t"] * fps)) for w in h["props"]["words"]]
        props["words"][0]["f"] = -5  # frame 0 already shows the first word (cephra: the question is on at frame 0)
        pj = work / "props.json"
        pj.write_text(json.dumps(props), encoding="utf-8")
        for p in hook_dir.glob("*.png"): p.unlink()
        run(["npx", "remotion", "render", "src/trial/index.ts", "HookV2", str(hook_dir), "--sequence", "--image-format=png", f"--props={pj}",
             "--concurrency=6", "--log=error"], cwd=REM, shell=True)
    frames = sorted(hook_dir.glob("*.png"))
    assert len(frames) == n, f"hook has {len(frames)} frames, expected {n}"
    if "--hook-only" in sys.argv:
        (work / "plan.json").write_text(json.dumps(plan, indent=1)); return

    # ---- filter graph
    hdr = c.get("hdr", False)
    pat = frames[0].name
    import re
    m = re.match(r"(.*?)(\d+)\.png$", pat)
    seq = f"{m.group(1)}%0{len(m.group(2))}d.png"
    fx = []
    if hdr:
        sys.path.insert(0, str(ROOT / "brand/scripts"))
        import reel_hdr
        lut = work / "srgb_to_hlg.cube"
        if not lut.exists(): reel_hdr.write_lut(lut)
        fx.append(f"[0:v]format=gbrpf32le,lut3d=file='{lut.name}':interp=tetrahedral,scale=out_color_matrix=bt2020nc:out_range=tv,format=yuv420p10le,setpts=PTS-STARTPTS[hk]")
        conv = "format=yuv420p10le"
    else:
        fx.append("[0:v]scale=out_color_matrix=bt601:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p,setpts=PTS-STARTPTS[hk]")
        rng = c.get("src_range", "full")
        conv = f"scale=in_range={rng}:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt601:flags=accurate_rnd+full_chroma_int,format=yuv420p"
    leads = [0] + list(c.get("leads", [0] * (len(pieces) - 1))) + [0]  # leads[i] = picture lead at the start of piece i
    vpieces = [(fa - leads[i], fb - leads[i + 1]) for i, (fa, fb) in enumerate(pieces)]
    plan["vpieces"] = vpieces
    vs = []
    for i, (fa, fb) in enumerate(vpieces):
        fx.append(f"[1:v]trim=start_frame={fa}:end_frame={fb},setpts=PTS-STARTPTS,{conv}[v{i}]")
        vs.append(f"[v{i}]")
    fx.append(f"{''.join(vs)}concat=n={len(vs)}:v=1:a=0,settb=1/{fps * 1000},setpts=PTS-STARTPTS[main]")
    fx.append(f"[hk]fps={fps},settb=1/{fps * 1000}[hk2]")
    if ov:
        fx.append(f"[hk2][main]xfade=transition={c.get('transition', 'fadewhite')}:duration={ov / fps:.6f}:offset={(n - ov) / fps:.6f}[vout]")
    else:
        fx.append("[hk2][main]concat=n=2:v=1:a=0[vout]")
    fade = 0.008
    total = n - ov + sum(fb - fa for fa, fb in pieces)
    if x is not None:
        hl = (n - ov) / fps
        if ha0 is not None:
            d = (ha1 - ha0) / fps
            fin = "" if c.get("lcut") else f",afade=t=out:st={d - fade:.4f}:d={fade}"
            fx.append(f"[1:a]atrim=start={ha0 / fps:.6f}:end={ha1 / fps:.6f},asetpts=PTS-STARTPTS,afade=t=in:d=0.005{fin},apad=whole_dur={hl:.6f}[ah]")
        else:
            fx.append(f"anullsrc=r={SR}:cl=stereo,atrim=end={hl:.6f}[ah]")
        As = ["[ah]"]
        for i, (fa, fb) in enumerate(pieces):
            d = (fb - fa) / fps
            fi = "" if (c.get("lcut") and i == 0) else f",afade=t=in:d={0.004 if fa == 0 else fade}"  # 4 ms at the reel start: the posted Exomind opens at full level
            fo = "" if fb >= nsrc else f",afade=t=out:st={d - fade:.4f}:d={fade}"
            fx.append(f"[1:a]atrim=start={fa / fps:.6f}:end={fb / fps:.6f},asetpts=PTS-STARTPTS{fi}{fo},apad=whole_dur={d:.6f},atrim=end={d:.6f}[a{i}]")
            As.append(f"[a{i}]")
        fx.append(f"{''.join(As)}concat=n={len(As)}:v=0:a=1,aresample={SR}[aout]")
    else:
        fx.append(f"anullsrc=r={SR}:cl=stereo,atrim=end={total / fps:.6f}[aout]")  # the posted story had no audio track
    (work / "graph.txt").write_text(";\n".join(fx), encoding="utf-8")
    out = out_dir / c["out"]
    if hdr:
        venc = ["-c:v", "libx265", "-profile:v", "main10", "-preset", "slow", "-crf", "14", "-pix_fmt", "yuv420p10le",
                "-x265-params", "colorprim=bt2020:transfer=arib-std-b67:colormatrix=bt2020nc:range=limited:log-level=error",
                "-color_primaries", "bt2020", "-color_trc", "arib-std-b67", "-colorspace", "bt2020nc", "-color_range", "tv", "-tag:v", "hvc1"]
    else:
        venc = ["-c:v", "libx264", "-preset", "slow", "-crf", "14", "-profile:v", "high", "-pix_fmt", "yuv420p", "-g", str(fps * 2),
                "-color_range", "tv", "-colorspace", "bt470bg", "-color_primaries", "bt709", "-color_trc", "bt709"]
    # ffmpeg resolves the image pattern and the LUT relative to cwd: run inside the work folder
    run(["ffmpeg", "-y", "-v", "error", "-framerate", fps, "-i", f"hook/{seq}", "-i", src, "-filter_complex_script", "graph.txt",
         "-map", "[vout]", "-map", "[aout]", *venc, "-r", fps, "-c:a", "aac", "-b:a", "320k", "-ar", SR, "-movflags", "+faststart", str(out)], cwd=work)
    plan.update(out=str(out), total_frames=total, hook_end_s=round((n - ov) / fps, 3), joins_s=[round((n - ov) / fps, 3)] +
                [round((n - ov + sum(fb - fa for fa, fb in pieces[:i + 1])) / fps, 3) for i in range(len(pieces) - 1)])
    (work / "plan.json").write_text(json.dumps(plan, indent=1))
    print(json.dumps({k: plan[k] for k in ("out", "total_frames", "hook_frames", "joins_s", "cuts")}, indent=1))


if __name__ == "__main__":
    main()
