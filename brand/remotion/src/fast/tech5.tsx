// FAST LANE technical visuals, round 5 (2026-12-04): "tech": 5. tech.tsx / tech3.tsx / tech4.tsx stay as delivered.
// Naim on round 4: "kind of a boring video" (every beat = glass plate + circle + text rows); "I don't actually see scarring";
// the text under the visuals could be other images; big motion for what needs visualising, small animation on the details.
// research/ostad/fast/reels/sculptra-product-talk-t9/BEATS.md: six layout families, never twice in a row:
//   Split5    two tall windows side by side (materials; face shapes)
//   Takeover5 full-frame on the cream room, the render big, short labels pinned on it with V6 arrows
//   Hero5     one big image over his chest, pushing in, an arrow drawn onto the thing (the scar pucker)
//   Strip5    a row of image tiles lit on his words (risks), the HA tile sliding over on "not with hyaluronic acid"
//   Dive5     full-frame skin with injection pulses per session -> through the surface into the cross-section -> docks into
//             his chest band, annotated on the render (thickness bracket, scar arrow, nodule pulse, "Later")
// The v6b look stays (STANDARD_v6b.md): the Ro glass (glass4), ink type, tissue colours; brand blue only on arrows and in the frost light.
// Renders are generic tissue / generic illustration (Krea, QA'd); untagged since 5d.
import React from "react";
import { Freeze, Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { chase, drift, sp, type SpringName } from "./spring";
import { FONT, INK, MUTED, W, WHITE } from "./kit";
import { glass4 } from "./tech4";

const ARROW_BLUE = "#37a9e8"; // banned-lint: allow BLUE the V6 arrow system (ExoMind v6 / devices/Arrow.tsx): arrows only
const CREAM = "#f2efed", IVORY = "#faf8f5", PAPER = "#fbfaf9";
const c01 = (v: number) => Math.max(0, Math.min(1, v));
const on = (f: number, s: number, out: number, spring: SpringName) => c01(sp(f, s, spring)) * (1 - c01(sp(f, out, "snap")));
const CAPS: React.CSSProperties = { font: `500 19px/1.2 ${FONT}`, letterSpacing: "0.13em", textTransform: "uppercase", color: MUTED };
// 5d: no "Illustration" tag on any visual (Naim)
export const Tag: React.FC<{ text: string; style?: React.CSSProperties }> = ({ text, style }) => (
  <div style={{ position: "absolute", font: `500 15px/1 ${FONT}`, letterSpacing: "0.13em", textTransform: "uppercase", color: MUTED, ...style }}>{text}</div>
);

// ------------------------------------------------------------------ media: a still (optionally crossfading to a second one) or a clip on a frame map,
// placed in a window by image coordinates: the image (square) is drawn at size S = w / span, with image point (cx, cy) at the window centre.
export type Med = {
  img?: string; img2?: { src: string; at: number };
  steps?: { src: string; at: number }[]; // 5d: stills stacked over img, each snapping in at its frame (a clear step per session)
  clip?: { src: string; n: number; map: [number, number][] }; // [comp frame, clip frame] keys, chased on the float spring
  span?: number; cx?: number; cy?: number;
};
const geo = (m: Med, w: number, h: number) => {
  const span = m.span ?? 0.86, cx = m.cx ?? 0.5, cy = m.cy ?? 0.5;
  const S = Math.max(w / span, h);
  return { S, left: w / 2 - cx * S, top: h / 2 - cy * S };
};
const MedIn: React.FC<{ m: Med; w: number; h: number }> = ({ m, w, h }) => {
  const f = useCurrentFrame();
  const { S, left, top } = geo(m, w, h);
  const st: React.CSSProperties = { position: "absolute", left, top, width: S, height: S };
  if (m.clip) {
    const c = Math.round(Math.max(0, Math.min(m.clip.n - 1, chase(f, m.clip.map, "float"))));
    return <div style={st}><Freeze frame={c}><OffthreadVideo src={staticFile(m.clip.src)} muted toneMapped={false} style={{ width: S, height: S }} /></Freeze></div>;
  }
  const k2 = m.img2 ? c01(sp(f, m.img2.at, "float")) : 0;
  return (
    <>
      {m.img && <Img src={staticFile(m.img)} style={st} />}
      {m.img2 && <Img src={staticFile(m.img2.src)} style={{ ...st, opacity: k2 }} />}
      {(m.steps ?? []).map((q, i) => f >= q.at - 1 && <Img key={i} src={staticFile(q.src)} style={{ ...st, opacity: c01(sp(f, q.at, "snap")) }} />)}
    </>
  );
};
/** image point (u, v) -> window px */
const at = (m: Med, w: number, h: number, u: number, v: number): [number, number] => {
  const g = geo(m, w, h);
  return [g.left + u * g.S, g.top + v * g.S];
};

// ------------------------------------------------------------------ the V6 arrow (tapered 2 -> 8 px, one barb head), drawn tail -> tip on its spring
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; p: number; k?: number }> = ({ x1, y1, x2, y2, p, k = 1 }) => {
  if (p <= 0.01) return null;
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p, L = Math.hypot(ex - x1, ey - y1) || 1;
  const ux = (ex - x1) / L, uy = (ey - y1) / L, nx = -uy, ny = ux, hb = Math.min(18 * k, L * 0.55);
  const bx = ex - ux * hb, by = ey - uy * hb;
  const shaft = `M${x1 + nx * k},${y1 + ny * k} L${bx + nx * 3.4 * k},${by + ny * 3.4 * k} L${bx - nx * 3.4 * k},${by - ny * 3.4 * k} L${x1 - nx * k},${y1 - ny * k} Z`;
  return (
    <g>
      <path d={shaft} fill={ARROW_BLUE} />
      <polygon data-arrowhead points={`${ex},${ey} ${bx + nx * 10 * k},${by + ny * 10 * k} ${bx - nx * 10 * k},${by - ny * 10 * k}`} fill={ARROW_BLUE} />
    </g>
  );
};

// ------------------------------------------------------------------ a short label on glass, pinned on the image by a V6 arrow (label at lx, ly in window px;
// target at image point u, v); the label pops on the snap spring, the arrow draws on after it
// 5d (Naim: "I'm confused about what the arrows are pointing to"): the label sits right next to its target (dx, dy from the target, window px; lx/ly
// absolute still accepted); the arrow leaves the label's nearest edge and stops on the target, short; ring = a thin ring drawn on the target itself
// (radius px); arrow: false = the ring alone marks it
export type Mark = { text: string; u: number; v: number; lx?: number; ly?: number; dx?: number; dy?: number; at: number; until?: number; ring?: number; arrow?: boolean };
const markGeo = (k: Mark, tx: number, ty: number, size: number) => {
  const lx = k.lx ?? tx + (k.dx ?? 0), ly = k.ly ?? ty + (k.dy ?? 0);
  const hw = k.text.length * size * 0.29 + 22, hh = size * 0.55 + 10; // glass chip half extents (padding 20 / 10)
  const dx = tx - lx, dy = ty - ly, t = Math.min(hw / (Math.abs(dx) || 1e-6), hh / (Math.abs(dy) || 1e-6));
  const L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const sx = lx + dx * Math.min(1, t) + ux * 6, sy = ly + dy * Math.min(1, t) + uy * 6;
  const stop = (k.ring ?? 0) + 8, ex = tx - ux * stop, ey = ty - uy * stop;
  const show = k.arrow !== false && t < 1 && Math.hypot(ex - sx, ey - sy) > 14;
  return { lx, ly, sx, sy, ex, ey, show };
};
const Marks: React.FC<{ f: number; m: Med; w: number; h: number; marks: Mark[]; out: number; size?: number }> = ({ f, m, w, h, marks, out, size = 28 }) => (
  <>
    <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {marks.map((k, i) => {
        const [tx, ty] = at(m, w, h, k.u, k.v);
        const g = markGeo(k, tx, ty, size), vis = on(f, k.at + 3, k.until ?? out, "settle"), p = c01(sp(f, k.at + 3, "settle"));
        return (
          <g key={i} opacity={vis}>
            {k.ring && <><circle cx={tx} cy={ty} r={k.ring * (0.8 + 0.2 * p)} fill="none" stroke={WHITE} strokeWidth={7} opacity={0.9 * p} />
              <circle cx={tx} cy={ty} r={k.ring * (0.8 + 0.2 * p)} fill="none" stroke={ARROW_BLUE} strokeWidth={3.5} opacity={p} /></>}
            {g.show && <Arrow x1={g.sx} y1={g.sy} x2={g.ex} y2={g.ey} p={p} k={size / 28} />}
          </g>
        );
      })}
    </svg>
    {marks.map((k, i) => {
      const [tx, ty] = at(m, w, h, k.u, k.v);
      const g = markGeo(k, tx, ty, size), pop = sp(f, k.at, "snap"), vis = on(f, k.at, k.until ?? out, "settle");
      return (
        <div key={i} style={{ ...glass4(f, 200 + i * 7, 999), left: g.lx, top: g.ly, transform: `translate(-50%, -50%) scale(${0.86 + 0.14 * pop}) translateY(${drift(f - k.at, 2, 210 + i, 32)}px)`, padding: "10px 20px 9px", whiteSpace: "nowrap", font: `600 ${size}px/1.1 ${FONT}`, color: INK, opacity: vis }}>
          {k.text}
        </div>
      );
    })}
  </>
);

// a ring that expands and fades once from `at` (pulse on a nodule / an injection point)
const Pulse: React.FC<{ f: number; x: number; y: number; at: number; r?: number; color?: string }> = ({ f, x, y, at: a, r = 60, color = WHITE }) => {
  if (f < a) return null;
  const g = c01(sp(f, a, "float")), fade = 1 - c01(sp(f, a + 10, "float"));
  return (
    <g opacity={fade}>
      <circle cx={x} cy={y} r={8 + r * g} fill="none" stroke={color} strokeWidth={6} opacity={0.95} />
      <circle cx={x} cy={y} r={8 + r * g} fill="none" stroke={INK} strokeWidth={1.5} opacity={0.35} />
      <circle cx={x} cy={y} r={6 * (1 - g) + 3} fill={color} opacity={0.9} />
    </g>
  );
};

// ------------------------------------------------------------------ Split5: two tall windows side by side, each its own glass card; the label under the image
export type SplitSide = { med: Med; caps?: string; label: string; at: number; arrows?: { u1: number; v1: number; u2: number; v2: number; at: number }[]; tag?: string;
  // 5d faces: contour = the starting face outline (dashed) the volume swells past, with short outward arrows at its edge;
  // points = precise placement points (a small ring + dot; n = a number badge), legend = the numbers' names on one glass chip
  contour?: { pts: [number, number][]; at: number; outs?: { u1: number; v1: number; u2: number; v2: number; at: number }[] };
  points?: { u: number; v: number; n?: number; at: number }[]; legend?: { text: string; at: number } };
export const Split5: React.FC<{ s: number; out: number; spring: SpringName; a: SplitSide; b: SplitSide; top?: number; h?: number; vs?: boolean; room?: boolean }> = ({ s, out, spring, a, b, top = 1156, h = 430, vs = true, room = false }) => {
  const f = useCurrentFrame();
  if (f < s || f > out + 16) return null;
  const wipe = room ? 1500 * c01(sp(f, s, spring)) * (1 - c01(sp(f, out, "heavy"))) : 0; // room = full frame on the cream room (a takeover split)
  const PW = 432, IW = PW - 24, IH = h - 24 - (a.caps || b.caps ? 92 : 64);
  const one = (sd: SplitSide, x: number, seed: number) => {
    const rise = sp(f, sd.at, spring), v = on(f, sd.at, out, spring);
    const push = 1 + 0.06 * c01(sp(f, sd.at, "float")) + drift(f - sd.at, sd.contour || sd.points ? 0.02 : 0.01, seed, 32);
    return (
      <div style={{ ...glass4(f, seed, 30), left: x, top: top + (1 - rise) * 40 + drift(f - s, 3, seed + 1, 32), width: PW, height: h, opacity: v }}>
        <div style={{ position: "absolute", left: 12, top: 12, width: IW, height: IH, borderRadius: 22, overflow: "hidden", background: PAPER, boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,.9)" }}>
          <div style={{ position: "absolute", inset: 0, transform: `scale(${push})` }}>
            <MedIn m={sd.med} w={IW} h={IH} />
            {sd.arrows && <svg width={IW} height={IH} style={{ position: "absolute", inset: 0 }}>
              {sd.arrows.map((r, i) => {
                const [x1, y1] = at(sd.med, IW, IH, r.u1, r.v1), [x2, y2] = at(sd.med, IW, IH, r.u2, r.v2);
                return <Arrow key={i} x1={x1} y1={y1} x2={x2} y2={y2} p={c01(sp(f, r.at, "snap"))} k={0.8} />;
              })}
            </svg>}
            {sd.contour && (() => {
              const c = sd.contour, g = c01(sp(f, c.at, "settle"));
              const d = c.pts.map(([u, v], i) => { const [x, y] = at(sd.med, IW, IH, u, v); return `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`; }).join(" ");
              return <svg width={IW} height={IH} style={{ position: "absolute", inset: 0 }}>
                <path d={d} fill="none" stroke={WHITE} strokeWidth={5} strokeLinejoin="round" opacity={0.8 * g} />
                <path d={d} fill="none" stroke={INK} strokeWidth={2.5} strokeDasharray="9 7" strokeDashoffset={(-(f - c.at) * 0.8).toFixed(1)} strokeLinejoin="round" opacity={0.85 * g} />
                {(c.outs ?? []).map((r, i) => { const [x1, y1] = at(sd.med, IW, IH, r.u1, r.v1), [x2, y2] = at(sd.med, IW, IH, r.u2, r.v2);
                  // the volume keeps pushing outward: each arrow breathes along its own direction
                  const L = Math.hypot(x2 - x1, y2 - y1) || 1, b = 7 + drift(f - r.at, 7, 350 + i, 24);
                  return <Arrow key={i} x1={x1} y1={y1} x2={x2 + ((x2 - x1) / L) * b} y2={y2 + ((y2 - y1) / L) * b} p={c01(sp(f, r.at, "settle"))} k={0.62} />; })}
              </svg>;
            })()}
            {sd.points && <svg width={IW} height={IH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              {sd.points.map((q, i) => {
                const [x, y] = at(sd.med, IW, IH, q.u, q.v), g = c01(sp(f, q.at, "snap"));
                return <g key={i} opacity={g}>
                  <circle cx={x} cy={y} r={15 * (0.7 + 0.3 * g)} fill="none" stroke={WHITE} strokeWidth={4} />
                  <circle cx={x} cy={y} r={15 * (0.7 + 0.3 * g)} fill="none" stroke={ARROW_BLUE} strokeWidth={2} />
                  <circle cx={x} cy={y} r={4} fill={ARROW_BLUE} />
                </g>;
              })}
            </svg>}
            {sd.points && sd.points.filter((q) => q.n).map((q, i) => {
              const [x, y] = at(sd.med, IW, IH, q.u, q.v), g = c01(sp(f, q.at + 2, "snap"));
              return <div key={`n${i}`} style={{ ...glass4(f, 330 + i, 999), left: x - 50, top: y - 16, width: 30, height: 30, padding: 0, font: `700 18px/30px ${FONT}`, textAlign: "center", color: INK, opacity: g, transform: `scale(${0.8 + 0.2 * g})` }}>{q.n}</div>;
            })}
          </div>
          {sd.legend && <div style={{ ...glass4(f, 340, 999), left: 12, right: 12, bottom: 12, padding: "9px 12px 8px", font: `600 19px/1.2 ${FONT}`, color: INK, textAlign: "center", whiteSpace: "nowrap", opacity: c01(sp(f, sd.legend.at, "settle")) }}>{sd.legend.text}</div>}
        </div>
        <div style={{ position: "absolute", left: 22, right: 18, top: IH + 26 }}>
          {sd.caps && <div style={{ ...CAPS, marginBottom: 8 }}>{sd.caps}</div>}
          <div style={{ font: `600 30px/1.1 ${FONT}`, color: INK, opacity: c01(sp(f, sd.at + 4, "settle")) }}>{sd.label}</div>
        </div>
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", inset: 0, clipPath: room ? `inset(${(1156 * c01(sp(f, out, "snap"))).toFixed(1)}px 0 0 0)` : undefined, opacity: room ? 1 - c01(sp(f, out + 2, "snap")) : 1 }}>
    <div style={{ position: "absolute", inset: 0, clipPath: room ? `circle(${wipe.toFixed(1)}px at 540px ${(top + h / 2 + (1371 - top - h / 2) * c01(sp(f, out, "heavy"))).toFixed(1)}px)` : undefined }}>
      {room && <div style={{ position: "absolute", inset: 0, background: `radial-gradient(70% 50% at ${50 + drift(f - s, 6, 309, 32)}% 40%, ${IVORY} 0%, ${CREAM} 70%)` }} />}
      {one(a, 98, 301)}
      {one(b, W - 98 - PW, 307)}
      {vs && <div style={{ position: "absolute", left: 0, width: W, top: top + (h - 60) / 2 - 30, textAlign: "center", font: `500 30px/1 ${FONT}`, color: room ? MUTED : WHITE, textShadow: room ? undefined : "0 2px 10px rgba(0,0,0,.45)", opacity: on(f, b.at, out, "settle") }}>vs</div>}
    </div>
    </div>
  );
};

// ------------------------------------------------------------------ Takeover5: full frame on the cream room (circle wipe from the image centre); the render big;
// short labels pinned on it; an optional month counter on glass
export const Takeover5: React.FC<{
  s: number; out: number; spring: SpringName; caps: string; title: string; med: Med; marks: Mark[]; months?: [number, number][]; monthsNote?: string; box?: { top: number; h: number };
}> = ({ s, out, spring, caps, title, med, marks, months, monthsNote, box = { top: 452, h: 1010 } }) => {
  const f = useCurrentFrame();
  if (f < s || f > out + 20) return null;
  const r = 1500 * c01(sp(f, s, spring)) * (1 - c01(sp(f, out, "heavy")));
  const BW = W - 196, BH = box.h, CY = box.top + BH / 2;
  // the exit collapses into his chest band (where the next panel lands), never onto his face
  const WY = CY + (1371 - CY) * c01(sp(f, out, "heavy"));
  const push = 1 + 0.07 * c01(sp(f, s, "float")) + drift(f - s, 0.01, 401, 32);
  const m = months ? chase(f, months, "float") : 0;
  const drop = 1156 * c01(sp(f, out, "snap")); // ...and its top edge drops to the chest band fast, so the closing circle never sits on his face
  return (
    <div style={{ position: "absolute", inset: 0, clipPath: `inset(${drop.toFixed(1)}px 0 0 0)` }}>
    <div style={{ position: "absolute", inset: 0, clipPath: `circle(${r.toFixed(1)}px at 540px ${WY.toFixed(1)}px)` }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(70% 50% at ${50 + drift(f - s, 6, 402, 32)}% 40%, ${IVORY} 0%, ${CREAM} 70%)` }} />
      <div style={{ position: "absolute", left: 98, right: 98, top: 262 + drift(f - s, 3, 403, 32) }}>
        <div style={{ ...CAPS, fontSize: 24 }}>{caps}</div>
        <div style={{ font: `600 60px/1.05 ${FONT}`, letterSpacing: "-0.015em", color: INK, marginTop: 12 }}>{title}</div>
      </div>
      <div style={{ ...glass4(f, 404, 34), left: 98, top: box.top + drift(f - s, 2, 405, 32), width: BW, height: BH }}>
        <div style={{ position: "absolute", inset: 14, borderRadius: 24, overflow: "hidden", background: PAPER }}>
          <div style={{ position: "absolute", inset: 0, transform: `scale(${push})` }}>
            <MedIn m={med} w={BW - 28} h={BH - 28} />
            <Marks f={f} m={med} w={BW - 28} h={BH - 28} marks={marks} out={out} size={30} />
          </div>
        </div>
        {months && <div style={{ ...glass4(f, 406, 999), right: 30, bottom: 30, padding: "14px 22px 12px", opacity: c01(sp(f, s + 6, "settle")) }}>
          <div style={{ ...CAPS, fontSize: 16 }}>{monthsNote ?? "Time"}</div>
          <div style={{ font: `600 44px/1.1 ${FONT}`, marginTop: 6, color: INK, fontVariantNumeric: "tabular-nums" }}>Month {Math.max(0, m).toFixed(1)}</div>
        </div>}
      </div>
    </div>
    </div>
  );
};

// ------------------------------------------------------------------ Hero5: one big image across his chest band, pushing in on the float spring towards
// a focus point; marks drawn onto the render; an optional bracket measuring a band
export const Hero5: React.FC<{
  s: number; out: number; spring: SpringName; med: Med; marks: Mark[]; focus?: { u: number; v: number }; bracket?: { u: number; v0: number; v1: number; at: number }; top?: number; h?: number;
}> = ({ s, out, spring, med, marks, focus = { u: 0.5, v: 0.5 }, bracket, top = 1156, h = 430 }) => {
  const f = useCurrentFrame();
  if (f < s || f > out + 16) return null;
  const PW = W - 196, IW = PW - 24, IH = h - 24;
  const rise = sp(f, s, spring), v = on(f, s, out, spring);
  const push = 1 + 0.16 * c01(sp(f, s + 4, "float")) + drift(f - s, 0.008, 501, 32);
  const [fx, fy] = at(med, IW, IH, focus.u, focus.v);
  return (
    <div style={{ ...glass4(f, 502, 30), left: 98, top: top + (1 - rise) * 60, width: PW, height: h, opacity: v, transform: `scale(${0.94 + 0.06 * rise})` }}>
      <div style={{ position: "absolute", left: 12, top: 12, width: IW, height: IH, borderRadius: 22, overflow: "hidden", background: PAPER }}>
        <div style={{ position: "absolute", inset: 0, transformOrigin: `${fx}px ${fy}px`, transform: `scale(${push})` }}>
          <MedIn m={med} w={IW} h={IH} />
          {bracket && (() => {
            const [bx, y0] = at(med, IW, IH, bracket.u, bracket.v0), [, y1] = at(med, IW, IH, bracket.u, bracket.v1);
            const g = c01(sp(f, bracket.at, "heavy")), ym = (y0 + y1) / 2, a = ym - (ym - y0) * g, b = ym + (y1 - ym) * g;
            return <svg width={IW} height={IH} style={{ position: "absolute", inset: 0 }}><path d={`M${bx - 16},${a} L${bx},${a} L${bx},${b} L${bx - 16},${b}`} fill="none" stroke={INK} strokeWidth={3.5} opacity={g} /></svg>;
          })()}
        </div>
        <div style={{ position: "absolute", inset: 0 }}><Marks f={f} m={{ ...med }} w={IW} h={IH} marks={marks.map((k) => ({ ...k, ...shiftPush(med, IW, IH, k, fx, fy, push) }))} out={out} /></div>
      </div>
    </div>
  );
};
// marks sit outside the pushed layer (labels keep their size); their targets follow the push: map the pushed point back to image space
const shiftPush = (m: Med, w: number, h: number, k: Mark, fx: number, fy: number, push: number) => {
  const [tx, ty] = at(m, w, h, k.u, k.v);
  const px = fx + (tx - fx) * push, py = fy + (ty - fy) * push;
  const g = geo(m, w, h);
  return { u: (px - g.left) / g.S, v: (py - g.top) / g.S };
};

// ------------------------------------------------------------------ Strip5: a row of image tiles lit on his words (each a glass card with a one-word label);
// an optional pulse on a tile; an optional card that slides over the strip from the right
export type Tile = { med: Med; label: string; at: number; pulse?: { u: number; v: number; at: number };
  // each tile its own small motion: push = a slow push-in anchored on (u, v); warm = a soft warm glow breathing over (u, v)
  push?: { u: number; v: number; amt: number }; warm?: { u: number; v: number; at: number } };
export const Strip5: React.FC<{ s: number; out: number; spring: SpringName; caps?: string; tiles: Tile[]; over?: { med: Med; label: string; at: number }; top?: number }> = ({ s, out, spring, caps, tiles, over, top = 1176 }) => {
  const f = useCurrentFrame();
  if (f < s || f > out + 16) return null;
  const n = tiles.length, G = 18, TW = (W - 196 - G * (n - 1)) / n, IH = TW - 20, TH = IH + 74;
  const ov = over ? c01(sp(f, over.at, "heavy")) : 0;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {caps && <div style={{ ...glass4(f, 600, 999), left: 98, top: top - 64, padding: "10px 20px 8px", ...CAPS, opacity: on(f, s, out, spring) * (1 - ov) }}>{caps}</div>}
      {tiles.map((t, i) => {
        const pop = sp(f, t.at, "settle"), v = on(f, t.at, out, "settle");
        const x = 98 + i * (TW + G), lift = (1 - c01(pop)) * 50;
        return (
          <div key={i} style={{ ...glass4(f, 610 + i * 5, 26), left: x, top: top + lift + drift(f - t.at, 3, 611 + i, 32), width: TW, height: TH, opacity: v * (1 - 0.65 * ov), transform: `scale(${0.88 + 0.12 * pop})` }}>
            <div style={{ position: "absolute", left: 10, top: 10, width: TW - 20, height: IH, borderRadius: 18, overflow: "hidden", background: PAPER }}>
              <div style={{ position: "absolute", inset: 0, transformOrigin: t.push ? (() => { const [ox, oy] = at(t.med, TW - 20, IH, t.push.u, t.push.v); return `${ox.toFixed(1)}px ${oy.toFixed(1)}px`; })() : undefined,
                transform: `scale(${t.pulse ? 1 : 1 + (t.push?.amt ?? 0.06) * c01(sp(f, t.at, "heavy")) + drift(f - t.at, 0.012, 620 + i, 32)})` }}>
                <MedIn m={t.med} w={TW - 20} h={IH} />
                {t.warm && (() => { const [wx, wy] = at(t.med, TW - 20, IH, t.warm.u, t.warm.v);
                  const g = c01(sp(f, t.warm.at, "float")) * (0.62 + drift(f - t.warm.at, 0.3, 630 + i, 18));
                  return <div style={{ position: "absolute", inset: 0, opacity: g, mixBlendMode: "multiply", background: `radial-gradient(48% 30% at ${wx.toFixed(1)}px ${wy.toFixed(1)}px, rgba(191,134,98,.5) 0%, rgba(191,134,98,.16) 55%, rgba(191,134,98,0) 100%)` }} />; })()}
                {t.pulse && (() => { const [px, py] = at(t.med, TW - 20, IH, t.pulse.u, t.pulse.v); return <svg width={TW - 20} height={IH} style={{ position: "absolute", inset: 0 }}><Pulse f={f} x={px} y={py} at={t.pulse.at} r={70} /><Pulse f={f} x={px} y={py} at={t.pulse.at + 14} r={70} /></svg>; })()}
              </div>
            </div>
            <div style={{ position: "absolute", left: 16, right: 10, top: IH + 24, font: `600 28px/1.1 ${FONT}`, color: INK, whiteSpace: "nowrap" }}>{t.label}</div>
          </div>
        );
      })}
      {over && ov > 0.001 && (() => {
        const OW = 560, OH = TH, ox = W - 98 - OW + (1 - ov) * 600;
        return (
          <div style={{ ...glass4(f, 640, 26), left: ox, top: top + drift(f - over.at, 3, 641, 32), width: OW, height: OH, opacity: c01(ov) * (1 - c01(sp(f, out, "snap"))) }}>
            <div style={{ position: "absolute", left: 10, top: 10, width: OH - 20, height: OH - 20, borderRadius: 18, overflow: "hidden", background: PAPER }}>
              <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.05 * c01(sp(f, over.at, "float"))})` }}><MedIn m={over.med} w={OH - 20} h={OH - 20} /></div>
            </div>
            <div style={{ position: "absolute", left: OH + 8, right: 18, top: 0, bottom: 0, display: "flex", alignItems: "center", font: `600 32px/1.15 ${FONT}`, color: INK }}>{over.label}</div>
          </div>
        );
      })()}
    </div>
  );
};

// ------------------------------------------------------------------ Dive5: full frame -> (optional macro skin surface with an injection pulse per session,
// then through the surface) -> the cross-section full frame -> docks into his chest band; annotated on the render
export const Dive5: React.FC<{
  s: number; out: number; spring: SpringName; caps: string; sessions: number[]; surface?: Med; through: number; dock: number;
  med: Med; dockMed?: { span: number; cx: number; cy: number }; inj: { u: number; v: number }[]; marks: Mark[];
  bracket?: { u: number; v0: number; v1: [number, number][] }; pulses?: { u: number; v: number; at: number }[]; later: number; panel?: { top: number; h: number };
}> = ({ s, out, spring, caps, sessions, surface, through, dock, med, dockMed, inj, marks, bracket, pulses = [], later, panel = { top: 1156, h: 430 } }) => {
  const f = useCurrentFrame();
  if (f < s || f > out + 16) return null;
  const wipe = 1500 * c01(sp(f, s, spring));
  const d = c01(sp(f, dock, "heavy")), v = 1 - c01(sp(f, out, "snap"));
  const x = 98 * d, y = panel.top * d, w = W - 196 * d, h = 1920 - (1920 - panel.h) * d, rad = 30 * d;
  const dm = dockMed ?? { span: 0.86, cx: 0.5, cy: 0.52 };
  const m: Med = { ...med, span: (med.span ?? 0.7) + (dm.span - (med.span ?? 0.7)) * d, cx: (med.cx ?? 0.5) + (dm.cx - (med.cx ?? 0.5)) * d, cy: (med.cy ?? 0.55) + (dm.cy - (med.cy ?? 0.55)) * d };
  const th = surface ? c01(sp(f, through, "heavy")) : 1; // 0 = surface, 1 = cross-section
  const IW = w - 24 * d, IH = h - 24 * d;
  const lt = c01(sp(f, later, "settle"));
  const sessionLit = (i: number) => c01(sp(f, sessions[i], "snap"));
  // session chips: under the caps at the top while full frame, then inside the panel's top-left corner once docked
  const chipX = 98 + 18 * d, chipY = 262 + (panel.top + panel.h - 64 - 262) * d, chipK = 1 - 0.22 * d; // docked: bottom-left, clear of the labels
  return (
    <div style={{ position: "absolute", inset: 0, opacity: v }}>
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: rad, overflow: "hidden", clipPath: d < 0.02 ? `circle(${wipe.toFixed(1)}px at 540px 900px)` : undefined, background: PAPER, boxShadow: d > 0.02 ? `0 22px 60px rgba(8,12,22,${(0.24 * d).toFixed(3)})` : undefined, border: d > 0.02 ? "1px solid rgba(255,255,255,.75)" : undefined }}>
        <div style={{ position: "absolute", left: 12 * d, top: 12 * d, width: IW, height: IH, borderRadius: 22 * d, overflow: "hidden", background: PAPER }}>
          {/* the cross-section (pushes in slightly while full frame, arrives from 1.5x when coming through the surface) */}
          <div style={{ position: "absolute", inset: 0, opacity: th, transform: `scale(${(1 + 0.5 * (1 - th)) * (1 + 0.05 * (1 - d) * c01(sp(f, s, "float"))) + drift(f - s, 0.006, 701, 32)})` }}>
            <MedIn m={m} w={IW} h={IH} />
            <svg width={IW} height={IH} style={{ position: "absolute", inset: 0 }}>
              {inj.map((p, i) => { const a = sessions[i] ?? sessions[0]; if (surface && a < through) return null; const [px, py] = at(m, IW, IH, p.u, p.v); return <Pulse key={i} f={f} x={px} y={py} at={a} r={90} />; })}
              {bracket && (() => {
                const vb0 = bracket.v0, vb1 = chase(f, bracket.v1, "snap");
                const [bx, y0] = at(m, IW, IH, bracket.u, vb0), [, y1] = at(m, IW, IH, bracket.u, vb1);
                const g = c01(sp(f, sessions[0], "settle"));
                return <path d={`M${bx - 18},${y0} L${bx},${y0} L${bx},${y1} L${bx - 18},${y1}`} fill="none" stroke={INK} strokeWidth={4} opacity={g * (0.6 + 0.4 * d)} />;
              })()}
              {pulses.map((p, i) => { const [px, py] = at(m, IW, IH, p.u, p.v); return <Pulse key={`p${i}`} f={f} x={px} y={py} at={p.at} r={70} />; })}
            </svg>
            <Marks f={f} m={m} w={IW} h={IH} marks={marks} out={out} size={26 + 4 * (1 - d)} />
          </div>
          {/* the macro surface, then through it */}
          {surface && th < 0.999 && (
            <div style={{ position: "absolute", inset: 0, opacity: 1 - th, transform: `scale(${(1 + 0.08 * c01(sp(f, s, "float")) + 0.06 * c01(sp(f, s + 30, "float")) + drift(f - s, 0.012, 702, 32)) * (1 + 3 * th)})` }}>
              <MedIn m={surface} w={IW} h={IH} />
              <svg width={IW} height={IH} style={{ position: "absolute", inset: 0 }}>
                {inj.map((p, i) => { const a = sessions[i] ?? sessions[0]; if (a >= through) return null; const [px, py] = at(surface, IW, IH, p.u, p.v); return <Pulse key={i} f={f} x={px} y={py} at={a} r={110} />; })}
              </svg>
            </div>
          )}
        </div>
      </div>
      <div style={{ ...glass4(f, 703, 999), left: chipX, top: chipY + drift(f - s, 2, 704, 32), transformOrigin: "0 0", transform: `scale(${chipK})`, padding: "10px 18px", display: "flex", alignItems: "center", gap: 12, opacity: c01(sp(f, s + 6, "settle")) }}>
        <span style={{ ...CAPS, whiteSpace: "nowrap" }}>{caps}</span>
        {sessions.map((_, i) => {
          const l = sessionLit(i);
          return <span key={i} style={{ width: 40, height: 40, borderRadius: 999, font: `600 22px/36px ${FONT}`, textAlign: "center", color: l > 0.5 ? INK : MUTED, border: `2px solid ${l > 0.5 ? INK : "#c3bdbb"}`, opacity: 0.35 + 0.65 * l, transform: `scale(${0.85 + 0.15 * sp(f, sessions[i], "snap")})` }}>{i + 1}</span>;
        })}
      </div>
      <div style={{ ...glass4(f, 705, 999), right: 98 + 18, top: panel.top + 18 + drift(f - later, 2, 706, 32), padding: "10px 20px 9px", font: `600 28px/1 ${FONT}`, color: INK, opacity: lt * d, transform: `translateY(${(1 - lt) * 10}px)` }}>Later</div>
    </div>
  );
};
