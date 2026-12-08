// Trial reels v2 (2026-12-08): the hook only. Round 1 (TrialHook) re-played the posted MP4 through OffthreadVideo with a big white
// title on a dark band; Naim: overbearing, low quality, glitchy, "didn't refer to the reference". v2 follows the @_cephra hook format
// (research/ostad/style/cephra/CONTEXT.md section 1, MOTION.md M1/M2): frame 0 = the subject framed on the pale-sky plate with the
// question already on as a word-by-word serif caption; the structure changes by ~1 s; slow push-in; nothing else.
// The picture is a Flora/Krea render retimed to PNG frames by research/ostad/trial-reels/prep_clip.py and shown one <Img> per frame
// (no video decoding in Remotion at all). The reel itself is never rendered here: assemble.py joins this hook to the untouched posted
// reel with ffmpeg (frame-accurate cuts, one encode).
import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { useElza } from "../Fonts";

export type Word = { w: string; f: number; key?: "good" | "bad" };
export type Plate = { w: number; h: number; x: number; y: number; dw: number; mask?: "circle" | "soft" | "none"; fadeTop?: number; fadeBottom?: number; blend?: "multiply"; card?: { h: number; offsetY: number } };
export type HookV2Props = { dir: string; n: number; plate: Plate; words: Word[]; capY: number; capSize?: number; label?: string; push?: number; bg?: string };

const SERIF = '"cormorant-garamond", "Cormorant Garamond", Georgia, serif';
const SANS = '"neue-haas-grotesk-text", Arial, sans-serif';
const INK = "#14191D", BLUE = "#41647A", ROSE = "#A5465A"; // cephra caption colours (CONTEXT.md section 1.6)

const Caption: React.FC<{ words: Word[]; y: number; size: number }> = ({ words, y, size }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: y, textAlign: "center", fontFamily: SERIF, fontWeight: 500, fontSize: size, lineHeight: 1.08, letterSpacing: "-0.01em", color: INK }}>
      {words.map((w, i) => {
        // 5 f in on the spoken onset (MOTION.md timing: caption words 4-6 f), a 10 px settle, no overshoot
        const t = interpolate(f, [w.f, w.f + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
        return (
          <span key={i} style={{ display: "inline-block", marginRight: "0.24em", opacity: t, transform: `translateY(${(1 - t) * 10}px)`,
            fontStyle: w.key ? "italic" : "normal", color: w.key === "bad" ? ROSE : w.key === "good" ? BLUE : INK }}>{w.w}</span>
        );
      })}
    </div>
  );
};

export const HookV2: React.FC<HookV2Props> = ({ dir, n, plate, words, capY, capSize = 66, label = "Illustration", push = 0.025, bg }) => {
  useElza(["500 40px cormorant-garamond", "italic 500 40px cormorant-garamond"]);
  const f = useCurrentFrame();
  const k = Math.min(n - 1, f);
  const s = 1 + push * (f / 24); // slow push-in, 2-4 %/s (CONTEXT.md section 1.1)
  const dh = (plate.dw * plate.h) / plate.w;
  const mask =
    plate.mask === "circle" ? "radial-gradient(circle closest-side at 50% 50%, #000 0 85%, transparent 89%)" // the loupe renders: circle radius ~0.44 of the plate
    : plate.mask === "soft" ? "radial-gradient(ellipse 50% 50% at 50% 50%, #000 0 62%, transparent 100%)"
    : `linear-gradient(180deg, transparent 0, #000 ${plate.fadeTop ?? 0}px, #000 calc(100% - ${plate.fadeBottom ?? 0}px), transparent 100%)`;
  // one background family per reel (cephra 1.7): pale sky by default; serum keeps its Krea render's cream
  return (
    <AbsoluteFill style={{ background: bg ?? "linear-gradient(180deg, #ffffff 0%, #f4f9fb 40%, #e6f1f6 100%)" }}>
      {plate.card ? (
        // cephra inset (CONTEXT.md section 4 beat C): rounded window, radius 28, white 2 px rim, soft shadow; the push-in happens
        // inside the window so the frame itself stays still. Used where the render is a close-up (the frown 720p take).
        <div style={{ position: "absolute", left: plate.x - plate.dw / 2, top: plate.y, width: plate.dw, height: plate.card.h, borderRadius: 28, overflow: "hidden",
          border: "2px solid rgba(255,255,255,.92)", boxShadow: "0 28px 60px rgba(20,40,60,.16), 0 2px 8px rgba(20,40,60,.08)" }}>
          <Img src={staticFile(`${dir}/${String(k).padStart(4, "0")}.png`)} style={{ position: "absolute", left: 0, top: plate.card.offsetY, width: plate.dw, height: dh,
            transform: `scale(${s})`, transformOrigin: "50% 35%" }} />
        </div>
      ) : (
      <div style={{ position: "absolute", left: plate.x - plate.dw / 2, top: plate.y, width: plate.dw, height: dh, transform: `scale(${s})`, transformOrigin: "50% 40%", mixBlendMode: plate.blend }}>
          <Img src={staticFile(`${dir}/${String(k).padStart(4, "0")}.png`)} style={{ width: "100%", height: "100%", display: "block", WebkitMaskImage: mask, maskImage: mask }} />
        </div>
      )}
      <Caption words={words} y={capY} size={capSize} />
      {label && <div style={{ position: "absolute", left: 0, right: 0, top: 196, textAlign: "center", fontFamily: SANS, fontWeight: 500, fontSize: 19, letterSpacing: "0.16em", textTransform: "uppercase", color: "rgba(20,25,29,.42)" }}>{label}</div>}
    </AbsoluteFill>
  );
};
