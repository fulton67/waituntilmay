// Jan 07 reels: the pop-up window. One calm-glass panel in the face-free band under both faces (top from face.json, see build.py),
// opened on his word onset + 1 f, one at a time. It is not a static card (Naim 2026-12-06: the fast-lane GlassCards are "stagnant"):
//   - the title builds word by word on settle, the explaining line builds on ITS word, a leader draws to the thing it names;
//   - the picture always moves: the real procedure clip of the exact area he names (footage punched into the glass, as the fast-lane
//     TermWindow), a Flora tissue animation, a still pair wiped on a spring with a hairline at the edge, a before / right-after pair, or
//     the drawn cannula-vs-needle mechanism; stills push on the float drift.
//   - enters on heavy, leaves on snap.
// Footage stays raw: toneMapped={false}, no grade, no opacity change on the picture itself (the whole panel fades in / out).
import React from "react";
import { Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { drift, sp } from "../spring";
import { FONT, INK, MUTED, glass } from "../kit";

const SAND = "#bf8662", UMBER = "#89644f", CREAM = "#f2efed";
export type ClipSpec = { src: string; from: number; c: [number, number]; zoom: number; rate?: number };
export type Pane =
  | ({ kind: "clip" } & ClipSpec)
  | { kind: "video"; src: string; len_f: number }
  | { kind: "stills"; a: string; b: string; wipe: number }
  | { kind: "ba"; before: ClipSpec; after: ClipSpec }
  | { kind: "vessel"; nick: number }
  | { kind: "frames"; dir: string; n: number; pm: number[]; go: number }      // a Flora clip retimed to a spring (MOTION.md 2)
  | { kind: "pair"; a: string; b: string; la: string; lb: string; at: number }; // two Flora stills side by side, B revealed on a mask
export type Win = { id: string; s: number; out: number; top?: number; h?: number; caps: string; title: string; line?: string; line_at?: number; panes: Pane[];
  leader?: { at: number; to: [number, number]; pane?: number }[]; hero?: boolean };

const cl = (v: number) => Math.max(0, Math.min(1, v));
const PAD = 14, HEAD = 112;

/** words that build on settle from `s`, 3 f apart */
export const Build: React.FC<{ text: string; s: number; f: number; style: React.CSSProperties }> = ({ text, s, f, style }) => (
  <div style={style}>{text.split(" ").map((w, i) => {
    const k = sp(f, s + 3 * i, "settle");
    return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: cl(k), transform: `translateY(${(1 - k) * 12}px)` }}>{w + " "}</span>;
  })}</div>
);

/** footage punched into a pane: the source point c (1080x1920 px) at the pane centre, `zoom` x the pane-width fit */
export const ClipPane: React.FC<{ c: ClipSpec; w: number; h: number; s: number; out: number; f: number; seed: number }> = ({ c, w, h, s, out, f, seed }) => {
  const k = (c.zoom * w) / 1080 * (1 + 0.025 * cl(sp(f, s, "float")) + drift(f - s, 0.006, seed, 32));
  // the punch-in centre is clamped so the source always covers the pane (no black edge past the 1080 x 1920 frame)
  const hx = w / 2 / k, hy = h / 2 / k;
  const cx = Math.min(Math.max(c.c[0], hx), 1080 - hx), cy = Math.min(Math.max(c.c[1], hy), 1920 - hy);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 18, background: "#000" }}>
      <div style={{ position: "absolute", left: w / 2 - cx * k, top: h / 2 - cy * k, width: 1080, height: 1920, transformOrigin: "0 0", transform: `scale(${k})` }}>
        <Sequence from={s} durationInFrames={out - s + 24} layout="none">
          <OffthreadVideo src={staticFile(c.src)} startFrom={Math.round(c.from * 24)} playbackRate={c.rate ?? 1} muted toneMapped={false} style={{ width: 1080, height: 1920 }} />
        </Sequence>
      </div>
    </div>
  );
};

const StillsPane: React.FC<{ p: Extract<Pane, { kind: "stills" }>; w: number; h: number; s: number; f: number; seed: number }> = ({ p, w, h, s, f, seed }) => {
  const k = cl(sp(f, p.wipe, "heavy"));
  const push = 1.02 + 0.03 * cl(sp(f, s, "float")) + drift(f - s, 0.008, seed, 32);
  const im: React.CSSProperties = { position: "absolute", inset: 0, width: w, height: h, objectFit: "cover", transform: `scale(${push})` };
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 18, background: CREAM }}>
      <Img src={staticFile(p.a)} style={im} />
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${(1 - k) * 100}% 0 0)` }}><Img src={staticFile(p.b)} style={im} /></div>
      {k > 0.01 && k < 0.99 && <div style={{ position: "absolute", top: 0, bottom: 0, left: k * w - 1, width: 2, background: "rgba(255,255,255,.95)", boxShadow: "0 0 10px rgba(0,0,0,.22)" }} />}
    </div>
  );
};

const VideoPane: React.FC<{ p: Extract<Pane, { kind: "video" }>; w: number; h: number; s: number; out: number; f: number; seed: number }> = ({ p, w, h, s, out, f, seed }) => {
  const rate = Math.max(1, p.len_f / Math.max(24, out - s - 6)); // the whole change plays inside the window, never past its end
  const push = 1.02 + drift(f - s, 0.008, seed, 32);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 18, background: CREAM }}>
      <Sequence from={s} durationInFrames={out - s + 24} layout="none">
        <OffthreadVideo src={staticFile(p.src)} playbackRate={rate} muted toneMapped={false} style={{ width: w, height: h, objectFit: "cover", transform: `scale(${push})` }} />
      </Sequence>
    </div>
  );
};

// the drawn mechanism (no AI instrument): left a sharp needle crosses a vessel and a bruise blooms; right a blunt cannula meets the
// vessel and pushes it aside, intact. Kit colours: cream tissue, umber vessel, sand bruise, ink instruments.
const VesselPane: React.FC<{ nick: number; w: number; h: number; s: number; f: number }> = ({ nick, w, h, s, f }) => {
  const half = (w - 12) / 2, vy = h * 0.55;
  const adv = cl(sp(f, s + 8, "heavy")); // both instruments advance
  const bloom = cl(sp(f, nick, "settle"));
  const label = (t: string, x: number) => <text x={x + 18} y={34} style={{ font: `500 17px ${FONT}`, letterSpacing: "0.13em", fill: MUTED }}>{t.toUpperCase()}</text>;
  // needle: from the left edge to past the vessel
  const nx = 20 + adv * (half * 0.62);
  // cannula: its rounded tip reaches the vessel and keeps going; the vessel bends down around it
  const cx = 20 + adv * (half * 0.66), push = Math.max(0, cx - half * 0.45) * 0.55;
  const ox = half + 12;
  return (
    <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
      <rect x={0} y={0} width={half} height={h} rx={18} fill={CREAM} />
      <rect x={ox} y={0} width={half} height={h} rx={18} fill={CREAM} />
      {label("Needle", 0)}{label("Cannula", ox)}
      {/* needle side */}
      <ellipse cx={half * 0.52} cy={vy} rx={46 * bloom} ry={30 * bloom} fill={SAND} opacity={0.55 * bloom} />
      <path d={`M14,${vy} C${half * 0.35},${vy - 6} ${half * 0.65},${vy + 6} ${half - 14},${vy}`} stroke={UMBER} strokeWidth={14} fill="none" strokeLinecap="round" />
      <line x1={-40} y1={vy - 70 + (nx / half) * 70} x2={nx} y2={vy - 70 + (nx / half) * 70 + 40 * (nx / half)} stroke={INK} strokeWidth={5} strokeLinecap="butt" />
      <polygon points={`${nx},${vy - 70 + (nx / half) * 70 + 40 * (nx / half) - 4} ${nx + 18},${vy - 70 + (nx / half) * 70 + 40 * (nx / half) + 6} ${nx},${vy - 70 + (nx / half) * 70 + 40 * (nx / half) + 4}`} fill={INK} />
      {/* cannula side */}
      <path d={`M${ox + 14},${vy} C${ox + half * 0.35},${vy - 6} ${ox + half * 0.45},${vy + push * 1.4} ${ox + half * 0.55},${vy + push * 1.3} S${ox + half * 0.8},${vy + 4} ${ox + half - 14},${vy}`} stroke={UMBER} strokeWidth={14} fill="none" strokeLinecap="round" />
      <line x1={ox - 10} y1={vy - 24} x2={ox + cx} y2={vy - 24 + push * 0.2} stroke={INK} strokeWidth={10} strokeLinecap="round" />
    </svg>
  );
};

// MOTION.md 2: the clip's own measured progress pm[k] (0 -> 1, monotonic) is inverted for the target progress of the float spring,
// so the change follows our curve instead of the model's; never played past its last frame (the last frame holds as the end state).
const FramesPane: React.FC<{ p: Extract<Pane, { kind: "frames" }>; w: number; h: number; s: number; f: number; seed: number }> = ({ p, w, h, s, f, seed }) => {
  const tgt = cl(sp(f, p.go, "float"));
  let k = 0;
  while (k < p.n - 1 && p.pm[k] < tgt) k++;
  const push = 1.02 + 0.02 * cl(sp(f, s, "float")) + drift(f - s, 0.008, seed, 32);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 18, background: CREAM }}>
      <Img src={staticFile(`${p.dir}/${String(k + 1).padStart(4, "0")}.jpg`)} style={{ position: "absolute", inset: 0, width: w, height: h, objectFit: "cover", transform: `scale(${push})` }} />
    </div>
  );
};

const PairPane: React.FC<{ p: Extract<Pane, { kind: "pair" }>; w: number; h: number; s: number; f: number; seed: number }> = ({ p, w, h, s, f, seed }) => {
  const pw = (w - 12) / 2, rv = cl(sp(f, p.at, "heavy"));
  const im = (src: string, sd: number): React.CSSProperties => ({ position: "absolute", inset: 0, width: pw, height: h - 30, objectFit: "cover",
    transform: `scale(${1.04 + drift(f - s, 0.01, sd, 32)})` });
  const lab = (t: string, i: number, at: number) => (
    <div style={{ position: "absolute", left: i * (pw + 12) + 4, top: 0, font: `500 17px/1 ${FONT}`, letterSpacing: "0.13em", textTransform: "uppercase",
      color: i ? INK : MUTED, opacity: cl(sp(f, at, "settle")) }}>{t}</div>
  );
  return (
    <>
      {lab(p.la, 0, s + 8)}{lab(p.lb, 1, p.at)}
      <div style={{ position: "absolute", left: 0, top: 30, width: pw, height: h - 30, overflow: "hidden", borderRadius: 18, background: CREAM }}><Img src={staticFile(p.a)} style={im(p.a, seed)} /></div>
      <div style={{ position: "absolute", left: pw + 12, top: 30, width: pw, height: h - 30, overflow: "hidden", borderRadius: 18, background: CREAM, clipPath: `inset(0 ${(1 - rv) * 100}% 0 0)` }}>
        <Img src={staticFile(p.b)} style={im(p.b, seed + 4)} />
      </div>
    </>
  );
};

export const Window: React.FC<{ win: Win; top: number; h: number; seed?: number; sw?: number }> = ({ win, top, h, seed = 7, sw = 1 }) => {
  const f = useCurrentFrame();
  const { s, out } = win;
  if (f < s || f > out + 16) return null;
  const a = sp(f, s, "heavy"), z = cl(sp(f, out, "snap"));
  const HD = HEAD + (win.line ? 32 : 0); // a window with an explaining line reserves its row for the whole window: the pane never moves
  const W = 884, IW = W - 2 * PAD, IH = h - HD - PAD;
  const n = win.panes.length, gap = 12, pw = n === 2 ? (IW - gap) / 2 : IW;
  const baLab = win.panes[0]?.kind === "ba" ? 30 : 0;
  // the leader: the latest one whose time has come, drawn from under the title to its target in the pane
  const L = (win.leader ?? []).filter((q) => f >= q.at).slice(-1)[0];
  const lk = L ? cl(sp(f, L.at, "settle")) : 0;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: cl(a * 1.5) * (1 - z) }}>
      <div style={{ ...glass(f, seed, 28), left: 98, top: top + (1 - a) * 40 + drift(f - s, 2.5, seed + 3, 32), width: W, height: h, transform: `scale(${0.95 + 0.05 * a})`, transformOrigin: "50% 30%" }}>
        <div style={{ position: "absolute", left: PAD + 12, top: 16, right: PAD + 12 }}>
          <Build text={win.caps} s={s + 2} f={f} style={{ font: `500 19px/1 ${FONT}`, letterSpacing: "0.13em", textTransform: "uppercase", color: MUTED }} />
          <Build text={win.title} s={s + 6} f={f} style={{ font: `600 38px/1.08 ${FONT}`, letterSpacing: "-0.01em", color: INK, marginTop: 10 }} />
          {win.line && win.line_at !== undefined && f >= win.line_at && <Build text={win.line} s={win.line_at} f={f} style={{ font: `500 25px/1.1 ${FONT}`, color: SAND, marginTop: 6 }} />}
        </div>
        {win.panes.map((p, i) => {
          const left = PAD + i * (pw + gap), y = HD + baLab;
          const ph = IH - baLab;
          return (
            <div key={i} style={{ position: "absolute", left, top: y, width: pw, height: ph }}>
              {p.kind === "clip" && <ClipPane c={p} w={pw} h={ph} s={s} out={out} f={f} seed={seed + i} />}
              {p.kind === "video" && <VideoPane p={p} w={pw} h={ph} s={s} out={out} f={f} seed={seed + i} />}
              {p.kind === "stills" && <StillsPane p={p} w={pw} h={ph} s={s} f={f} seed={seed + i} />}
              {p.kind === "frames" && <FramesPane p={p} w={pw} h={ph} s={s} f={f} seed={seed + i} />}
              {p.kind === "pair" && <PairPane p={p} w={pw} h={ph} s={s} f={f} seed={seed + i} />}
              {p.kind === "vessel" && <VesselPane nick={p.nick} w={pw} h={ph} s={s} f={f} />}
              {p.kind === "ba" && <BAPane p={p} w={pw} h={ph} s={s} out={out} f={f} seed={seed} />}
            </div>
          );
        })}
        {L && (() => {
          const pi = L.pane ?? 0, pr = win.panes[0]?.kind === "pair", x0 = pr ? PAD + IW / 2 : PAD + 26, y0 = pr ? HD + 34 : HD - 6; // a pair: from the gap between its stills, under the labels
          const tx = PAD + pi * (pw + gap) + L.to[0] * pw, ty = HD + baLab + L.to[1] * (IH - baLab);
          const ex = x0 + (tx - x0) * lk, ey = y0 + (ty - y0) * lk;
          const dl = Math.hypot(tx - x0, ty - y0) || 1, ux = (tx - x0) / dl, uy = (ty - y0) / dl, hl = 12; // the head: two barbs at +-25 deg
          const b1x = ex - hl * (ux * 0.906 - uy * 0.423), b1y = ey - hl * (uy * 0.906 + ux * 0.423);
          const b2x = ex - hl * (ux * 0.906 + uy * 0.423), b2y = ey - hl * (uy * 0.906 - ux * 0.423);
          return <svg width={W} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <path d={`M${x0},${y0} L${x0},${y0 + 10} L${ex},${ey}`} stroke={INK} strokeWidth={2.4 * sw} fill="none" strokeLinejoin="round" />
            {lk > 0.6 && <path d={`M${b1x},${b1y} L${ex},${ey} L${b2x},${b2y}`}
              stroke={INK} strokeWidth={2.4 * sw} fill="none" strokeLinecap="round" />}
          </svg>;
        })()}
      </div>
    </div>
  );
};

const BAPane: React.FC<{ p: Extract<Pane, { kind: "ba" }>; w: number; h: number; s: number; out: number; f: number; seed: number }> = ({ p, w, h, s, out, f, seed }) => {
  const pw = (w - 12) / 2;
  const lab = (t: string, i: number, at: number) => (
    <div style={{ position: "absolute", left: i * (pw + 12) + 4, top: -28, font: `500 17px/1 ${FONT}`, letterSpacing: "0.13em", textTransform: "uppercase", color: i ? INK : MUTED,
      opacity: cl(sp(f, at, "settle")) }}>{t}</div>
  );
  return (
    <>
      {lab("Before · 3:20 PM", 0, s + 8)}{lab("Right after · 3:30 PM", 1, s + 20)}
      <div style={{ position: "absolute", left: 0, top: 0, width: pw, height: h }}><ClipPane c={p.before} w={pw} h={h} s={s} out={out} f={f} seed={seed} /></div>
      <div style={{ position: "absolute", left: pw + 12, top: 0, width: pw, height: h, clipPath: `inset(0 ${(1 - cl(sp(f, s + 16, "heavy"))) * 100}% 0 0)` }}>
        <ClipPane c={p.after} w={pw} h={h} s={s} out={out} f={f} seed={seed + 5} />
      </div>
    </>
  );
};
