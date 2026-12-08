// Trial-reel re-cut (2026-12-08): an already-posted reel gets NEW first seconds so Instagram reads it as a new reel, not a duplicate.
//   1. cold open: its strongest standalone line (a range from later in the reel, its own audio) under a new headline in the Jan 7
//      title look (kit TitleCard: caps kicker + white type typed on a spring, band darkening only behind the type, no glass, no rule).
//      Per reel: top / size so the type never sits on a face; tone "ink" (no band) on the cream before/after layouts.
//   2. a cut into the reel from main.in (usually 0) to the end, unchanged.
// 3-frame audio ramps at each cut so the cuts never click. research/ostad/trial-reels/PLAN.md
import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { FONT, INK, M, W, WHITE } from "../fast/kit";
import { drift, sp } from "../fast/spring";

export type Hook = { in: number; out: number; caps?: string; title: string; top?: number; size?: number; tone?: "light" | "ink" };
export type TrialProps = { src: string; fps: number; srcDur: number; hook: Hook; main: { in: number; out?: number } };

const ramp = (f: number, n: number) => Math.max(0, Math.min(1, f / 3, (n - f) / 3));

const Title: React.FC<{ h: Hook; out: number }> = ({ h, out }) => {
  const f = useCurrentFrame();
  const top = h.top ?? 1000, size = h.size ?? 124, ink = h.tone === "ink";
  const o = 1 - Math.min(1, sp(f, out, "snap"));
  const dark = Math.min(1, sp(f, 0, "settle")) * o;
  const typed = Math.max(0, Math.min(h.title.length, Math.round(sp(f, 4, "heavy") * h.title.length)));
  const y = top + drift(f, 4, 11, 32);
  const band = { top: top - 120, height: size * 2.2 + 300 };
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {!ink && <div style={{ position: "absolute", left: 0, right: 0, ...band, background: `linear-gradient(90deg, rgba(10,12,18,${0.72 * dark}) 0%, rgba(10,12,18,${0.18 * dark}) 100%)`,
        WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 22%, #000 78%, transparent 100%)" }} />}
      <div style={{ position: "absolute", left: M, top: y, width: W - 2 * M, color: ink ? INK : WHITE, opacity: o }}>
        {h.caps && <div style={{ font: `500 26px/1 ${FONT}`, letterSpacing: "0.14em", textTransform: "uppercase", opacity: Math.min(1, sp(f, 0, "settle")), marginBottom: 22 }}>{h.caps}</div>}
        <div style={{ font: `600 ${size}px/1.02 ${FONT}`, letterSpacing: "-0.02em", textShadow: ink ? "none" : "0 2px 18px rgba(0,0,0,.45)", whiteSpace: "pre-line" }}>
          {h.title.slice(0, typed)}<span style={{ opacity: 0 }}>{h.title.slice(typed)}</span>
        </div>
      </div>
    </div>
  );
};

export const TrialHook: React.FC<TrialProps> = ({ src, fps, srcDur, hook, main }) => {
  const H = Math.round((hook.out - hook.in) * fps);
  const Mn = Math.round(((main.out ?? srcDur) - main.in) * fps);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={H}>
        <OffthreadVideo src={staticFile(src)} startFrom={Math.round(hook.in * fps)} toneMapped={false} volume={(i) => ramp(i, H)} style={{ width: "100%", height: "100%" }} />
        <Title h={hook} out={H - 6} />
      </Sequence>
      <Sequence from={H} durationInFrames={Mn}>
        <OffthreadVideo src={staticFile(src)} startFrom={Math.round(main.in * fps)} toneMapped={false} volume={(i) => ramp(i + 3, Mn + 3)} style={{ width: "100%", height: "100%" }} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const trialDuration = (p: TrialProps) => Math.round((p.hook.out - p.hook.in) * p.fps) + Math.round(((p.main.out ?? p.srcDur) - p.main.in) * p.fps);
