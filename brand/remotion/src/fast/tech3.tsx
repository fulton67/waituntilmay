// FAST LANE technical visuals, round 3 (2026-12-04). tech.tsx (round 2) stays as delivered; timelines with "tech": 3 use this file.
// Naim on round 2: "far from the brand identity colour-wise ... circles ... could fit inside the glass structure ... using the blues".
//   - brand blues (#37a9e8 family) carry every accent: chips, counters, fibres, the product-made layer, arrows, placement marks
//     (banned_lint BRAND_BLUE_OK / lint_compositions PAL_BRAND_BLUE_FILES allow them in this file only)
//   - every loupe sits inside a calm glass panel, its label inside the same glass
//   - SessionStack / FiberCompare / ContourCompare rebuilt to read at phone size (labels >= 26 px, layer contrast, bolder marks)
// Generic tissue renders only (no face, no product, no result): brand/edits/flora-anatomy/sculptra (QA.md), tagged "Illustration".
// The one product photo is the clinic's own (brand/intake/product 06286, Juvederm Voluma XC boxes): a real object, not generated.
import React from "react";
import { Freeze, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { chase, drift, sp, type SpringName } from "./spring";
import { FONT, glass, INK, MUTED, W, WHITE } from "./kit";

export const BLUE = "#37a9e8", BLUE_D = "#2f9fe0", TINT = "#cfe9f7", TINT2 = "#9fd6f5";
const SAND = "#bf8662", SURF = "#c3bdbb", CREAM = "#f2efed";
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
  <div style={{ position: "absolute", font: `500 16px/1 ${FONT}`, letterSpacing: "0.13em", textTransform: "uppercase", color: MUTED, ...style }}>{text}</div>
);
// svg text with a white halo so it reads over the drawing
const Lbl: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; o?: number; anchor?: "start" | "middle" | "end" }> = ({ x, y, text, color = INK, size = 26, o = 1, anchor = "start" }) => (
  <text x={x} y={y} textAnchor={anchor} opacity={o} style={{ font: `600 ${size}px ${FONT}`, paintOrder: "stroke", stroke: "rgba(255,255,255,.92)", strokeWidth: 6, strokeLinejoin: "round" }} fill={color}>{text}</text>
);

// ------------------------------------------------------------------ glass panel (the one container every visual sits in)
const Panel: React.FC<{ f: number; s: number; out: number; spring: SpringName; x: number; y: number; w: number; h: number; seed: number; children: React.ReactNode }> = ({ f, s, out, spring, x, y, w, h, seed, children }) => {
  const a = sp(f, s, spring), v = on(f, s, out, spring);
  return <div style={{ ...glass(f, seed, 30), left: x, top: y + (1 - a) * 26 + drift(f - s, 3, seed, 32), width: w, height: h, opacity: v }}>{children}</div>;
};

// ------------------------------------------------------------------ Loupe (a round window on a tissue render), placed inside a Panel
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
  clip?: Clip; zoom?: number; fy?: number; seed?: number; tag?: string; children?: (f: number) => React.ReactNode;
}> = ({ f, s, out, spring, cx, cy, d, src, src2, clip, zoom = 1.55, fy = 0.43, seed = 4, tag = "Illustration", children }) => {
  if (f < s || f > out + 16) return null;
  const a = sp(f, s, spring), v = on(f, s, out, spring);
  const sc = 0.9 + 0.1 * a + drift(f - s, 0.006, seed, 32);
  const push = 1 + 0.035 * c01(sp(f, s, "float")) + drift(f - s, 0.008, seed + 3, 32);
  const iw = d * zoom * push;
  const imgPos: React.CSSProperties = { position: "absolute", width: iw, height: iw, left: (d - iw) / 2, top: d / 2 - fy * iw };
  const k2 = src2 ? c01(sp(f, src2.at, "float")) : 0;
  return (
    <div style={{ position: "absolute", left: cx - d / 2, top: cy - d / 2 + drift(f - s, 2, seed + 9, 32), width: d, height: d, opacity: v, transform: `scale(${sc})` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", overflow: "hidden", background: WHITE, boxShadow: "0 10px 30px rgba(8,12,22,.18)" }}>
        <Img src={staticFile(src)} style={imgPos} />
        {src2 && <Img src={staticFile(src2.src)} style={{ ...imgPos, opacity: k2 }} />}
        {clip && <div style={imgPos}><ClipIn c={clip} size={iw} /></div>}
        {children && <svg width={d} height={d} viewBox={`0 0 ${d} ${d}`} style={{ position: "absolute", inset: 0 }}>{children(f)}</svg>}
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", boxShadow: "inset 0 0 0 3px rgba(55,169,232,.75), inset 0 0 0 6px rgba(255,255,255,.7), inset 0 -18px 40px rgba(8,12,22,.10)" }} />
        {tag && <Tag text={tag} style={{ left: 0, right: 0, top: d * 0.86, textAlign: "center", fontSize: Math.max(12, d * 0.04) }} />}
      </div>
    </div>
  );
};

// a real photo in a rounded window (the clinic's own product shot), slow push so it never sits still
const Photo: React.FC<{ f: number; s: number; out: number; spring: SpringName; x: number; y: number; w: number; h: number; src: string; seed: number }> = ({ f, s, out, spring, x, y, w, h, src, seed }) => {
  if (f < s || f > out + 16) return null;
  const a = sp(f, s, spring), v = on(f, s, out, spring);
  const push = 1.02 + 0.04 * c01(sp(f, s, "float")) + drift(f - s, 0.008, seed, 32);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 26, overflow: "hidden", opacity: v, transform: `scale(${0.9 + 0.1 * a})`, boxShadow: "0 10px 30px rgba(8,12,22,.18)" }}>
      <Img src={staticFile(src)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", transform: `scale(${push})` }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 26, boxShadow: "inset 0 0 0 3px rgba(55,169,232,.75), inset 0 0 0 6px rgba(255,255,255,.6)" }} />
    </div>
  );
};

// ------------------------------------------------------------------ rows lit on his words
export type Row = { text: string; at: number };
const Rows: React.FC<{ f: number; rows: Row[]; size?: number; gap?: number }> = ({ f, rows, size = 34, gap = 18 }) => (
  <div>
    {rows.map((r, i) => {
      const lit = c01(sp(f, r.at, "settle")), pop = sp(f, r.at, "snap");
      return (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, marginTop: i ? gap : 0, opacity: 0.3 + 0.7 * lit, transform: `translateX(${(1 - c01(pop)) * 14}px)` }}>
          <span style={{ flex: "0 0 auto", width: 42, height: 42, borderRadius: 999, border: `2.5px solid ${lit > 0.5 ? BLUE : SURF}`, font: `700 21px/37px ${FONT}`, textAlign: "center", color: lit > 0.5 ? BLUE_D : MUTED }}>{i + 1}</span>
          <span style={{ font: `600 ${size}px/1.15 ${FONT}`, color: INK }}>{r.text}</span>
        </div>
      );
    })}
  </div>
);

// ------------------------------------------------------------------ Mechanism (full-frame cutaway): the loupe inside a glass panel on the cream plate
export const Mechanism: React.FC<{
  s: number; out: number; spring: SpringName; caps: string; title: string; rows: Row[]; still: string; clip: Clip; months?: [number, number][]; monthsNote?: string;
}> = ({ s, out, spring, caps, title, rows, still, clip, months, monthsNote }) => {
  const f = useCurrentFrame();
  if (f < s || f > out + 20) return null;
  const r = 1500 * c01(sp(f, s, spring)) * (1 - c01(sp(f, out, "heavy")));
  const CY = 880, D = 740, PX = 98, PW = W - 196, PY = CY - D / 2 - 34, PH = D + 68;
  const m = months ? chase(f, months, "float") : 0;
  return (
    <div style={{ position: "absolute", inset: 0, clipPath: `circle(${r.toFixed(1)}px at 540px ${CY}px)` }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(70% 50% at ${50 + drift(f - s, 6, 31, 32)}% 40%, ${WHITE} 0%, ${CREAM} 70%)` }} />
      <div style={{ position: "absolute", left: 98, right: 98, top: 262 + drift(f - s, 3, 33, 32) }}>
        <div style={{ ...CAPS, fontSize: 24, color: BLUE_D }}>{caps}</div>
        <div style={{ font: `600 60px/1.05 ${FONT}`, letterSpacing: "-0.015em", color: INK, marginTop: 12 }}>{title}</div>
      </div>
      <Panel f={f} s={s} out={out + 30} spring="heavy" x={PX} y={PY} w={PW} h={PH} seed={41}>
        <Loupe f={f} s={s} out={out + 30} spring="heavy" cx={PW / 2} cy={PH / 2} d={D} src={still} clip={clip} seed={41} tag="" />
        <Tag text="Illustration" style={{ left: 26, top: 24 }} />
        {months && <div style={{ ...glass(f, 43, 999), right: 22, bottom: 22, padding: "14px 22px 12px", opacity: c01(sp(f, s + 6, "settle")) }}>
          <div style={{ ...CAPS, fontSize: 16 }}>{monthsNote ?? "Time"}</div>
          <div style={{ font: `700 44px/1.1 ${FONT}`, marginTop: 6, color: BLUE_D, fontVariantNumeric: "tabular-nums" }}>Month {Math.max(0, m).toFixed(1)}</div>
        </div>}
      </Panel>
      <div style={{ position: "absolute", left: 98, right: 98, top: PY + PH + 46 + drift(f - s, 2, 35, 32) }}><Rows f={f} rows={rows} /></div>
    </div>
  );
};

// ------------------------------------------------------------------ CompareLoupes: two windows in one glass panel (tissue vs tissue, or tissue vs his real product)
type Side = { src: string; src2?: string; label: string; at: number; photo?: boolean };
export const CompareLoupes: React.FC<{ s: number; out: number; spring: SpringName; a: Side; b: Side; top?: number }> = ({ s, out, spring, a, b, top = 1160 }) => {
  const f = useCurrentFrame();
  if (f < s || f > out + 16) return null;
  const PW = W - 196, PH = 420, D = 292, CY = 24 + D / 2, LX = PW * 0.25, RX = PW * 0.75;
  const label = (x: number, t: string, at: number) => (
    <div style={{ position: "absolute", left: x - 210, width: 420, top: CY + D / 2 + 16, textAlign: "center", font: `600 27px/1.15 ${FONT}`, color: INK, opacity: on(f, at, out, "settle") }}>{t}</div>
  );
  const one = (sd: Side, x: number, seed: number, tag: string) => sd.photo
    ? <Photo f={f} s={sd.at} out={out} spring={spring} x={x - D * 0.62} y={CY - D / 2} w={D * 1.24} h={D} src={sd.src} seed={seed} />
    : <Loupe f={f} s={sd.at} out={out} spring={spring} cx={x} cy={CY} d={D} src={sd.src} src2={sd.src2 ? { src: sd.src2, at: sd.at + 20 } : undefined} seed={seed} tag={tag} />;
  return (
    <Panel f={f} s={a.at} out={out} spring={spring} x={98} y={top} w={PW} h={PH} seed={93}>
      {one(a, LX, 91, "Illustration")}
      {one(b, RX, 97, b.photo ? "" : "")}
      {label(LX, a.label, a.at)}
      {label(RX, b.label, b.at)}
      <div style={{ position: "absolute", left: 0, width: PW, top: CY - 22, textAlign: "center", font: `600 36px/1 ${FONT}`, color: BLUE_D, opacity: on(f, b.at, out, "settle") }}>vs</div>
    </Panel>
  );
};

// ------------------------------------------------------------------ FiberCompare: woven vs scar collagen, drawn in tissue (two fibre layers for depth)
const Fibre: React.FC<{ d: string; p: number; w: number; o: number; back?: boolean; tr?: string }> = ({ d, p, w, o, back, tr }) => (
  <g transform={tr} opacity={o}>
    <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} fill="none" stroke={back ? TINT2 : BLUE_D} strokeWidth={w} strokeLinecap="round" />
    {!back && <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} fill="none" stroke="rgba(255,255,255,.75)" strokeWidth={w * 0.28} strokeLinecap="round" transform={`translate(0 ${-w * 0.22})`} />}
  </g>
);
const Tissue: React.FC<{ w: number; h: number; seed: number }> = ({ w, h, seed }) => (
  <>
    <rect x={0} y={0} width={w} height={h} fill="rgba(191,134,98,.20)" />
    {Array.from({ length: 16 }, (_, i) => (
      <ellipse key={i} cx={hash(seed + i) * w} cy={hash(seed + i + 40) * h} rx={9 + hash(seed + i + 80) * 6} ry={5 + hash(seed + i + 90) * 3} fill="rgba(191,134,98,.16)" />
    ))}
  </>
);
const Woven: React.FC<{ f: number; s: number; w: number; h: number }> = ({ f, s, w, h }) => {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < 8; i++) {
    const y = 14 + (i * (h - 28)) / 7, t0 = s + i;
    out.push(<Fibre key={`b${i}`} d={wave(-30, w + 30, y + 9, 30, 8)} p={c01(sp(f, t0, "settle"))} w={3} o={0.7} back tr={`rotate(${i % 2 ? -20 : 20} ${w / 2} ${h / 2})`} />);
  }
  for (let i = 0; i < 9; i++) {
    const y = 18 + (i * (h - 36)) / 8, t0 = s + 4 + i * 2;
    out.push(<Fibre key={`a${i}`} d={wave(-30, w + 30, y, 26 + (i % 3) * 6, 9 + (i % 2) * 5)} p={c01(sp(f, t0, "settle"))} w={6} o={0.95} tr={`rotate(${i % 2 ? 34 : -34} ${w / 2} ${h / 2})`} />);
  }
  return <>{out}</>;
};
const Scar: React.FC<{ f: number; s: number; w: number; h: number }> = ({ f, s, w, h }) => {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < 18; i++) {
    const y = 10 + (i * (h - 20)) / 17, t0 = s + i;
    out.push(<Fibre key={`b${i}`} d={wave(-10, w + 10, y + 5, 70, 1)} p={c01(sp(f, t0, "snap"))} w={3} o={0.7} back />);
  }
  for (let i = 0; i < 14; i++) {
    const y = 14 + (i * (h - 28)) / 13, t0 = s + 3 + i;
    out.push(<Fibre key={`a${i}`} d={wave(-10, w + 10, y, 60, 1.4)} p={c01(sp(f, t0, "snap"))} w={7} o={0.95} />);
  }
  return <>{out}</>;
};
export const FiberCompare: React.FC<{ s: number; out: number; spring: SpringName; left: { caps: string; title: string; at: number }; right: { caps: string; title: string; at: number }; top?: number }> = ({ s, out, spring, left, right, top = 1160 }) => {
  const f = useCurrentFrame();
  if (f < s || f > out + 16) return null;
  const PW = 432, PH = 416, IW = PW - 36, IH = 252;
  const one = (side: typeof left, x: number, kind: "w" | "s", seed: number) => (
    <Panel f={f} s={side.at} out={out} spring={spring} x={x} y={top} w={PW} h={PH} seed={seed}>
      <div style={{ position: "absolute", left: 18, top: 18, width: IW, height: IH, borderRadius: 20, overflow: "hidden", background: CREAM, boxShadow: "inset 0 0 0 3px rgba(55,169,232,.6), inset 0 -16px 36px rgba(8,12,22,.10)" }}>
        <svg width={IW} height={IH} style={{ transform: `translate(${drift(f - s, 4, seed + 1, 32)}px, ${drift(f - s, 3, seed + 2, 32)}px) scale(1.06)` }}>
          <Tissue w={IW} h={IH} seed={seed} />
          {kind === "w" ? <Woven f={f} s={side.at + 4} w={IW} h={IH} /> : <Scar f={f} s={side.at + 4} w={IW} h={IH} />}
        </svg>
        <Tag text="Illustration" style={{ right: 14, bottom: 12, color: INK, opacity: 0.6 }} />
      </div>
      <div style={{ position: "absolute", left: 24, top: IH + 36 }}>
        <div style={{ ...CAPS, color: BLUE_D }}>{side.caps}</div>
        <div style={{ font: `600 38px/1.1 ${FONT}`, marginTop: 10 }}>{side.title}</div>
      </div>
    </Panel>
  );
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {one(left, 98, "w", 51)}
      {one(right, W - 98 - PW, "s", 57)}
    </div>
  );
};

// ------------------------------------------------------------------ RiskRows: loupe + rows in one glass panel, a nodule drawn on its word
export const RiskRows: React.FC<{ s: number; out: number; spring: SpringName; still: string; caps: string; rows: Row[]; nodule: number; top?: number }> = ({ s, out, spring, still, caps, rows, nodule, top = 1160 }) => {
  const f = useCurrentFrame();
  if (f < s || f > out + 16) return null;
  const PW = W - 196, PH = 416, D = 340;
  const n = c01(sp(f, nodule, "heavy"));
  return (
    <Panel f={f} s={s} out={out} spring={spring} x={98} y={top} w={PW} h={PH} seed={67}>
      <Loupe f={f} s={s} out={out} spring={spring} cx={24 + D / 2} cy={PH / 2} d={D} src={still} seed={61}>
        {(ff) => {
          const rx = 46 * n + drift(ff - nodule, 1.5, 62, 32) * n, ry = 30 * n;
          const cx = D * 0.56, cy = D * 0.6;
          return (
            <g opacity={n}>
              <ellipse cx={cx} cy={cy} rx={rx + 22 * n} ry={ry + 16 * n} fill="rgba(191,134,98,.30)" />
              <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="rgba(159,214,245,.55)" />
              {[0, 1, 2].map((k) => <ellipse key={k} cx={cx} cy={cy} rx={rx - k * 7} ry={ry - k * 5} fill="none" stroke={BLUE_D} strokeWidth={3.4 - k * 0.7} />)}
              {Array.from({ length: 14 }, (_, i) => {
                const g = c01(sp(ff, nodule + 6 + i, "snap"));
                return <circle key={i} cx={cx + (hash(i * 2 + 1) - 0.5) * rx * 1.3} cy={cy + (hash(i * 2 + 2) - 0.5) * ry * 1.2} r={3.4 * g} fill={WHITE} stroke={BLUE_D} strokeWidth={1} />; // lint-ok: PLLA grains inside the nodule, not a callout
              })}
            </g>
          );
        }}
      </Loupe>
      <div style={{ position: "absolute", left: D + 56, top: 30, right: 20 }}>
        <div style={{ ...CAPS, color: BLUE_D, marginBottom: 22 }}>{caps}</div>
        <Rows f={f} rows={rows} size={31} gap={18} />
      </div>
    </Panel>
  );
};

// ------------------------------------------------------------------ SessionStack: a cross-section over repeated sessions, labelled in place
export const SessionStack: React.FC<{
  s: number; out: number; spring: SpringName; caps: string; sessions: number[]; scar: number; nodule: number; halo: number; later: number; top?: number;
}> = ({ s, out, spring, caps, sessions, scar, nodule, halo, later, top = 1156 }) => {
  const f = useCurrentFrame();
  if (f < s || f > out + 16) return null;
  const PW = W - 196, PH = 430, SW = PW - 36, SH = PH - 70 - 18;
  const EPI = 22, DERM = 66, BAND = 228; // layer tops
  const T = chase(f, [[0, 0], ...sessions.map((t, i): [number, number] => [t + 10, 26 + 24 * i])], "heavy"); // the product-made fibrous layer, px
  const sc = c01(sp(f, scar, "heavy"));
  const nd = c01(sp(f, nodule, "heavy")), hl = c01(sp(f, halo, "float")), lt = c01(sp(f, later, "settle"));
  const shown = c01(sp(f, sessions[0] + 10, "settle"));
  const fib: React.ReactNode[] = [];
  const nF = 6 + Math.round(6 * sc);
  for (let i = 0; i < nF; i++) {
    const y = BAND - T * (i + 0.5) / nF;
    fib.push(<path key={i} d={wave(-10, SW + 10, y, 34 + 30 * sc, 6 * (1 - sc) + 0.8)} fill="none" stroke={BLUE_D} strokeWidth={2.4 + 0.8 * sc} opacity={0.75 + 0.2 * sc} />);
  }
  const grains: React.ReactNode[] = [];
  sessions.forEach((t, k) => {
    for (let i = 0; i < 26; i++) {
      const t0 = t + i % 9;
      const g = sp(f, t0, "snap");
      if (g <= 0) continue;
      const x = 150 + hash(k * 97 + i) * (SW - 190), y = BAND - 5 - hash(k * 97 + i + 50) * (T * 0.8 + 6);
      grains.push(<circle key={`${k}-${i}`} cx={x} cy={y - (1 - c01(g)) * 40} r={3.6} fill={WHITE} stroke={BLUE_D} strokeWidth={1.2} opacity={c01(g)} />); // lint-ok: PLLA grains, not a callout
    }
  });
  const NX = SW * 0.64, NY = BAND - T / 2;
  return (
    <Panel f={f} s={s} out={out} spring={spring} x={98} y={top} w={PW} h={PH} seed={71}>
      <div style={{ position: "absolute", left: 22, top: 20, right: 22, display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ ...CAPS, color: BLUE_D, whiteSpace: "nowrap" }}>{caps}</span>
        {sessions.map((t, i) => {
          const l = c01(sp(f, t, "snap"));
          return <span key={i} style={{ padding: "7px 13px 6px", borderRadius: 999, font: `700 26px/1 ${FONT}`, color: l > 0.5 ? BLUE_D : MUTED, whiteSpace: "nowrap", border: `2.5px solid ${l > 0.5 ? BLUE : SURF}`, opacity: 0.35 + 0.65 * l }}>{i + 1}</span>;
        })}
        <span style={{ marginLeft: "auto", whiteSpace: "nowrap", font: `700 26px/1 ${FONT}`, color: BLUE_D, opacity: lt, transform: `translateY(${(1 - lt) * 8}px)` }}>Later</span>
      </div>
      <svg width={SW} height={SH} style={{ position: "absolute", left: 18, top: 70, borderRadius: 18, overflow: "hidden", transform: `translateY(${drift(f - s, 1.5, 73, 32)}px)` }}>
        <rect x={0} y={0} width={SW} height={SH} fill={CREAM} />
        <path d={`${wave(-20, SW + 20, EPI, 80, 6)} L${SW + 20},${DERM} L-20,${DERM} Z`} fill="rgba(191,134,98,.62)" />
        <rect x={0} y={DERM} width={SW} height={BAND - DERM} fill="rgba(191,134,98,.24)" />
        {Array.from({ length: 6 }, (_, i) => <path key={i} d={wave(-20, SW + 20, DERM + 22 + i * 22, 50 + i * 4, 4)} fill="none" stroke="rgba(191,134,98,.30)" strokeWidth={1.5} />)}
        {Array.from({ length: 16 }, (_, i) => <ellipse key={i} cx={30 + i * 54 + (i % 2) * 16} cy={BAND + 40 + (i % 2) * 34} rx={30} ry={24} fill={WHITE} stroke={SURF} strokeWidth={2.4} />)}
        <rect x={0} y={BAND - T} width={SW} height={T} fill="rgba(207,233,247,.92)" />
        {fib}
        {grains}
        <g opacity={nd}>
          <ellipse cx={NX} cy={NY} rx={(78 + 16 * hl + drift(f - halo, 3, 72, 32) * hl) * nd} ry={(50 + 12 * hl) * nd} fill={`rgba(191,134,98,${0.45 * hl})`} />
          <ellipse cx={NX} cy={NY} rx={44 * nd} ry={30 * nd} fill="rgba(159,214,245,.85)" />
          {[0, 1, 2].map((k) => <ellipse key={k} cx={NX} cy={NY} rx={(44 - k * 9) * nd} ry={(30 - k * 7) * nd} fill="none" stroke={BLUE_D} strokeWidth={3.6 - k * 0.8} />)}
        </g>
        <g opacity={shown}>
          <path d={`M${SW - 34},${BAND} L${SW - 20},${BAND} L${SW - 20},${BAND - T} L${SW - 34},${BAND - T}`} fill="none" stroke={INK} strokeWidth={3} />
        </g>
        <Lbl x={16} y={52} text="Skin" />
        <Lbl x={16} y={BAND - T / 2 + 9} text="New fibrous layer" color={BLUE_D} o={shown} />
        <Lbl x={16} y={BAND + 64} text="Fat" />
        <Lbl x={SW * 0.3} y={BAND - T - 14} text="Scarring" color={INK} o={sc} anchor="middle" />
        <Lbl x={NX + 58} y={NY - 26} text="Nodule" color={BLUE_D} o={nd} />
        <Lbl x={NX + 92} y={NY + 62} text="Inflammation" color="#89644f" o={hl} />
        <Lbl x={SW - 12} y={SH - 12} text="ILLUSTRATION" color={MUTED} size={15} anchor="end" />
      </svg>
    </Panel>
  );
};

// ------------------------------------------------------------------ ContourCompare: diffuse rounding vs volume placed at three points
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

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; p: number }> = ({ x1, y1, x2, y2, p }) => {
  if (p <= 0.01) return null;
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p, L = Math.hypot(ex - x1, ey - y1) || 1;
  const ux = (ex - x1) / L, uy = (ey - y1) / L, nx = -uy, ny = ux, hb = Math.min(15, L * 0.55);
  const bx = ex - ux * hb, by = ey - uy * hb;
  const shaft = `M${x1 + nx * 1},${y1 + ny * 1} L${bx + nx * 3.4},${by + ny * 3.4} L${bx - nx * 3.4},${by - ny * 3.4} L${x1 - nx * 1},${y1 - ny * 1} Z`;
  return (
    <g>
      <path d={shaft} fill={BLUE_D} />
      <polygon data-arrowhead points={`${ex},${ey} ${bx + nx * 8.5},${by + ny * 8.5} ${bx - nx * 8.5},${by - ny * 8.5}`} fill={BLUE_D} />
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
          <path d={outline(HALF)} fill="none" stroke={MUTED} strokeWidth={2.2} strokeDasharray="6 6" opacity={0.85} />
          <path d={outline(pts)} fill="rgba(207,233,247,.55)" stroke={BLUE_D} strokeWidth={5} strokeLinejoin="round" />
          <path d="M62 112 Q76 104 90 112 M110 112 Q124 104 138 112 M100 120 L96 168 L106 170 M80 200 Q100 210 120 200" fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" opacity={0.6} />
          {kind === "sculpt" && marks.map(([cx, cy], i) => {
            const t0 = right.points + 8 + i * 2;
            const q = c01(sp(f, t0, "snap"));
            return (
              <g key={i}>
                <ellipse cx={cx} cy={cy} rx={16 * q} ry={12 * q} fill="rgba(159,214,245,.8)" />
                <path d={`M${cx - 7 * q},${cy - 7 * q} L${cx + 7 * q},${cy + 7 * q} M${cx - 7 * q},${cy + 7 * q} L${cx + 7 * q},${cy - 7 * q}`} stroke={INK} strokeWidth={3.4} strokeLinecap="round" />
              </g>
            ); // entry x on a placed deposit
          })}
          {arrows.map(([a, b, c, d], i) => {
            const t0 = go + i * 2;
            return <Arrow key={i} x1={a} y1={b} x2={c} y2={d} p={c01(sp(f, t0, "snap"))} />;
          })}
        </svg>
        <div style={{ position: "absolute", left: 24, top: 300 }}>
          <div style={{ ...CAPS, color: BLUE_D }}>{side.caps}</div>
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
