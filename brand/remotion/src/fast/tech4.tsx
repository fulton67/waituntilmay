// FAST LANE technical visuals, round 4 (2026-12-04). tech.tsx (round 2) and tech3.tsx (round 3) stay as delivered; "tech": 4 uses this file.
// Naim on round 3: the blue inside the graphics was not asked for and "isn't accurate"; match the standards
// "Oct 14 injections v6b" and "Exomind YouTube v6" (research/ostad/fast/STANDARD_v6b.md):
//   - the glass is the Ro card the standards use: white frost, hairline rim, navy type, and the brand blue only as the soft light
//     that drifts inside the frost (rgba(55,169,232,.16)); caps in muted grey, titles in ink #1d2230
//   - tissue stays tissue-coloured (the kit's sand / cream / ivory, as the Flora renders); no blue fibres, layers or faces
//   - arrows are the V6 arrow system: brand blue #37a9e8, tapered, one barb head, drawn on (ExoMind v6); nothing else is blue
//   - labels are type on the plate (no leaders, no boxes); "Illustration" small, as the FloraPlate in Oct 14
//   - every Flora clip drops in by prop (`clip` / `flora`): the build passes it only when public/fast/assets/sculptra/<name>.mp4 exists,
//     otherwise the drawn version below is the fallback
// Generic tissue renders only (no face, no product, no result): brand/edits/flora-anatomy/sculptra (QA.md), tagged "Illustration".
import React from "react";
import { Freeze, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { chase, drift, sp, type SpringName } from "./spring";
import { FONT, INK, MUTED, W, WHITE } from "./kit";

const ARROW_BLUE = "#37a9e8"; // banned-lint: allow BLUE the V6 arrow system (ExoMind v6 / devices/Arrow.tsx): arrows only
const SAND = "#bf8662", UMBER = "#89644f", SURF = "#c3bdbb", CREAM = "#f2efed", IVORY = "#faf8f5";
const c01 = (v: number) => Math.max(0, Math.min(1, v));
const on = (f: number, s: number, out: number, spring: SpringName) => c01(sp(f, s, spring)) * (1 - c01(sp(f, out, "snap")));
const hash = (i: number) => {
  let x = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
};
const wave = (x0: number, x1: number, y: number, h: number, a: number) => {
  let d = `M${x0},${y} Q${x0 + h / 2},${y - a} ${x0 + h},${y}`;
  for (let x = x0 + 2 * h; x <= x1 + h; x += h) d += ` T${x},${y}`;
  return d;
};
const CAPS: React.CSSProperties = { font: `500 19px/1.2 ${FONT}`, letterSpacing: "0.13em", textTransform: "uppercase", color: MUTED };
const Tag: React.FC<{ text: string; style?: React.CSSProperties }> = ({ text, style }) => (
  <div style={{ position: "absolute", font: `500 15px/1 ${FONT}`, letterSpacing: "0.13em", textTransform: "uppercase", color: MUTED, ...style }}>{text}</div>
);

// ------------------------------------------------------------------ the standards' glass (components/Ro.tsx card): white frost + a drifting brand-blue light
export const glass4 = (frame: number, seed: number, radius = 28): React.CSSProperties => {
  const bx = 30 + drift(frame, 26, seed, 32), by = 30 + drift(frame, 22, seed + 7, 32), wx = 70 + drift(frame, 24, seed + 13, 32), wy = 70 + drift(frame, 20, seed + 19, 32);
  return {
    position: "absolute", overflow: "hidden", borderRadius: radius, color: INK, fontFamily: FONT,
    background: `radial-gradient(55% 65% at ${bx.toFixed(2)}% ${by.toFixed(2)}%, rgba(55,169,232,.16), rgba(55,169,232,0) 70%), radial-gradient(50% 60% at ${wx.toFixed(2)}% ${wy.toFixed(2)}%, rgba(255,255,255,.34), rgba(255,255,255,0) 70%), linear-gradient(165deg, rgba(255,255,255,.86) 0%, rgba(255,255,255,.72) 55%, rgba(255,255,255,.78) 100%)`, // banned-lint: allow BLUE the Ro card light (Oct 14 v6b / ExoMind v6) // lint-ok: Ro card light, the standards' glass
    backdropFilter: "blur(26px) saturate(1.5)", border: "1px solid rgba(255,255,255,.75)",
    boxShadow: "inset 0 1px 0 rgba(255,255,255,.95), inset 0 -1px 0 rgba(255,255,255,.35), 0 22px 60px rgba(8,12,22,.24), 0 2px 8px rgba(8,12,22,.10)",
  };
};
const Panel: React.FC<{ f: number; s: number; out: number; spring: SpringName; x: number; y: number; w: number; h: number; seed: number; children: React.ReactNode }> = ({ f, s, out, spring, x, y, w, h, seed, children }) => {
  const a = sp(f, s, spring), v = on(f, s, out, spring);
  return <div style={{ ...glass4(f, seed, 30), left: x, top: y + (1 - a) * 26 + drift(f - s, 3, seed, 32), width: w, height: h, opacity: v }}>{children}</div>;
};

// ------------------------------------------------------------------ a Flora clip on a frame map: [comp frame, clip frame] keys, chased on a named spring,
// so each change lands on his word and holds (the FloraPlate method of Oct 14, with a spring instead of an ease)
export type Flora = { src: string; map: [number, number][]; n: number };
const FloraIn: React.FC<{ fl: Flora; w: number; h: number; fit?: "cover" | "contain" }> = ({ fl, w, h, fit = "cover" }) => {
  const f = useCurrentFrame();
  const c = Math.round(Math.max(0, Math.min(fl.n - 1, chase(f, fl.map, "float"))));
  return <Freeze frame={c}><OffthreadVideo src={staticFile(fl.src)} muted toneMapped={false} style={{ width: w, height: h, objectFit: fit, objectPosition: "50% 57%" }} /></Freeze>;
};

// ------------------------------------------------------------------ Loupe: a round window on a tissue render (still, crossfade, clip or Flora map), inside a Panel
type Clip = { src: string; from: number; len: number; rate?: number };
const ClipIn: React.FC<{ c: Clip; size: number }> = ({ c, size }) => {
  const f = useCurrentFrame();
  const r = c.rate ?? 1, L = Math.max(1, Math.ceil(c.len / r));
  const v = <OffthreadVideo src={staticFile(c.src)} muted toneMapped={false} playbackRate={r} style={{ width: size, height: size }} />;
  if (f < c.from) return null;
  if (f >= c.from + L - 1) return <Freeze frame={L - 1}>{v}</Freeze>;
  return <Sequence from={c.from} layout="none">{v}</Sequence>;
};
const Loupe: React.FC<{
  f: number; s: number; out: number; spring: SpringName; cx: number; cy: number; d: number; src: string; src2?: { src: string; at: number };
  clip?: Clip; flora?: Flora; zoom?: number; fy?: number; seed?: number; tag?: string; children?: (f: number) => React.ReactNode;
}> = ({ f, s, out, spring, cx, cy, d, src, src2, clip, flora, zoom = 1.55, fy = 0.43, seed = 4, tag = "Illustration", children }) => {
  if (f < s || f > out + 16) return null;
  const a = sp(f, s, spring), v = on(f, s, out, spring);
  const sc = 0.9 + 0.1 * a + drift(f - s, 0.006, seed, 32);
  const push = 1 + 0.035 * c01(sp(f, s, "float")) + drift(f - s, 0.008, seed + 3, 32);
  const iw = d * zoom * push;
  const imgPos: React.CSSProperties = { position: "absolute", width: iw, height: iw, left: (d - iw) / 2, top: d / 2 - fy * iw };
  const k2 = src2 ? c01(sp(f, src2.at, "float")) : 0;
  return (
    <div style={{ position: "absolute", left: cx - d / 2, top: cy - d / 2 + drift(f - s, 2, seed + 9, 32), width: d, height: d, opacity: v, transform: `scale(${sc})` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", overflow: "hidden", background: WHITE, boxShadow: "0 10px 30px rgba(8,12,22,.16)" }}>
        {flora ? <div style={imgPos}><FloraIn fl={flora} w={iw} h={iw} /></div> : <>
          <Img src={staticFile(src)} style={imgPos} />
          {src2 && <Img src={staticFile(src2.src)} style={{ ...imgPos, opacity: k2 }} />}
          {clip && <div style={imgPos}><ClipIn c={clip} size={iw} /></div>}
          {children && <svg width={d} height={d} viewBox={`0 0 ${d} ${d}`} style={{ position: "absolute", inset: 0 }}>{children(f)}</svg>}
        </>}
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,.95), inset 0 0 0 5px rgba(255,255,255,.45), inset 0 -18px 40px rgba(8,12,22,.10)" }} />
        {tag && <Tag text={tag} style={{ left: 0, right: 0, top: d * 0.86, textAlign: "center", fontSize: Math.max(12, d * 0.038) }} />}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ rows lit on his words (number in an ink hairline ring, the line in ink)
export type Row = { text: string; at: number };
const Rows: React.FC<{ f: number; rows: Row[]; size?: number; gap?: number }> = ({ f, rows, size = 34, gap = 18 }) => (
  <div>
    {rows.map((r, i) => {
      const lit = c01(sp(f, r.at, "settle")), pop = sp(f, r.at, "snap");
      return (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, marginTop: i ? gap : 0, opacity: 0.3 + 0.7 * lit, transform: `translateX(${(1 - c01(pop)) * 14}px)` }}>
          <span style={{ flex: "0 0 auto", width: 40, height: 40, borderRadius: 999, border: `2px solid ${lit > 0.5 ? INK : SURF}`, font: `600 20px/36px ${FONT}`, textAlign: "center", color: lit > 0.5 ? INK : MUTED }}>{i + 1}</span>
          <span style={{ font: `600 ${size}px/1.15 ${FONT}`, color: INK }}>{r.text}</span>
        </div>
      );
    })}
  </div>
);

// ------------------------------------------------------------------ Mechanism (full-frame takeover on the cream room): the loupe inside a glass plate
export const Mechanism: React.FC<{
  s: number; out: number; spring: SpringName; caps: string; title: string; rows: Row[]; still: string; clip: Clip; flora?: Flora; months?: [number, number][]; monthsNote?: string;
}> = ({ s, out, spring, caps, title, rows, still, clip, flora, months, monthsNote }) => {
  const f = useCurrentFrame();
  if (f < s || f > out + 20) return null;
  const r = 1500 * c01(sp(f, s, spring)) * (1 - c01(sp(f, out, "heavy")));
  const CY = 880, D = 740, PX = 98, PW = W - 196, PY = CY - D / 2 - 34, PH = D + 68;
  const m = months ? chase(f, months, "float") : 0;
  return (
    <div style={{ position: "absolute", inset: 0, clipPath: `circle(${r.toFixed(1)}px at 540px ${CY}px)` }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(70% 50% at ${50 + drift(f - s, 6, 31, 32)}% 40%, ${IVORY} 0%, ${CREAM} 70%)` }} />
      <div style={{ position: "absolute", left: 98, right: 98, top: 262 + drift(f - s, 3, 33, 32) }}>
        <div style={{ ...CAPS, fontSize: 24 }}>{caps}</div>
        <div style={{ font: `600 60px/1.05 ${FONT}`, letterSpacing: "-0.015em", color: INK, marginTop: 12 }}>{title}</div>
      </div>
      <Panel f={f} s={s} out={out + 30} spring="heavy" x={PX} y={PY} w={PW} h={PH} seed={41}>
        <Loupe f={f} s={s} out={out + 30} spring="heavy" cx={PW / 2} cy={PH / 2} d={D} src={still} clip={flora ? undefined : clip} flora={flora} seed={41} tag="" />
        <Tag text="Illustration" style={{ left: 26, top: 24 }} />
        {months && <div style={{ ...glass4(f, 43, 999), right: 22, bottom: 22, padding: "14px 22px 12px", opacity: c01(sp(f, s + 6, "settle")) }}>
          <div style={{ ...CAPS, fontSize: 16 }}>{monthsNote ?? "Time"}</div>
          <div style={{ font: `600 44px/1.1 ${FONT}`, marginTop: 6, color: INK, fontVariantNumeric: "tabular-nums" }}>Month {Math.max(0, m).toFixed(1)}</div>
        </div>}
      </Panel>
      <div style={{ position: "absolute", left: 98, right: 98, top: PY + PH + 46 + drift(f - s, 2, 35, 32) }}><Rows f={f} rows={rows} /></div>
    </div>
  );
};

// ------------------------------------------------------------------ CompareLoupes: two tissue windows in one glass plate
type Side = { src: string; src2?: string; label: string; at: number; flora?: Flora };
export const CompareLoupes: React.FC<{ s: number; out: number; spring: SpringName; a: Side; b: Side; top?: number }> = ({ s, out, spring, a, b, top = 1160 }) => {
  const f = useCurrentFrame();
  if (f < s || f > out + 16) return null;
  const PW = W - 196, PH = 420, D = 292, CY = 24 + D / 2, LX = PW * 0.25, RX = PW * 0.75;
  const label = (x: number, t: string, at: number) => (
    <div style={{ position: "absolute", left: x - 210, width: 420, top: CY + D / 2 + 16, textAlign: "center", font: `600 27px/1.15 ${FONT}`, color: INK, opacity: on(f, at, out, "settle") }}>{t}</div>
  );
  const one = (sd: Side, x: number, seed: number) => (
    <Loupe f={f} s={sd.at} out={out} spring={spring} cx={x} cy={CY} d={D} src={sd.src} src2={sd.src2 ? { src: sd.src2, at: sd.at + 20 } : undefined} flora={sd.flora} seed={seed} />
  );
  return (
    <Panel f={f} s={a.at} out={out} spring={spring} x={98} y={top} w={PW} h={PH} seed={93}>
      {one(a, LX, 91)}
      {one(b, RX, 97)}
      {label(LX, a.label, a.at)}
      {label(RX, b.label, b.at)}
      <div style={{ position: "absolute", left: 0, width: PW, top: CY - 18, textAlign: "center", font: `500 30px/1 ${FONT}`, color: MUTED, opacity: on(f, b.at, out, "settle") }}>vs</div>
    </Panel>
  );
};

// ------------------------------------------------------------------ FiberCompare: organised vs scar-type collagen, in tissue colours
// Flora: one clip (woven -> parallel); the left window holds its first frame, the right one plays it on his word "scar".
const Fibre: React.FC<{ d: string; p: number; w: number; o: number; back?: boolean; tr?: string }> = ({ d, p, w, o, back, tr }) => (
  <g transform={tr} opacity={o}>
    <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} fill="none" stroke={back ? SURF : UMBER} strokeWidth={w * 1.25} strokeLinecap="round" opacity={back ? 0.55 : 0.35} />
    <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} fill="none" stroke={IVORY} strokeWidth={w} strokeLinecap="round" />
  </g>
);
const Tissue: React.FC<{ w: number; h: number; seed: number }> = ({ w, h, seed }) => (
  <>
    <rect x={0} y={0} width={w} height={h} fill="rgba(191,134,98,.34)" /> {/* // lint-ok: tissue in the kit accent (sand), as the renders */}
    {Array.from({ length: 16 }, (_, i) => (
      <ellipse key={i} cx={hash(seed + i) * w} cy={hash(seed + i + 40) * h} rx={9 + hash(seed + i + 80) * 6} ry={5 + hash(seed + i + 90) * 3} fill="rgba(137,100,79,.16)" /> // lint-ok: cell texture, kit accent-2
    ))}
  </>
);
const Woven: React.FC<{ f: number; s: number; w: number; h: number }> = ({ f, s, w, h }) => {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < 8; i++) {
    const y = 14 + (i * (h - 28)) / 7, t0 = s + i;
    out.push(<Fibre key={`b${i}`} d={wave(-30, w + 30, y + 9, 30, 8)} p={c01(sp(f, t0, "settle"))} w={3} o={0.8} back tr={`rotate(${i % 2 ? -20 : 20} ${w / 2} ${h / 2})`} />);
  }
  for (let i = 0; i < 9; i++) {
    const y = 18 + (i * (h - 36)) / 8, t0 = s + 4 + i * 2;
    out.push(<Fibre key={`a${i}`} d={wave(-30, w + 30, y, 26 + (i % 3) * 6, 9 + (i % 2) * 5)} p={c01(sp(f, t0, "settle"))} w={6} o={1} tr={`rotate(${i % 2 ? 34 : -34} ${w / 2} ${h / 2})`} />);
  }
  return <>{out}</>;
};
const Scar: React.FC<{ f: number; s: number; w: number; h: number }> = ({ f, s, w, h }) => {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < 18; i++) {
    const y = 10 + (i * (h - 20)) / 17, t0 = s + i;
    out.push(<Fibre key={`b${i}`} d={wave(-10, w + 10, y + 5, 70, 1)} p={c01(sp(f, t0, "snap"))} w={3} o={0.8} back />);
  }
  for (let i = 0; i < 14; i++) {
    const y = 14 + (i * (h - 28)) / 13, t0 = s + 3 + i;
    out.push(<Fibre key={`a${i}`} d={wave(-10, w + 10, y, 60, 1.4)} p={c01(sp(f, t0, "snap"))} w={7} o={1} />);
  }
  return <>{out}</>;
};
export const FiberCompare: React.FC<{
  s: number; out: number; spring: SpringName; left: { caps: string; title: string; at: number }; right: { caps: string; title: string; at: number }; top?: number;
  flora?: { src: string; n: number };
}> = ({ s, out, spring, left, right, top = 1160, flora }) => {
  const f = useCurrentFrame();
  if (f < s || f > out + 16) return null;
  const PW = 432, PH = 416, IW = PW - 36, IH = 252;
  const one = (side: typeof left, x: number, kind: "w" | "s", seed: number) => {
    const fl: Flora | undefined = flora && { src: flora.src, n: flora.n, map: kind === "w" ? [[0, 0]] : [[0, 0], [right.at + 4, flora.n - 1]] }; // chase: from his word the float spring carries the clip to its end
    return (
      <Panel f={f} s={side.at} out={out} spring={spring} x={x} y={top} w={PW} h={PH} seed={seed}>
        <div style={{ position: "absolute", left: 18, top: 18, width: IW, height: IH, borderRadius: 20, overflow: "hidden", background: CREAM, boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,.9), inset 0 -16px 36px rgba(8,12,22,.10)" }}>
          {fl ? <div style={{ position: "absolute", inset: 0, transform: `scale(${1.04 + drift(f - s, 0.01, seed + 1, 32)})` }}><FloraIn fl={fl} w={IW} h={IH} /></div>
            : <svg width={IW} height={IH} style={{ transform: `translate(${drift(f - s, 4, seed + 1, 32)}px, ${drift(f - s, 3, seed + 2, 32)}px) scale(1.06)` }}>
              <Tissue w={IW} h={IH} seed={seed} />
              {kind === "w" ? <Woven f={f} s={side.at + 4} w={IW} h={IH} /> : <Scar f={f} s={side.at + 4} w={IW} h={IH} />}
            </svg>}
          <Tag text="Illustration" style={{ right: 14, bottom: 12 }} />
        </div>
        <div style={{ position: "absolute", left: 24, top: IH + 36 }}>
          <div style={CAPS}>{side.caps}</div>
          <div style={{ font: `600 38px/1.1 ${FONT}`, marginTop: 10 }}>{side.title}</div>
        </div>
      </Panel>
    );
  };
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {one(left, 98, "w", 51)}
      {one(right, W - 98 - PW, "s", 57)}
    </div>
  );
};

// ------------------------------------------------------------------ RiskRows: loupe + rows in one glass plate; the nodule forms on its word
// Flora: the nodule clip holds frame 0 until "nodules", then plays to its end.
export const RiskRows: React.FC<{ s: number; out: number; spring: SpringName; still: string; caps: string; rows: Row[]; nodule: number; top?: number; flora?: { src: string; n: number } }> = ({ s, out, spring, still, caps, rows, nodule, top = 1160, flora }) => {
  const f = useCurrentFrame();
  if (f < s || f > out + 16) return null;
  const PW = W - 196, PH = 416, D = 340;
  const n = c01(sp(f, nodule, "heavy"));
  const fl: Flora | undefined = flora && { src: flora.src, n: flora.n, map: [[0, 0], [nodule, flora.n - 1]] }; // from "nodules" to the formed capsule on the float spring
  return (
    <Panel f={f} s={s} out={out} spring={spring} x={98} y={top} w={PW} h={PH} seed={67}>
      <Loupe f={f} s={s} out={out} spring={spring} cx={24 + D / 2} cy={PH / 2} d={D} src={still} flora={fl} seed={61}>
        {(ff) => {
          const rx = 46 * n + drift(ff - nodule, 1.5, 62, 32) * n, ry = 30 * n;
          const cx = D * 0.56, cy = D * 0.6;
          return (
            <g opacity={n}>
              <ellipse cx={cx} cy={cy} rx={rx + 24 * n} ry={ry + 18 * n} fill="rgba(191,134,98,.42)" /> {/* // lint-ok: inflammation halo in the kit sand */}
              <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={IVORY} />
              {[0, 1, 2].map((k) => <ellipse key={k} cx={cx} cy={cy} rx={rx - k * 7} ry={ry - k * 5} fill="none" stroke={UMBER} strokeWidth={2.6 - k * 0.6} opacity={0.75} />)}
              {Array.from({ length: 14 }, (_, i) => {
                const g = c01(sp(ff, nodule + 6 + i, "snap"));
                return <circle key={i} cx={cx + (hash(i * 2 + 1) - 0.5) * rx * 1.3} cy={cy + (hash(i * 2 + 2) - 0.5) * ry * 1.2} r={3.4 * g} fill={WHITE} stroke={SURF} strokeWidth={1} />; // lint-ok: PLLA grains inside the nodule, not a callout
              })}
            </g>
          );
        }}
      </Loupe>
      <div style={{ position: "absolute", left: D + 56, top: 30, right: 20 }}>
        <div style={{ ...CAPS, marginBottom: 22 }}>{caps}</div>
        <Rows f={f} rows={rows} size={31} gap={18} />
      </div>
    </Panel>
  );
};

// ------------------------------------------------------------------ SessionStack: a cross-section over repeated sessions; labels in their own column, never on the layers
// Flora: one clip (thin fibrous layer -> thick, scarred, a nodule): its frames step on the session words, then scar / nodule / later.
export const SessionStack: React.FC<{
  s: number; out: number; spring: SpringName; caps: string; sessions: number[]; scar: number; nodule: number; halo: number; later: number; top?: number;
  flora?: { src: string; n: number };
}> = ({ s, out, spring, caps, sessions, scar, nodule, halo, later, top = 1156, flora }) => {
  const f = useCurrentFrame();
  if (f < s || f > out + 16) return null;
  const PW = W - 196, PH = 430, LW = 236, SW = PW - 36 - LW, SH = PH - 70 - 18;
  const EPI = 22, DERM = 66, BAND = 228; // layer tops
  const T = chase(f, [[0, 0], ...sessions.map((t, i): [number, number] => [t + 10, 26 + 24 * i])], "heavy"); // the product-made fibrous layer, px
  const sc = c01(sp(f, scar, "heavy"));
  const nd = c01(sp(f, nodule, "heavy")), hl = c01(sp(f, halo, "float")), lt = c01(sp(f, later, "settle"));
  const shown = c01(sp(f, sessions[0] + 10, "settle"));
  const fl: Flora | undefined = flora && {
    src: flora.src, n: flora.n,
    map: [[0, 0], ...sessions.map((t, i): [number, number] => [t + 10, Math.round(((i + 1) / 5) * (flora.n - 1))]), [scar, Math.round(0.8 * (flora.n - 1))], [nodule, flora.n - 1]],
  };
  const fib: React.ReactNode[] = [];
  const nF = 6 + Math.round(6 * sc);
  for (let i = 0; i < nF; i++) {
    const y = BAND - T * (i + 0.5) / nF;
    fib.push(<path key={i} d={wave(-10, SW + 10, y, 34 + 30 * sc, 6 * (1 - sc) + 0.8)} fill="none" stroke={IVORY} strokeWidth={2.6 + 0.8 * sc} opacity={0.95} />);
  }
  const grains: React.ReactNode[] = [];
  sessions.forEach((t, k) => {
    for (let i = 0; i < 26; i++) {
      const t0 = t + i % 9;
      const g = sp(f, t0, "snap");
      if (g <= 0) continue;
      const x = 40 + hash(k * 97 + i) * (SW - 80), y = BAND - 5 - hash(k * 97 + i + 50) * (T * 0.8 + 6);
      grains.push(<circle key={`${k}-${i}`} cx={x} cy={y - (1 - c01(g)) * 40} r={3.4} fill={WHITE} stroke={UMBER} strokeWidth={1} opacity={c01(g)} />); // lint-ok: PLLA grains, not a callout
    }
  });
  const NX = SW * 0.62, NY = BAND - T / 2;
  // label column (r2): fixed rows in layer order, top to bottom (skin, fibrous layer, scarring in it, fat, nodule), 26 px, no wrap,
  // every row inside the glass with >= 20 px padding in every state (the moving rows of r1 clipped the nodule label at the panel edge)
  const lab = (y: number, text: React.ReactNode, o = 1, color = INK) => (
    <div style={{ position: "absolute", left: 18 + SW + 22, width: LW - 30, top: 70 + y, font: `600 26px/1.1 ${FONT}`, color, opacity: o, whiteSpace: "nowrap" }}>{text}</div>
  );
  return (
    <Panel f={f} s={s} out={out} spring={spring} x={98} y={top} w={PW} h={PH} seed={71}>
      <div style={{ position: "absolute", left: 22, top: 20, right: 22, display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ ...CAPS, whiteSpace: "nowrap" }}>{caps}</span>
        {sessions.map((t, i) => {
          const l = c01(sp(f, t, "snap"));
          return <span key={i} style={{ width: 40, height: 40, borderRadius: 999, font: `600 22px/36px ${FONT}`, textAlign: "center", color: l > 0.5 ? INK : MUTED, border: `2px solid ${l > 0.5 ? INK : SURF}`, opacity: 0.35 + 0.65 * l }}>{i + 1}</span>;
        })}
        <span style={{ marginLeft: "auto", whiteSpace: "nowrap", font: `600 26px/1 ${FONT}`, color: INK, opacity: lt, transform: `translateY(${(1 - lt) * 8}px)` }}>Later</span>
      </div>
      <div style={{ position: "absolute", left: 18, top: 70, width: SW, height: SH, borderRadius: 18, overflow: "hidden", transform: `translateY(${drift(f - s, 1.5, 73, 32)}px)` }}>
        {fl ? <FloraIn fl={fl} w={SW} h={SH} /> : <svg width={SW} height={SH}>
          <rect x={0} y={0} width={SW} height={SH} fill={CREAM} />
          <path d={`${wave(-20, SW + 20, EPI, 80, 6)} L${SW + 20},${DERM} L-20,${DERM} Z`} fill="rgba(191,134,98,.66)" /> {/* // lint-ok: epidermis in the kit sand */}
          <rect x={0} y={DERM} width={SW} height={BAND - DERM} fill="rgba(191,134,98,.30)" /> {/* // lint-ok: dermis in the kit sand */}
          {Array.from({ length: 6 }, (_, i) => <path key={i} d={wave(-20, SW + 20, DERM + 22 + i * 22, 50 + i * 4, 4)} fill="none" stroke="rgba(137,100,79,.30)" strokeWidth={1.5} />)}
          {Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx={30 + i * 54 + (i % 2) * 16} cy={BAND + 40 + (i % 2) * 34} rx={30} ry={24} fill={IVORY} stroke={SURF} strokeWidth={2.4} />)}
          <rect x={0} y={BAND - T} width={SW} height={T} fill="rgba(137,100,79,.55)" /> {/* // lint-ok: the dense fibrous layer, kit accent-2 */}
          {fib}
          {grains}
          <g opacity={nd}>
            <ellipse cx={NX} cy={NY} rx={(78 + 16 * hl + drift(f - halo, 3, 72, 32) * hl) * nd} ry={(50 + 12 * hl) * nd} fill={`rgba(191,134,98,${(0.55 * hl).toFixed(3)})`} />
            <ellipse cx={NX} cy={NY} rx={44 * nd} ry={30 * nd} fill={IVORY} />
            {[0, 1, 2].map((k) => <ellipse key={k} cx={NX} cy={NY} rx={(44 - k * 9) * nd} ry={(30 - k * 7) * nd} fill="none" stroke={UMBER} strokeWidth={2.8 - k * 0.6} />)}
          </g>
          <path d={`M${SW - 34},${BAND} L${SW - 20},${BAND} L${SW - 20},${BAND - T} L${SW - 34},${BAND - T}`} fill="none" stroke={INK} strokeWidth={3} opacity={shown} />
        </svg>}
        <Tag text="Illustration" style={{ right: 12, bottom: 10 }} />
      </div>
      {lab(8, "Skin")}
      {lab(72, <>New fibrous<br />layer</>, shown)}
      {lab(146, "Scarring", sc)}
      {lab(200, "Fat")}
      {lab(254, <>Nodule,<br />inflammation</>, nd)}
    </Panel>
  );
};

// ------------------------------------------------------------------ ContourCompare: diffuse rounding vs volume placed at three points (ink outline, V6 arrows)
type Pt = [number, number];
const HALF: Pt[] = [[100, 10], [150, 10], [178, 50], [180, 105], [182, 140], [176, 170], [165, 195], [150, 228], [125, 250], [100, 252]];
const outline = (p: Pt[]) => {
  const m = (q: Pt): Pt => [200 - q[0], q[1]];
  const L = [...p].reverse().map(m);
  const seg = (a: Pt[]) => `C${a[0]} ${a[1]} ${a[2]}`;
  return `M${p[0]} ${seg(p.slice(1, 4))} ${seg(p.slice(4, 7))} ${seg(p.slice(7, 10))} ${seg(L.slice(1, 4))} ${seg(L.slice(4, 7))} ${seg(L.slice(7, 10))} Z`;
};
const lerpPts = (a: Pt[], b: Pt[], t: number): Pt[] => a.map((q, i) => [q[0] + (b[i][0] - q[0]) * t, q[1] + (b[i][1] - q[1]) * t]);
const ROUND: Pt[] = HALF.map(([x, y], i) => (i >= 3 && i <= 8 ? [100 + (x - 100) * 1.12, y + (i >= 6 ? 5 : 0)] : [x, y]));
const SCULPT: Pt[] = HALF.map(([x, y], i) => (i === 3 ? [192, 100] : i === 4 ? [187, 132] : i === 6 ? [173, 204] : i === 7 ? [157, 232] : i === 9 ? [100, 260] : [x, y]));

// the V6 arrow: tapered shaft (2 -> 8 px), one barb head, drawn tail -> tip
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; p: number }> = ({ x1, y1, x2, y2, p }) => {
  if (p <= 0.01) return null;
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p, L = Math.hypot(ex - x1, ey - y1) || 1;
  const ux = (ex - x1) / L, uy = (ey - y1) / L, nx = -uy, ny = ux, hb = Math.min(13, L * 0.55);
  const bx = ex - ux * hb, by = ey - uy * hb;
  const shaft = `M${x1 + nx * 0.8},${y1 + ny * 0.8} L${bx + nx * 2.6},${by + ny * 2.6} L${bx - nx * 2.6},${by - ny * 2.6} L${x1 - nx * 0.8},${y1 - ny * 0.8} Z`;
  return (
    <g>
      <path d={shaft} fill={ARROW_BLUE} />
      <polygon data-arrowhead points={`${ex},${ey} ${bx + nx * 7.5},${by + ny * 7.5} ${bx - nx * 7.5},${by - ny * 7.5}`} fill={ARROW_BLUE} />
    </g>
  );
};

export const ContourCompare: React.FC<{
  s: number; out: number; spring: SpringName; left: { caps: string; title: string; at: number }; right: { caps: string; title: string; at: number; points: number }; top?: number;
}> = ({ s, out, spring, left, right, top = 1160 }) => {
  const f = useCurrentFrame();
  if (f < s || f > out + 16) return null;
  const PW = 432, PH = 416;
  const face = (kind: "round" | "sculpt", side: { caps: string; title: string; at: number }, x: number, seed: number) => {
    const go = kind === "round" ? side.at + 6 : right.points;
    const t = c01(sp(f, go, "heavy"));
    const pts = lerpPts(HALF, kind === "round" ? ROUND : SCULPT, t);
    const arrows: [number, number, number, number][] = kind === "round"
      ? [[186, 118, 218, 118], [174, 194, 200, 214], [138, 242, 152, 270], [14, 118, -18, 118], [26, 194, 0, 214], [62, 242, 48, 270], [100, 258, 100, 290]]
      : [[226, 74, 196, 98], [204, 238, 178, 210], [100, 296, 100, 266], [-26, 74, 4, 98], [-4, 238, 22, 210]];
    const marks: Pt[] = [[192, 100], [173, 206], [100, 262], [8, 100], [27, 206]];
    return (
      <Panel f={f} s={side.at} out={out} spring={spring} x={x} y={top} w={PW} h={PH} seed={seed}>
        <svg width={PW} height={292} viewBox="-34 -8 268 304" style={{ position: "absolute", left: 0, top: 4 }}>
          <path d={outline(HALF)} fill="none" stroke={MUTED} strokeWidth={2} strokeDasharray="6 6" opacity={0.8} />
          <path d={outline(pts)} fill="rgba(242,239,237,.7)" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          <path d="M62 112 Q76 104 90 112 M110 112 Q124 104 138 112 M100 120 L96 168 L106 170 M80 200 Q100 210 120 200" fill="none" stroke={INK} strokeWidth={2.4} strokeLinecap="round" opacity={0.55} />
          {kind === "sculpt" && marks.map(([cx, cy], i) => {
            const t0 = right.points + 8 + i * 2;
            const q = c01(sp(f, t0, "snap"));
            return (
              <g key={i}>
                <ellipse cx={cx} cy={cy} rx={15 * q} ry={11 * q} fill="rgba(191,134,98,.55)" /> {/* // lint-ok: a placed deposit in the kit sand */}
                <path d={`M${cx - 6.5 * q},${cy - 6.5 * q} L${cx + 6.5 * q},${cy + 6.5 * q} M${cx - 6.5 * q},${cy + 6.5 * q} L${cx + 6.5 * q},${cy - 6.5 * q}`} stroke={INK} strokeWidth={3.2} strokeLinecap="round" />
              </g>
            ); // entry x on a placed deposit
          })}
          {arrows.map(([a, b, c, d], i) => {
            const t0 = go + i * 2;
            return <Arrow key={i} x1={a} y1={b} x2={c} y2={d} p={c01(sp(f, t0, "snap"))} />;
          })}
        </svg>
        <div style={{ position: "absolute", left: 24, top: 300 }}>
          <div style={CAPS}>{side.caps}</div>
          <div style={{ font: `600 36px/1.1 ${FONT}`, marginTop: 10 }}>{side.title}</div>
        </div>
        <Tag text="Illustration" style={{ right: 18, top: 18 }} />
      </Panel>
    );
  };
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {face("round", left, 98, 81)}
      {face("sculpt", right, W - 98 - PW, 87)}
    </div>
  );
};
