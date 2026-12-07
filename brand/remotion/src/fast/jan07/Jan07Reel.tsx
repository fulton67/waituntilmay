// Jan07Reel: the two Jan 07 2025 filler-session reels (P0007; research/ostad/fast/reels/jan07-plan/build.py writes their timelines).
// New comp ids only (never a delivered composition): Jan07PlanT1 (video one, IMG_1731) and Jan07AfterT1 (video two, IMG_1740).
// Layers: raw footage pieces (per-piece clip, 1.12x, toneMapped off) -> the surgeon's face marks locked to her tracked face ->
// the pop-up window (procedure clip / Flora mechanism, one at a time, face-free band) -> title, captions, end card, 3 hero sounds.
// layer: "full" (the reel) | "footage" (picture only) | "probe" (picture + tracked anchor dots: the tracking measure).
import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from "remotion";
import { Captions, EndCard, Sfx, TitleCard, type Caption } from "../kit";
import type { SpringName } from "../spring";
import { FaceMarks, type Face, type Mark, type Piece } from "./marks";
import { Window, type Win } from "./Window";
import { T2Panels, type T2Panel } from "./t2";

export type Slot = { id: string; kind: string; start: number; end: number; spring: SpringName; top?: number; text?: { caps?: string; title?: string };
  sfx?: { name: string; frame: number; gain?: number } };
export type J7Timeline = { reel: string; fps: number; durationInFrames: number; clip: string; pieces: Piece[]; captions: Caption[]; keywords?: string[];
  slots: Slot[]; jan07: { face: string; faces?: Record<string, string>; stroke?: number; geo: { top: number; h: number }; windows: Win[]; marks: Mark[];
    panels?: T2Panel[]; ink?: [number, number][] } };
export type J7Props = { reel: string; layer?: "full" | "footage" | "probe"; tl?: J7Timeline; faces?: Record<string, Face> };

export const Jan07Reel: React.FC<J7Props> = ({ tl, faces, layer = "full" }) => {
  if (!tl || !faces) return null;
  const sw = tl.jan07.stroke ?? 1;
  const chapters = tl.slots.filter((s) => s.kind === "chapter");
  const full = layer === "full";
  const title = tl.slots.find((s) => s.kind === "title");
  const end = tl.slots.find((s) => s.kind === "end");
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {tl.pieces.map((p) => (
        <Sequence key={p.id} from={p.at} durationInFrames={Math.max(1, Math.round(((p.out - p.in) * tl.fps) / (p.rate ?? 1)))}>
          <OffthreadVideo src={staticFile(p.clip ?? tl.clip)} startFrom={Math.round(p.in * tl.fps)} playbackRate={p.rate ?? 1} muted={!!p.muted} toneMapped={false} style={{ width: 1080, height: 1920 }} />
        </Sequence>
      ))}
      {layer !== "footage" && <FaceMarks marks={tl.jan07.marks} faces={faces} pieces={tl.pieces} clip={tl.clip} probe={layer === "probe"} sw={sw} />}
      {layer !== "footage" && tl.jan07.panels && <T2Panels panels={tl.jan07.panels} faces={faces} sw={sw} probe={layer === "probe"} />}
      {full && tl.jan07.windows.map((w, i) => <Window key={w.id} win={w} top={w.top ?? tl.jan07.geo.top} h={w.h ?? tl.jan07.geo.h} seed={11 + i * 7} sw={sw} />)}
      {full && title && <TitleCard s={title.start} out={title.end} spring={title.spring} caps={title.text?.caps} title={title.text?.title ?? ""} top={title.top} rule={false} />}
      {full && chapters.map((c) => <TitleCard key={c.id} s={c.start} out={c.end} spring={c.spring} caps={c.text?.caps} title={c.text?.title ?? ""} top={c.top} rule={false} />)}
      {full && <Captions captions={tl.captions} keywords={tl.keywords} ink={tl.jan07.ink} />}
      {full && end && <EndCard s={end.start} spring={end.spring} />}
      {full && tl.slots.filter((s) => s.sfx).map((s) => <Sfx key={`sfx-${s.id}`} frame={s.sfx!.frame} name={s.sfx!.name} gain={s.sfx!.gain} />)}
    </AbsoluteFill>
  );
};
