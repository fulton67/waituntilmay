// Jan 07 reels (P0007): the surgeon's marks on HER face, locked to the tracked landmarks (method of the accepted Oct 14 v5 lock,
// brand/scripts/oct14_track_v5.py: MediaPipe in IMAGE mode on every source frame, zero-phase smoothing, no hold; a frame without her
// face hides the mark). Points come from public/fast/<reel>/face.json (research/ostad/fast/reels/jan07-plan/track_face.py) at the SAME
// source frame the footage shows (startFrom + (f - at) * rate, as OffthreadVideo plays it). Pen marks are white on the footage with a
// soft shadow; the temple zone is hatched in sand. No text on her face: names, products and the why live in the glass window below.
// Every mark is built from landmarks (nothing free-hand), one family with the Jan 08 landmark plan (entry x's, paths, zones, end ticks):
//   temple  the temporal hollow: lateral brow tail -> hairline -> tragus line -> lateral orbital rim, hatched, + the needle entry x
//   fold    the nasolabial fold (alar crease -> lateral to the mouth corner), + the cannula entry x low on the cheek and its path up
//   nose    the dorsal line radix -> tip, + entry x's along the bridge and at the tip
//   contour jawline / cheekbone / chin traced on the words that name them
//   widths  bitemporal vs bizygomatic width (dimension lines with end ticks): the upper-face proportion he is restoring
//   outline the side contour temple -> cheekbone -> jaw -> chin ("the shape of her face")
import React from "react";
import { useCurrentFrame } from "remotion";
import { sp } from "../spring";

export const WHITE = "#ffffff", SAND = "#bf8662";
export type Pt = [number, number];
export type Face = { n: number; idx: number[]; pts: (Pt[] | null)[] };
export type Piece = { id: string; in: number; out: number; at: number; rate?: number; muted?: boolean; clip?: string };
export type Mark = { type: "temple" | "fold" | "nose" | "contour" | "widths" | "outline"; s: number; out: number; entry?: number; tip?: number; jaw?: number; cheek?: number; chin?: number;
  beads?: number[]; side?: "R" }; // T2: product beads (one frame each, where the filler sits); side R = the image-left side (her right)

/** the piece shown at composition frame f: its clip and the source frame (as OffthreadVideo plays it), or null between pieces */
export const srcAt = (f: number, pieces: Piece[], clip: string, fps = 24): { clip: string; sf: number } | null => {
  for (const p of pieces) {
    const n = Math.max(1, Math.round(((p.out - p.in) * fps) / (p.rate ?? 1)));
    if (f >= p.at && f < p.at + n) return { clip: p.clip ?? clip, sf: Math.round(Math.round(p.in * fps) + (f - p.at) * (p.rate ?? 1)) };
  }
  return null;
};

/** the talk clip's source frame shown at composition frame f, or null on a tail / other clip */
export const srcFrame = (f: number, pieces: Piece[], clip: string, fps = 24): number | null => {
  for (const p of pieces) {
    const n = Math.max(1, Math.round(((p.out - p.in) * fps) / (p.rate ?? 1)));
    if (f >= p.at && f < p.at + n) return (p.clip ?? clip) === clip ? Math.round(Math.round(p.in * fps) + (f - p.at) * (p.rate ?? 1)) : null;
  }
  return null;
};

type LM = (k: number) => Pt;
const mix = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const add = (a: Pt, b: Pt, k = 1): Pt => [a[0] + b[0] * k, a[1] + b[1] * k];
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const len = (a: Pt) => Math.hypot(a[0], a[1]);
const qpath = (P: Pt[]) => (P.length < 3 ? `M${P.map((q) => q.join(",")).join(" L")}` :
  "M" + P[0].join(",") + P.slice(1).map((q, i) => { const a = P[i]; return ` Q${a[0]},${a[1]} ${(a[0] + q[0]) / 2},${(a[1] + q[1]) / 2}`; }).join("") + ` L${P[P.length - 1].join(",")}`);

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// stroke scale for every mark (timeline jan07.stroke, default 1): set by FaceMarks before its children render (one frame = one pass)
let SW = 1;

/** a pen stroke that draws on (settle) from `s` and leaves on snap at `out` */
const Pen: React.FC<{ P: Pt[]; f: number; s: number; out: number; w?: number; dash?: string; color?: string }> = ({ P, f, s, out, w = 4, dash, color = WHITE }) => {
  const k = clamp01(sp(f, s, "settle")), e = clamp01(sp(f, out, "snap"));
  if (k <= 0 || e >= 1) return null;
  return <path d={qpath(P)} fill="none" stroke={color} strokeWidth={w * SW} strokeLinecap="round" strokeLinejoin="round" pathLength={1}
    strokeDasharray={dash ? undefined : `${k} 1`} style={dash ? { strokeDasharray: dash, opacity: k * (1 - e) } : { opacity: 1 - e }} />;
};

/** an entry point: an x of two strokes, popping in on snap (its size comes from the face scale u) */
const EntryX: React.FC<{ c: Pt; f: number; s: number; out: number; u: number }> = ({ c, f, s, out, u }) => {
  const k = sp(f, s, "snap"), e = clamp01(sp(f, out, "snap"));
  if (k <= 0 || e >= 1) return null;
  const r = 7 * u * Math.max(0, k) * (SW < 1 ? 0.8 : 1); // thin marks: a smaller x to match
  return <g style={{ opacity: clamp01(k) * (1 - e) }} stroke={WHITE} strokeWidth={3.6 * SW} strokeLinecap="round">
    <line x1={c[0] - r} y1={c[1] - r} x2={c[0] + r} y2={c[1] + r} /><line x1={c[0] - r} y1={c[1] + r} x2={c[0] + r} y2={c[1] - r} />
  </g>;
};

/** a product deposit: a small white bead popping on snap at its frame (Jan 08 plan: beads along the last part of the path) */
const Bead: React.FC<{ c: Pt; f: number; at: number; out: number; u: number }> = ({ c, f, at, out, u }) => {
  const k = sp(f, at, "snap"), e = clamp01(sp(f, out, "snap"));
  if (k <= 0 || e >= 1) return null;
  return <circle cx={c[0]} cy={c[1]} r={Math.max(0, 3.4 * u * k)} fill={WHITE} style={{ opacity: clamp01(k) * (1 - e) }} />;
};

/** a dimension line with perpendicular end ticks, drawn out from its middle */
const Dim: React.FC<{ a: Pt; b: Pt; f: number; s: number; out: number; u: number }> = ({ a, b, f, s, out, u }) => {
  const k = clamp01(sp(f, s, "settle")), e = clamp01(sp(f, out, "snap"));
  if (k <= 0 || e >= 1) return null;
  const m = mix(a, b, 0.5), A = mix(m, a, k), B = mix(m, b, k);
  const d = sub(b, a), L = len(d) || 1, n: Pt = [-d[1] / L, d[0] / L], t = 8 * u;
  return <g style={{ opacity: 1 - e }} stroke={WHITE} strokeWidth={3 * SW} strokeLinecap="round">
    <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} />
    <line x1={A[0] - n[0] * t} y1={A[1] - n[1] * t} x2={A[0] + n[0] * t} y2={A[1] + n[1] * t} />
    <line x1={B[0] - n[0] * t} y1={B[1] - n[1] * t} x2={B[0] + n[0] * t} y2={B[1] + n[1] * t} />
  </g>;
};

const Temple: React.FC<{ m: Mark; L: LM; f: number; u: number; id: string }> = ({ m, L, f, u, id }) => {
  const zone: Pt[] = [mix(L(300), L(251), 0.45), L(251), L(389), L(356), L(264), mix(L(383), L(368), 0.5)];
  const k = clamp01(sp(f, m.s + 6, "settle")), e = clamp01(sp(f, m.out, "snap"));
  const c = zone.reduce((q, p) => add(q, p, 1 / zone.length), [0, 0] as Pt);
  const xs = zone.map((p) => p[0]), ys = zone.map((p) => p[1]);
  const x0 = Math.min(...xs) - 10, x1 = Math.max(...xs) + 10, y0 = Math.min(...ys) - 10, y1 = Math.max(...ys) + 10;
  const hatch: React.ReactNode[] = [];
  const step = 7 * u;
  for (let x = x0 - (y1 - y0); x < x1; x += step) hatch.push(<line key={x} x1={x} y1={y1} x2={x + (y1 - y0)} y2={y0} />);
  return <g>
    <defs><clipPath id={id}><path d={`M${zone.map((p) => p.join(",")).join(" L")} Z`} /></clipPath></defs>
    <g clipPath={`url(#${id})`} stroke={SAND} strokeWidth={2.2 * SW} style={{ opacity: 0.9 * k * (1 - e) }}>{hatch}</g>
    <Pen P={[...zone, zone[0]]} f={f} s={m.s} out={m.out} w={3.4} />
    {m.entry !== undefined && <EntryX c={mix(c, L(389), 0.15)} f={f} s={m.entry} out={m.out} u={u} />}
    {m.beads && m.beads.map((b, i) => <Bead key={i} c={[mix(c, L(356), 0.32), mix(c, L(251), 0.05), mix(c, L(300), 0.3)][i % 3]} f={f} at={b} out={m.out} u={u} />)}
  </g>;
};

const MIR: Record<number, number> = { 423: 203, 358: 129, 426: 206, 436: 216, 432: 212 };
const Fold: React.FC<{ m: Mark; L: LM; f: number; u: number }> = ({ m, L: L0, f, u }) => {
  const L: LM = m.side === "R" ? (k) => L0(MIR[k] ?? k) : L0;
  const fold: Pt[] = [mix(L(423), L(358), 0.35), L(426), L(436), L(432)];
  const E = add(L(432), sub(L(432), L(426)), 0.75), T = mix(L(426), L(423), 0.4);
  const d = sub(T, E), n = len(d) || 1, perp: Pt = [-d[1] / n, d[0] / n];
  return <g>
    <Pen P={fold} f={f} s={m.s} out={m.out} w={4} />
    {m.entry !== undefined && <>
      <EntryX c={E} f={f} s={m.entry} out={m.out} u={u} />
      <Pen P={[E, T]} f={f} s={m.entry + 4} out={m.out} w={3} dash="10 9" />
      <Pen P={[add(T, perp, -7 * u), add(T, perp, 7 * u)]} f={f} s={m.entry + 14} out={m.out} w={3.4} />
    </>}
    {m.beads && m.beads.map((b, i) => <Bead key={i} c={mix(m.entry !== undefined ? E : L(432), T, [0.55, 0.72, 0.88, 0.4][i % 4])} f={f} at={b} out={m.out} u={u} />)}
  </g>;
};

const Nose: React.FC<{ m: Mark; L: LM; f: number; u: number }> = ({ m, L, f, u }) => (
  <g>
    <Pen P={[L(168), L(6), L(197), L(195), L(5), L(4)]} f={f} s={m.s} out={m.out} w={4} />
    {m.entry !== undefined && <><EntryX c={mix(L(6), L(197), 0.5)} f={f} s={m.entry} out={m.out} u={u} /><EntryX c={mix(L(195), L(5), 0.4)} f={f} s={m.entry + 5} out={m.out} u={u} /></>}
    {m.tip !== undefined && <EntryX c={L(4)} f={f} s={m.tip} out={m.out} u={u} />}
  </g>
);

const Contour: React.FC<{ m: Mark; L: LM; f: number }> = ({ m, L, f }) => (
  <g>
    {m.jaw !== undefined && <Pen P={[288, 397, 365, 379, 378, 400, 377, 152].map(L)} f={f} s={m.jaw} out={m.out} w={4} />}
    {m.cheek !== undefined && <Pen P={[454, 447, 345, 346, 347].map(L)} f={f} s={m.cheek} out={m.out} w={4} />}
    {m.chin !== undefined && <Pen P={[148, 152, 377].map(L)} f={f} s={m.chin} out={m.out} w={4} />}
  </g>
);

const Widths: React.FC<{ m: Mark; L: LM; f: number; u: number }> = ({ m, L, f, u }) => (
  <g><Dim a={L(21)} b={L(251)} f={f} s={m.s} out={m.out} u={u} /><Dim a={L(234)} b={L(454)} f={f} s={m.s + 10} out={m.out} u={u} /></g>
);

const Outline: React.FC<{ m: Mark; L: LM; f: number }> = ({ m, L, f }) => (
  <Pen P={[251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152].map(L)} f={f} s={m.s} out={m.out} w={4} />
);

/** the marks for one face (live, a tracked clip or a still): T2's panels draw them on stills and on tracked asset clips too */
export const MarksOn: React.FC<{ marks: Mark[]; L: LM; f: number; u: number; idp: string; sw?: number }> = ({ marks, L, f, u, idp, sw = 1 }) => {
  SW = sw;
  return <>{marks.filter((m) => f >= m.s && f <= m.out + 12).map((m, i) => {
    switch (m.type) {
      case "temple": return <Temple key={i} m={m} L={L} f={f} u={u} id={`${idp}${i}`} />;
      case "fold": return <Fold key={i} m={m} L={L} f={f} u={u} />;
      case "nose": return <Nose key={i} m={m} L={L} f={f} u={u} />;
      case "contour": return <Contour key={i} m={m} L={L} f={f} />;
      case "widths": return <Widths key={i} m={m} L={L} f={f} u={u} />;
      case "outline": return <Outline key={i} m={m} L={L} f={f} />;
    }
    return null;
  })}</>;
};
export type { LM };

/** probe = one dot per anchor used (tracking measure on rendered pixels, research/ostad/fast/reels/jan07-plan/track_measure.py) */
export const PROBE_KEYS = [389, 251, 356, 426, 432, 6, 195, 4, 454, 397, 152];
export const probeColour = (k: number) => `hsl(${Math.round((PROBE_KEYS.indexOf(k) * 360) / PROBE_KEYS.length)}, 100%, 50%)`;

/** faces: one track per talk clip (a merged reel cuts between two clips; a piece of a clip without a track shows no mark) */
export const FaceMarks: React.FC<{ marks: Mark[]; faces: Record<string, Face>; pieces: Piece[]; clip: string; probe?: boolean; sw?: number }> = ({ marks, faces, pieces, clip, probe, sw = 1 }) => {
  const f = useCurrentFrame();
  const live = marks.filter((m) => f >= m.s && f <= m.out + 12);
  if (!live.length) return null;
  const at0 = srcAt(f, pieces, clip);
  const face = at0 ? faces[at0.clip] : undefined;
  if (!at0 || !face) return null;
  SW = sw;
  const P = face.pts[at0.sf];
  if (!P) return null; // no face on this frame: the mark hides, never held
  const at: Record<number, number> = {};
  face.idx.forEach((k, i) => { at[k] = i; });
  const L: LM = (k) => P[at[k]];
  const u = len(sub(L(263), L(33))) / 110; // face scale: outer canthi distance (~110 px on these clips) = 1
  if (probe) {
    return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {PROBE_KEYS.map((k) => <circle key={k} cx={L(k)[0]} cy={L(k)[1]} r={6} fill={probeColour(k)} />)}
    </svg>;
  }
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", filter: sw < 1 ? "drop-shadow(0 1px 2px rgba(6,10,20,.38))" : "drop-shadow(0 1px 3px rgba(6,10,20,.55))" }}>
      {live.map((m, i) => {
        switch (m.type) {
          case "temple": return <Temple key={i} m={m} L={L} f={f} u={u} id={`tz${i}`} />;
          case "fold": return <Fold key={i} m={m} L={L} f={f} u={u} />;
          case "nose": return <Nose key={i} m={m} L={L} f={f} u={u} />;
          case "contour": return <Contour key={i} m={m} L={L} f={f} />;
          case "widths": return <Widths key={i} m={m} L={L} f={f} u={u} />;
          case "outline": return <Outline key={i} m={m} L={L} f={f} />;
        }
        return null;
      })}
    </svg>
  );
};
