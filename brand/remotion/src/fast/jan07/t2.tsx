// Jan 07 one reel, round 3 (Jan07OneT2): the panels that replace r1's identical glass windows. Naim on r1: the face lines "glitch"
// (measured: 6-26 visibility toggles per mark under his gloves), they "don't really examine anything", the nose is "just some nose
// animation", "very formula". Each beat is its own layout family (research/ostad/fast/reels/jan07-one-t2, build_t2.py):
//   stillmark     the surgeon's plan on a still of HER face (Jan 08's accepted method): zone -> entry x -> path -> product beads
//   inject_full   full-frame takeover: the injection happening on the Flora render (path draws in, beads deposit on their frames,
//                 the MEASURED skin / dorsum line morphs dip -> level on a heavy spring while the render crossfades A -> B)
//   tracked_full  full-frame real procedure clip with the marks tracked on her face (MediaPipe on the clip, gap-filled <= 8 f)
//   split_inject  glass window: the real clip beside the injection animation
//   stillpair     3:20 vs 3:30 stills of her face, the same landmark zone on both, where the product sits on the after
//   vessel_full   full-frame takeover: needle nicks a vessel, then the cannula pushes it aside
// Lines are thin ink (on renders) or white (on her face), springs only, no blue; footage enters on a clip-path, never an opacity fade.
import React from "react";
import { Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { drift, sp } from "../spring";
import { FONT, INK, MUTED, glass } from "../kit";
import { Build, ClipPane, type ClipSpec } from "./Window";
import { MarksOn, probeColour, type Face, type Mark, type Pt } from "./marks";

const SAND = "#bf8662", CREAM = "#f2efed", WHITE = "#ffffff";
const cl = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

export type StillSpec = { src: string; idx: number[]; pts: Pt[]; c: Pt; zoom: number; marks: Mark[]; label?: string };
export type Inject = { a: string; b: string; size: [number, number]; lineA: Pt[]; lineB: Pt[]; line_at: number; path: Pt[]; path_at: number;
  beads: { t: number; at: number }[]; morph: number; labels?: { text: string; at: number; p: Pt; out?: number }[]; fit?: number };
type Head = { caps: string; title: string }; // r2 (Naim): kicker + title only, no sand sub-line on any card
export type T2Panel = ({ id: string; s: number; out: number } & Head) & (
  | { kind: "stillmark"; top: number; h: number; still: StillSpec }
  | { kind: "stillpair"; top: number; h: number; a: StillSpec; b: StillSpec }
  | { kind: "inject_full"; inj: Inject }
  | { kind: "split_inject"; top: number; h: number; clip: ClipSpec; inj: Inject }
  | { kind: "clipmark"; top: number; h: number; src: string; from: number; rate: number; face: string; c: Pt; zoom: number; marks: Mark[] }
  | { kind: "tracked_full"; src: string; from: number; rate: number; face: string; marks: Mark[]; head_xy?: Pt;
      loupe?: { dir: string; n: number; pm: number[]; go: number; x: number; y: number; w: number; h: number; label: string } }
  | { kind: "vessel_full"; a: string; b: string; size: [number, number]; needle: [Pt, Pt]; nick: Pt; cannula: [Pt, Pt]; bend: Pt; swap: number; la: string; lb: string });

/** points along a polyline at fraction t of its length */
const along = (P: Pt[], t: number): Pt => {
  const seg = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[1] - P[i][1]));
  let d = cl(t) * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]) return lerp(P[i], P[i + 1], seg[i] ? d / seg[i] : 0);
    d -= seg[i];
  }
  return P[P.length - 1];
};
const poly = (P: Pt[]) => "M" + P.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" L");

const Head: React.FC<{ h: Head; s: number; f: number; width: number; big?: boolean }> = ({ h, s, f, width, big }) => (
  <div style={{ width }}>
    <Build text={h.caps} s={s + 2} f={f} style={{ font: `500 ${big ? 22 : 19}px/1 ${FONT}`, letterSpacing: "0.13em", textTransform: "uppercase", color: MUTED }} />
    <Build text={h.title} s={s + 6} f={f} style={{ font: `600 ${big ? 50 : 38}px/1.08 ${FONT}`, letterSpacing: "-0.01em", color: INK, marginTop: 10 }} />
  </div>
);

/** the glass frame: enters on heavy, leaves on snap (the whole graphic panel; footage inside is never faded on its own) */
const Frame: React.FC<{ p: T2Panel & { top: number; h: number }; f: number; seed: number; children: (x: number, y: number, w: number, h: number) => React.ReactNode }> = ({ p, f, seed, children }) => {
  const a = sp(f, p.s, "heavy"), z = cl(sp(f, p.out, "snap"));
  const HD = 112, W = 884, PAD = 14;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: cl(a * 1.5) * (1 - z) }}>
      <div style={{ ...glass(f, seed, 28), left: 98, top: p.top + (1 - a) * 40 + drift(f - p.s, 2.5, seed + 3, 32), width: W, height: p.h, transform: `scale(${0.95 + 0.05 * a})`, transformOrigin: "50% 30%" }}>
        <div style={{ position: "absolute", left: PAD + 12, top: 16 }}><Head h={p} s={p.s} f={f} width={W - 2 * PAD - 24} /></div>
        {children(PAD, HD, W - 2 * PAD, p.h - HD - PAD)}
      </div>
    </div>
  );
};

/** full frame: a clip-path opening from the middle band on heavy, closing on snap */
const Full: React.FC<{ s: number; out: number; f: number; children: React.ReactNode; bg?: string }> = ({ s, out, f, children, bg }) => {
  const a = cl(sp(f, s, "heavy")), z = cl(sp(f, out, "snap"));
  const open = a * (1 - z);
  if (open <= 0.001) return null;
  return <div style={{ position: "absolute", inset: 0, background: bg, boxShadow: "inset 0 0 160px rgba(0,0,0,.08)", clipPath: `inset(${(1 - open) * 46}% 0 ${(1 - open) * 46}% 0)` }}>{children}</div>;
};

/** a still of her face with the plan drawn on it (landmarks of that very frame): pushes in slowly on float */
const StillView: React.FC<{ st: StillSpec; w: number; h: number; s: number; f: number; seed: number; idp: string; sw: number }> = ({ st, w, h, s, f, seed, idp, sw }) => {
  const k = (st.zoom * w) / 1080 * (1 + 0.03 * cl(sp(f, s, "float")) + drift(f - s, 0.004, seed, 32));
  // r2: the crop centre is clamped so the 1080 x 1920 still always covers the pane (r1's plan window ran to x 1099 and showed a
  // black strip of pane background at its right edge); the push only zooms in, so the base scale is the widest crop
  const k0 = (st.zoom * w) / 1080 * 0.99, hx = w / 2 / k0, hy = h / 2 / k0;
  const cx = Math.min(Math.max(st.c[0], hx), 1080 - hx), cy = Math.min(Math.max(st.c[1], hy), 1920 - hy);
  const at: Record<number, number> = {};
  st.idx.forEach((q, i) => { at[q] = i; });
  const L = (q: number) => st.pts[at[q]];
  const u = Math.hypot(L(263)[0] - L(33)[0], L(263)[1] - L(33)[1]) / 110;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 18, background: "#000" }}>
      <div style={{ position: "absolute", left: w / 2 - cx * k, top: h / 2 - cy * k, width: 1080, height: 1920, transformOrigin: "0 0", transform: `scale(${k})` }}>
        <Img src={staticFile(st.src)} style={{ width: 1080, height: 1920 }} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", filter: "drop-shadow(0 1px 2px rgba(6,10,20,.38))" }}>
          <MarksOn marks={st.marks} L={L} f={f} u={u} idp={idp} sw={sw / Math.max(0.6, k)} />
        </svg>
      </div>
      {st.label && <div style={{ position: "absolute", left: 14, top: 12, font: `500 17px/1 ${FONT}`, letterSpacing: "0.13em", textTransform: "uppercase", color: INK /* r2: over the clinic wall (white text vanished) */ }}>{st.label}</div>}
    </div>
  );
};

/** r2 (Naim: the plan "can't be a still frame"): real footage of her face punched into the pane, the plan marks tracked on it
 * (MediaPipe on the clip, gap-filled <= 8 f; build_t2 only places a mark where every frame of its span has her landmarks) */
const TrackedClipView: React.FC<{ p: Extract<T2Panel, { kind: "clipmark" }>; F?: Face; w: number; h: number; f: number; seed: number; sw: number; probe?: boolean }> = ({ p, F, w, h, f, seed, sw, probe }) => {
  const k = (p.zoom * w) / 1080 * (1 + 0.025 * cl(sp(f, p.s, "float")) + drift(f - p.s, 0.006, seed, 32));
  const k0 = (p.zoom * w) / 1080 * 0.99, hx = w / 2 / k0, hy = h / 2 / k0;
  const cx = Math.min(Math.max(p.c[0], hx), 1080 - hx), cy = Math.min(Math.max(p.c[1], hy), 1920 - hy);
  const P = F?.pts[Math.round(p.from * 24 + (f - p.s) * p.rate)];
  const at: Record<number, number> = {};
  F?.idx.forEach((q, j) => { at[q] = j; });
  const L = (q: number) => (P as Pt[])[at[q]];
  const u = P ? Math.hypot(L(263)[0] - L(33)[0], L(263)[1] - L(33)[1]) / 110 : 1;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 18, background: "#000" }}>
      <div style={{ position: "absolute", left: w / 2 - cx * k, top: h / 2 - cy * k, width: 1080, height: 1920, transformOrigin: "0 0", transform: `scale(${k})` }}>
        <Sequence from={p.s} durationInFrames={p.out - p.s + 24} layout="none">
          <OffthreadVideo src={staticFile(p.src)} startFrom={Math.round(p.from * 24)} playbackRate={p.rate} muted toneMapped={false} style={{ width: 1080, height: 1920 }} />
        </Sequence>
        {P && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", filter: probe ? undefined : "drop-shadow(0 1px 2px rgba(6,10,20,.38))" }}>
          {probe ? [389, 251, 356, 6, 4].filter((q) => at[q] !== undefined).map((q) => <circle key={q} cx={L(q)[0]} cy={L(q)[1]} r={6 / k} fill={probeColour(q)} />)
            : <MarksOn marks={p.marks} L={L} f={f} u={u} idp={`${p.id}m`} sw={sw / Math.max(0.6, k)} />}
        </svg>}
      </div>
    </div>
  );
};

/** the injection happening on a render: path draws in, product beads deposit, the measured line morphs as the render goes A -> B */
const InjectView: React.FC<{ inj: Inject; w: number; h: number; s: number; f: number; seed: number; sw: number; round?: number }> = ({ inj, w, h, s, f, seed, sw, round = 18 }) => {
  const [iw, ih] = inj.size;
  const k = Math.min(w / iw, h / ih) * (inj.fit ?? 1);
  const push = 1 + 0.025 * cl(sp(f, s, "float")) + drift(f - s, 0.004, seed, 32);
  const ox = (w - iw * k) / 2, oy = (h - ih * k) / 2;
  const m = cl(sp(f, inj.morph, "heavy"));
  const lp = cl(sp(f, inj.line_at, "settle")), pp = cl(sp(f, inj.path_at, "heavy"));
  const line = inj.lineA.map((q, i) => lerp(q, inj.lineB[i], m));
  const tip = along(inj.path, pp);
  const drawn = [...inj.path.filter((_, i) => i / Math.max(1, inj.path.length - 1) < pp), tip];
  const e = inj.path[0], r = 9 / k;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: round, background: CREAM }}>
      <div style={{ position: "absolute", left: ox, top: oy, width: iw * k, height: ih * k, transform: `scale(${push})`, transformOrigin: "50% 50%" }}>
        <Img src={staticFile(inj.a)} style={{ position: "absolute", inset: 0, width: iw * k, height: ih * k }} />
        <Img src={staticFile(inj.b)} style={{ position: "absolute", inset: 0, width: iw * k, height: ih * k, opacity: m }} />
        <svg width={iw * k} height={ih * k} viewBox={`0 0 ${iw} ${ih}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {lp > 0 && <path d={poly(line)} fill="none" stroke={INK} strokeWidth={2.4 * sw / k} strokeLinecap="round" pathLength={1} strokeDasharray={`${lp} 1`} />}
          {pp > 0 && <>
            <g stroke={INK} strokeWidth={2.4 * sw / k} strokeLinecap="round">
              <line x1={e[0] - r} y1={e[1] - r} x2={e[0] + r} y2={e[1] + r} /><line x1={e[0] - r} y1={e[1] + r} x2={e[0] + r} y2={e[1] - r} />
            </g>
            <path d={poly(drawn)} fill="none" stroke={INK} strokeWidth={2 * sw / k} strokeDasharray={`${10 / k} ${8 / k}`} strokeLinecap="round" />
          </>}
          {inj.beads.map((b, i) => {
            const q = sp(f, b.at, "snap");
            if (q <= 0) return null;
            const c = along(inj.path, b.t);
            return <circle key={i} cx={c[0]} cy={c[1]} r={Math.max(0, (7.5 / k) * q)} fill={SAND} stroke={WHITE} strokeWidth={1.4 / k} />;
          })}
        </svg>
        {(inj.labels ?? []).map((lb, i) => {
          const q = cl(sp(f, lb.at, "settle")) * (1 - cl(sp(f, lb.out ?? 1e9, "snap")));
          if (q <= 0) return null;
          return <div key={i} style={{ position: "absolute", left: lb.p[0] * k, top: lb.p[1] * k, transform: `translate(-50%, ${(1 - q) * 10 - 100}%)`, opacity: q,
            font: `500 18px/1 ${FONT}`, letterSpacing: "0.13em", textTransform: "uppercase", color: INK, whiteSpace: "nowrap" }}>{lb.text}</div>;
        })}
      </div>
    </div>
  );
};

const Loupe: React.FC<{ l: NonNullable<Extract<T2Panel, { kind: "tracked_full" }>["loupe"]>; f: number; s: number; seed: number }> = ({ l, f, s, seed }) => {
  const tgt = cl(sp(f, l.go, "float"));
  let k = 0;
  while (k < l.n - 1 && l.pm[k] < tgt) k++;
  const a = sp(f, s + 10, "heavy");
  return (
    <div style={{ ...glass(f, seed, 24), left: l.x, top: l.y + (1 - a) * 30, width: l.w, height: l.h, opacity: cl(a * 1.4) }}>
      <div style={{ position: "absolute", left: 12, top: 12, font: `500 16px/1 ${FONT}`, letterSpacing: "0.13em", textTransform: "uppercase", color: MUTED }}>{l.label}</div>
      <div style={{ position: "absolute", left: 10, top: 38, right: 10, bottom: 10, overflow: "hidden", borderRadius: 16, background: CREAM }}>
        <Img src={staticFile(`${l.dir}/${String(k + 1).padStart(4, "0")}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.03 + drift(f - s, 0.008, seed, 32)})` }} />
      </div>
    </div>
  );
};

export const T2Panels: React.FC<{ panels: T2Panel[]; faces: Record<string, Face>; sw: number; probe?: boolean }> = ({ panels, faces, sw, probe }) => {
  const f = useCurrentFrame();
  return <>{panels.map((p, i) => {
    if (f < p.s || f > p.out + 16) return null;
    const seed = 13 + i * 7;
    switch (p.kind) {
      case "stillmark":
        return probe ? null : <Frame key={p.id} p={p} f={f} seed={seed}>{(x, y, w, h) =>
          <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}><StillView st={p.still} w={w} h={h} s={p.s} f={f} seed={seed} idp={`${p.id}z`} sw={sw} /></div>}</Frame>;
      case "stillpair":
        return probe ? null : <Frame key={p.id} p={p} f={f} seed={seed}>{(x, y, w, h) => {
          const pw = (w - 12) / 2;
          return <>
            <div style={{ position: "absolute", left: x, top: y, width: pw, height: h }}><StillView st={p.a} w={pw} h={h} s={p.s} f={f} seed={seed} idp={`${p.id}a`} sw={sw} /></div>
            <div style={{ position: "absolute", left: x + pw + 12, top: y, width: pw, height: h, clipPath: `inset(0 ${(1 - cl(sp(f, p.s + 14, "heavy"))) * 100}% 0 0)` }}>
              <StillView st={p.b} w={pw} h={h} s={p.s} f={f} seed={seed + 3} idp={`${p.id}b`} sw={sw} /></div>
          </>;
        }}</Frame>;
      case "split_inject":
        return probe ? null : <Frame key={p.id} p={p} f={f} seed={seed}>{(x, y, w, h) => {
          // r2 (Naim: "looks cropped"): each slot is sized to its media: the 9:16 clip whole in a 9:16 slot, the 4:3 render
          // contained in the rest of the row (nothing cut off, no half head)
          const cw = Math.round((h * 9) / 16), rw = w - cw - 12;
          return <>
            <div style={{ position: "absolute", left: x, top: y, width: cw, height: h }}><ClipPane c={p.clip} w={cw} h={h} s={p.s} out={p.out} f={f} seed={seed} /></div>
            <div style={{ position: "absolute", left: x + cw + 12, top: y, width: rw, height: h }}><InjectView inj={p.inj} w={rw} h={h} s={p.s} f={f} seed={seed} sw={sw} /></div>
          </>;
        }}</Frame>;
      case "clipmark":
        return <Frame key={p.id} p={p} f={f} seed={seed}>{(x, y, w, h) =>
          <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}><TrackedClipView p={p} F={faces[p.face]} w={w} h={h} f={f} seed={seed} sw={sw} probe={probe} /></div>}</Frame>;
      case "inject_full":
        return probe ? null : <Full key={p.id} s={p.s} out={p.out} f={f} bg={CREAM}>
          <div style={{ position: "absolute", left: 98, top: 250 }}><Head h={p} s={p.s} f={f} width={884} big /></div>
          <div style={{ position: "absolute", left: 30, top: 520, width: 1020, height: 980 }}><InjectView inj={p.inj} w={1020} h={980} s={p.s} f={f} seed={seed} sw={sw} round={0} /></div>
        </Full>;
      case "tracked_full": {
        const F = faces[p.face];
        const sf = Math.round(p.from * 24 + (f - p.s) * p.rate);
        const P = F?.pts[sf];
        const at: Record<number, number> = {};
        F?.idx.forEach((q, j) => { at[q] = j; });
        const L = (q: number) => (P as Pt[])[at[q]];
        const u = P ? Math.hypot(L(263)[0] - L(33)[0], L(263)[1] - L(33)[1]) / 110 : 1;
        return <Full key={p.id} s={p.s} out={p.out} f={f} bg="#000">
          <Sequence from={p.s} durationInFrames={p.out - p.s + 24} layout="none">
            <OffthreadVideo src={staticFile(p.src)} startFrom={Math.round(p.from * 24)} playbackRate={p.rate} muted toneMapped={false} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} />
          </Sequence>
          {P && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", filter: probe ? undefined : "drop-shadow(0 1px 2px rgba(6,10,20,.38))" }}>
            {probe ? [426, 432, 6, 195, 4].map((q) => <circle key={q} cx={L(q)[0]} cy={L(q)[1]} r={6} fill={probeColour(q)} />)
              : <MarksOn marks={p.marks} L={L} f={f} u={u} idp={`${p.id}m`} sw={sw} />}
          </svg>}
          {!probe && p.head_xy && <div style={{ ...glass(f, seed, 24), left: p.head_xy[0], top: p.head_xy[1], width: 520, padding: "16px 22px 18px", opacity: cl(sp(f, p.s + 4, "settle")) }}><Head h={p} s={p.s} f={f} width={476} /></div>}
          {!probe && p.loupe && <Loupe l={p.loupe} f={f} s={p.s} seed={seed + 5} />}
        </Full>;
      }
      case "vessel_full": {
        if (probe) return null;
        const [iw, ih] = p.size, W = 1020, H = 980, k = Math.min(W / iw, H / ih), ox = (W - iw * k) / 2, oy = (H - ih * k) / 2;
        const wv = cl(sp(f, p.swap, "heavy"));
        const na = cl(sp(f, p.s + 8, "heavy")), ca = cl(sp(f, p.swap + 6, "heavy"));
        const nt = lerp(p.needle[0], p.needle[1], na), ct = lerp(p.cannula[0], p.cannula[1], ca);
        const bendk = sp(f, p.swap + 18, "settle");
        const lab = (t: string, at: number, out: number, q: Pt) => {
          const v = cl(sp(f, at, "settle")) * (1 - cl(sp(f, out, "snap")));
          return v > 0 ? <div style={{ position: "absolute", left: ox + q[0] * k, top: oy + q[1] * k, transform: `translate(-50%, ${(1 - v) * 10 - 100}%)`, opacity: v,
            font: `500 19px/1 ${FONT}`, letterSpacing: "0.13em", textTransform: "uppercase", color: INK, whiteSpace: "nowrap" }}>{t}</div> : null;
        };
        return <Full key={p.id} s={p.s} out={p.out} f={f} bg={CREAM}>
          <div style={{ position: "absolute", left: 98, top: 250 }}><Head h={p} s={p.s} f={f} width={884} big /></div>
          <div style={{ position: "absolute", left: 30, top: 520, width: W, height: H, overflow: "hidden" }}>
            <Img src={staticFile(p.a)} style={{ position: "absolute", left: ox, top: oy, width: iw * k, height: ih * k }} />
            <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${(1 - wv) * 100}% 0 0)` }}><Img src={staticFile(p.b)} style={{ position: "absolute", left: ox, top: oy, width: iw * k, height: ih * k }} /></div>
            <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              <g transform={`translate(${ox},${oy}) scale(${k})`} fill="none" stroke={INK} strokeLinecap="round">
                {wv < 0.5 && <>
                  <path d={poly([p.needle[0], nt])} strokeWidth={2.2 * sw / k} strokeDasharray={`${10 / k} ${8 / k}`} />
                </>}
                {wv >= 0.5 && <>
                  <path d={poly([p.cannula[0], ct])} strokeWidth={2.2 * sw / k} strokeDasharray={`${10 / k} ${8 / k}`} />
                  {bendk > 0 && <path d={poly([[p.bend[0] - 70, p.bend[1] + 18], [p.bend[0], p.bend[1] - 8 * cl(bendk)], [p.bend[0] + 70, p.bend[1] + 18]])} strokeWidth={2 * sw / k} pathLength={1} strokeDasharray={`${cl(bendk)} 1`} />}
                </>}
              </g>
            </svg>
            {lab(p.la, p.s + 24, p.swap - 4, [p.nick[0], p.nick[1] - 50])}
            {lab(p.lb, p.swap + 20, p.out, [p.bend[0], p.bend[1] - 46])}
          </div>
        </Full>;
      }
    }
    return null;
  })}</>;
};
