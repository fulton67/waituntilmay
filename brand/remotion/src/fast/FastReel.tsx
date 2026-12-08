// FastReel: one composition for every FAST LANE reel. It draws public/fast/<reel>/timeline.json (written by tools/make_reel.py from a
// preset in brand/remotion/presets/). Editing a reel = editing that JSON (Naim's notes are applied there in one pass).
//   pass "full" (default) = footage + graphics + sound; "gfx" = graphics only on transparent (tools/dead_frames.py preview).
import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from "remotion";
import type { SpringName } from "./spring";
import { Captions, EndCard, GlassCard, ObjectCut, Sfx, TermWindow, TitleCard, type Box, type Caption, type Crop } from "./kit";
import { CompareLoupes, ContourCompare, FiberCompare, Mechanism, RiskRows, SessionStack } from "./tech";
import * as T3 from "./tech3";
import * as T4 from "./tech4";
import * as T5 from "./tech5";
import * as T6 from "./nia2";
import * as T7 from "./nia3";
import * as T8 from "./nia4";

export type Slot = {
  id: string; kind: "title" | "argument" | "object" | "term" | "end" | "tech";
  view?: "mechanism" | "compare" | "fibers" | "risks" | "sessions" | "contour" | "split" | "takeover" | "hero" | "strip" | "dive"; props?: Record<string, unknown>; // kind "tech": a technical visual (tech.tsx)
  start: number; end: number; spring: SpringName; hold?: boolean; // hold = text that must stand still to be read (dead-frame exempt)
  text?: { caps?: string; title?: string; line?: string; num?: string; label?: string; rule?: boolean };
  box?: Box; src?: string; aspect?: number; at?: number; crop?: Crop; top?: number;
  sfx?: { name: string; frame: number; gain?: number } | null;
  wish?: string; // a graphic the reel wanted that the library lacks (WISHLIST.md); the slot uses the closest component meanwhile
};
export type Piece = { id: string; in: number; out: number; at: number; reason?: string; muted?: boolean; rate?: number }; // source seconds -> composition frame `at`; rate = playback speed (audio keeps pitch: Remotion renders it with atempo)
export type FastTimeline = {
  schema: "fast/1"; reel: string; preset: string; fps: number; durationInFrames: number;
  clip: string; pieces: Piece[]; captions: Caption[]; keywords?: string[]; slots: Slot[];
  tech?: 2 | 3 | 4 | 5 | 6 | 7 | 8; // 6 = nia2.tsx (Nia-C+ rosacea round 2); which technical-visual set draws the "tech" slots (default 2 = tech.tsx as delivered; 3 = tech3.tsx, round 3; 4 = tech4.tsx, round 4; 5 = tech5.tsx, round 5, with tech4 for the views it keeps)
};
export type FastProps = { reel?: string; pass?: "full" | "gfx"; tl?: FastTimeline };

const SlotView: React.FC<{ s: Slot; clip: string; tech?: 2 | 3 | 4 | 5 | 6 | 7 | 8 }> = ({ s, clip, tech }) => {
  const t = s.text ?? {};
  switch (s.kind) {
    case "title": return <TitleCard s={s.start} out={s.end} spring={s.spring} caps={t.caps} title={t.title ?? ""} num={t.num} top={s.top} rule={t.rule} />;
    case "argument": return <GlassCard s={s.start} out={s.end} spring={s.spring} box={s.box ?? { left: 98, top: 270, w: 884 }} caps={t.caps} title={t.title ?? ""} line={t.line} seed={s.start % 97} />;
    case "object": return <ObjectCut s={s.start} out={s.end} spring={s.spring} src={s.src ?? ""} label={t.label ?? t.title ?? ""} box={s.box ?? { left: 600, top: 1040, w: 380 }} aspect={s.aspect} seed={s.start % 89} />;
    case "term": return <TermWindow s={s.start} out={s.end} spring={s.spring} clip={clip} at={s.at ?? 0} crop={s.crop ?? { x: 240, y: 420, w: 600, h: 450 }} caps={t.caps ?? "Example"} title={t.title ?? ""} top={s.top} seed={s.start % 83} />;
    case "end": return <EndCard s={s.start} spring={s.spring} />;
    case "tech": return tech === 8 ? <TechView8 s={s} /> : tech === 7 ? <TechView7 s={s} /> : tech === 6 ? <TechView6 s={s} /> : tech === 5 ? <TechView5 s={s} /> : tech === 4 ? <TechView4 s={s} /> : tech === 3 ? <TechView3 s={s} /> : <TechView s={s} />;
  }
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const TechView: React.FC<{ s: Slot }> = ({ s }) => {
  const b = { s: s.start, out: s.end, spring: s.spring };
  const p = (s.props ?? {}) as any; // eslint-disable-line @typescript-eslint/no-explicit-any
  switch (s.view) {
    case "mechanism": return <Mechanism {...b} {...p} />;
    case "compare": return <CompareLoupes {...b} {...p} />;
    case "fibers": return <FiberCompare {...b} {...p} />;
    case "risks": return <RiskRows {...b} {...p} />;
    case "sessions": return <SessionStack {...b} {...p} />;
    case "contour": return <ContourCompare {...b} {...p} />;
    default: return null;
  }
};

const TechView3: React.FC<{ s: Slot }> = ({ s }) => {
  const b = { s: s.start, out: s.end, spring: s.spring };
  const p = (s.props ?? {}) as any; // eslint-disable-line @typescript-eslint/no-explicit-any
  switch (s.view) {
    case "mechanism": return <T3.Mechanism {...b} {...p} />;
    case "compare": return <T3.CompareLoupes {...b} {...p} />;
    case "fibers": return <T3.FiberCompare {...b} {...p} />;
    case "risks": return <T3.RiskRows {...b} {...p} />;
    case "sessions": return <T3.SessionStack {...b} {...p} />;
    case "contour": return <T3.ContourCompare {...b} {...p} />;
    default: return null;
  }
};

const TechView4: React.FC<{ s: Slot }> = ({ s }) => {
  const b = { s: s.start, out: s.end, spring: s.spring };
  const p = (s.props ?? {}) as any; // eslint-disable-line @typescript-eslint/no-explicit-any
  switch (s.view) {
    case "mechanism": return <T4.Mechanism {...b} {...p} />;
    case "compare": return <T4.CompareLoupes {...b} {...p} />;
    case "fibers": return <T4.FiberCompare {...b} {...p} />;
    case "risks": return <T4.RiskRows {...b} {...p} />;
    case "sessions": return <T4.SessionStack {...b} {...p} />;
    case "contour": return <T4.ContourCompare {...b} {...p} />;
    default: return null;
  }
};

const TechView5: React.FC<{ s: Slot }> = ({ s }) => {
  const b = { s: s.start, out: s.end, spring: s.spring };
  const p = (s.props ?? {}) as any; // eslint-disable-line @typescript-eslint/no-explicit-any
  switch (s.view) {
    case "split": return <T5.Split5 {...b} {...p} />;
    case "takeover": return <T5.Takeover5 {...b} {...p} />;
    case "hero": return <T5.Hero5 {...b} {...p} />;
    case "strip": return <T5.Strip5 {...b} {...p} />;
    case "dive": return <T5.Dive5 {...b} {...p} />;
    default: return <TechView4 s={s} />;
  }
};

const N6: Record<string, React.FC<any>> = { // eslint-disable-line @typescript-eslint/no-explicit-any
  ntitle: T6.NTitle, ndefine: T6.NDefine, njar: T6.NJar, nface: T6.NFace, nbarrier: T6.NBarrier, noil: T6.NOil, ncompare: T6.NCompare, nproduct: T6.NProduct, nend: T6.NEnd,
};
const TechView6: React.FC<{ s: Slot }> = ({ s }) => {
  const V = N6[s.view as string];
  return V ? <V s={s.start} out={s.end} spring={s.spring} {...(s.props ?? {})} /> : null;
};

// Nia-C+ round 3 (nia3.tsx): round 2's views with ink arrows and the Jan 7 title
const N7: Record<string, React.FC<any>> = { // eslint-disable-line @typescript-eslint/no-explicit-any
  ntitle: T7.NTitle, ndefine: T7.NDefine, njar: T7.NJar, nface: T7.NFace, nbarrier: T7.NBarrier, noil: T7.NOil, ncompare: T7.NCompare, nproduct: T7.NProduct, nend: T7.NEnd,
};
const TechView7: React.FC<{ s: Slot }> = ({ s }) => {
  const V = N7[s.view as string];
  return V ? <V s={s.start} out={s.end} spring={s.spring} {...(s.props ?? {})} /> : null;
};

// Nia-C+ round 4 (nia4.tsx): no orange, the cream visibly clears the example
const N8: Record<string, React.FC<any>> = { // eslint-disable-line @typescript-eslint/no-explicit-any
  ntitle: T8.NTitle, ndefine: T8.NDefine, njar: T8.NJar, nface: T8.NFace, nbarrier: T8.NBarrier, noil: T8.NOil, ncompare: T8.NCompare, nproduct: T8.NProduct, nend: T8.NEnd,
};
const TechView8: React.FC<{ s: Slot }> = ({ s }) => {
  const V = N8[s.view as string];
  return V ? <V s={s.start} out={s.end} spring={s.spring} {...(s.props ?? {})} /> : null;
};

// captions turn ink while a light full-frame view is up: the mechanism, and any slot whose props carry ink: [from, to]
const inkRanges = (slots: Slot[]): [number, number][] => [
  ...slots.filter((s) => s.view === "mechanism").map((s): [number, number] => [s.start + 10, s.end + 6]),
  ...slots.flatMap((s) => ((s.props as { ink?: [number, number][] } | undefined)?.ink ?? [])),
];

export const FastReel: React.FC<FastProps> = ({ tl, pass = "full" }) => {
  if (!tl) return null;
  const full = pass === "full";
  return (
    <AbsoluteFill style={{ background: full ? "#000" : "transparent" }}>
      {full && tl.pieces.map((p) => (
        <Sequence key={p.id} from={p.at} durationInFrames={Math.max(1, Math.round((p.out - p.in) * tl.fps / (p.rate ?? 1)))}>
          <OffthreadVideo src={staticFile(tl.clip)} startFrom={Math.round(p.in * tl.fps)} playbackRate={p.rate ?? 1} muted={!!p.muted} toneMapped={false} style={{ width: 1080, height: 1920 }} />
        </Sequence>
      ))}
      {tl.slots.map((s) => <SlotView key={s.id} s={s} clip={tl.clip} tech={tl.tech} />)}
      <Captions captions={tl.captions} keywords={tl.keywords} ink={inkRanges(tl.slots)} />
      {full && tl.slots.filter((s) => s.sfx).map((s) => <Sfx key={`sfx-${s.id}`} frame={s.sfx!.frame} name={s.sfx!.name} gain={s.sfx!.gain} />)}
    </AbsoluteFill>
  );
};
