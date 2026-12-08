// FAST LANE views for the Nia-C+ rosacea reel, round 4 (2026-12-08): "tech": 8. A copy of nia3.tsx (round 3, delivered, untouched) with
// Naim's round-4 notes: (1) no orange: every sand / umber accent (the 5 %, the molecule N, the redness bar, the oil diagram, the glass
// cards' warm light blob, the barrier tissue clip) goes to the kit's ink / muted / white, the clip shown in greyscale; (2) the opening
// sound is gone (timeline: no title sfx); (3) the cream has to visibly clear the redness: the example window now holds the red face,
// shows the cream spreading over the red skin (A, no hands), then plays B through to the clear face and holds it, with the meter measured per frame
// on the clip frame actually shown. research/ostad/fast/reels/nia-rosacea-t4.
import React from "react";
import { Freeze, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { chase, drift, sp, type SpringName } from "./spring";
import { EndCard, FONT, glass as kitGlass, H, INK, M, MUTED, W, WHITE } from "./kit";

// the kit glass with its warm (sand) light blob turned neutral: white / grey only
const glass = (frame: number, seed: number, radius = 26): React.CSSProperties => {
  const g = kitGlass(frame, seed, radius);
  return { ...g, background: String(g.background).split("rgba(191,134,98,").join("rgba(120,126,140,") };
};

const CREAM = "#f3f4f6", GREY = "#c4c9d2"; // cool white and a mid grey: no sand / umber
const c01 = (v: number) => Math.max(0, Math.min(1, v));
const on = (f: number, s: number, out: number, spring: SpringName) => c01(sp(f, s, spring)) * (1 - c01(sp(f, out, "snap")));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const CAPS: React.CSSProperties = { font: `500 20px/1.2 ${FONT}`, letterSpacing: "0.13em", textTransform: "uppercase", color: MUTED };
const D = "fast/nia-rosacea-t2/";

type Base = { s: number; out: number; spring: SpringName };
type B4 = { left: number; top: number; w: number; h: number };

// ------------------------------------------------------------------ words that build in on their own frames (her onsets)
// each word rises 14 px and lights on `settle` from its frame; frames: one per word, or a start + 3 f stagger
const Build: React.FC<{ text: string; at: number | number[]; style?: React.CSSProperties; gap?: number }> = ({ text, at, style, gap = 3 }) => {
  const f = useCurrentFrame();
  const ws = text.split(" ");
  return (
    <div style={style}>
      {ws.map((w, i) => {
        const fr = Array.isArray(at) ? at[Math.min(i, at.length - 1)] : at + i * gap;
        const k = sp(f, fr, "settle");
        return <span key={i} style={{ display: "inline-block", opacity: c01(k * 1.4), transform: `translateY(${(1 - k) * 14}px)`, whiteSpace: "pre" }}>{(i ? " " : "") + w}</span>;
      })}
    </div>
  );
};

// a number that counts up on a spring (the value and the type both chase the target)
const Count: React.FC<{ from: number; to: number; at: number; suffix?: string; style?: React.CSSProperties; spring?: SpringName; digits?: number }> = ({ from, to, at, suffix = "", style, spring = "heavy", digits = 0 }) => {
  const f = useCurrentFrame();
  const v = lerp(from, to, sp(f, at, spring));
  return <span style={style}>{v.toFixed(digits)}{suffix}</span>;
};

// ------------------------------------------------------------------ the round-3 arrow: thin (1.5 -> 3 px), one barb head, drawn tail -> tip;
// ink on light glass / plates (default), white with a soft shadow where it lands on footage
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; p: number; k?: number; tone?: "ink" | "white" }> = ({ x1, y1, x2, y2, p, k = 1, tone = "ink" }) => {
  if (p <= 0.01) return null;
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p, L = Math.hypot(ex - x1, ey - y1) || 1;
  const ux = (ex - x1) / L, uy = (ey - y1) / L, nx = -uy, ny = ux, hb = Math.min(14 * k, L * 0.55);
  const bx = ex - ux * hb, by = ey - uy * hb;
  const shaft = `M${x1 + nx * 0.75 * k},${y1 + ny * 0.75 * k} L${bx + nx * 1.5 * k},${by + ny * 1.5 * k} L${bx - nx * 1.5 * k},${by - ny * 1.5 * k} L${x1 - nx * 0.75 * k},${y1 - ny * 0.75 * k} Z`;
  const fill = tone === "white" ? WHITE : INK;
  return (
    <g style={tone === "white" ? { filter: "drop-shadow(0 1px 3px rgba(0,0,0,.45))" } : undefined}>
      <path d={shaft} fill={fill} />
      <polygon data-arrowhead points={`${ex},${ey} ${bx + nx * 6.5 * k},${by + ny * 6.5 * k} ${bx - nx * 6.5 * k},${by - ny * 6.5 * k}`} fill={fill} />
    </g>
  );
};
const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }}>{children}</svg>
);

// a clip frame on a frame map: [comp frame, clip frame] keys chased on the float spring, never past the clip's last frame
const ClipAt: React.FC<{ src: string; n: number; map: [number, number][]; w: number; h: number; style?: React.CSSProperties }> = ({ src, n, map, w, h, style }) => {
  const f = useCurrentFrame();
  const c = Math.round(Math.max(0, Math.min(n - 1, chase(f, map, "float"))));
  return <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, ...style }}><Freeze frame={c}><OffthreadVideo src={staticFile(src)} muted toneMapped={false} style={{ width: w, height: h }} /></Freeze></div>;
};

// ================================================================== 1 title (hook): glass in the chest band, opaque from frame 0
export const NTitle: React.FC<Base & { caps: string; title: string; top: number; veil: B4; veilOut: number }> = ({ s, out, spring, caps, title, top, veil, veilOut }) => {
  const f = useCurrentFrame();
  if (f > Math.max(out, veilOut) + 16) return null;
  // the Jan 7 title (kit TitleCard, rule off): the band darkening only behind the type, never over her face; the title typed on a spring
  const o = 1 - c01(sp(f, out, "snap"));
  const dark = c01(sp(f, s, "settle")) * o;
  const typed = Math.max(0, Math.min(title.length, Math.round(sp(f, s + 4, spring) * title.length)));
  // float drift on both axes, stronger and quicker than the kit title's (4 px / 32 f measured dead at quarter scale): never still > 12 f
  const y = top + drift(f - s, 10, 11, 20), x = drift(f - s, 8, 23, 18);
  const band = { top: top - 120, height: 560 };
  // the privacy frost over the embroidered name: up from frame 0 (no fade-in), gone only after the definition card covers the band
  const v = 1 - c01(sp(f, veilOut, "snap"));
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", left: veil.left - 40, top: veil.top - 40, width: veil.w + 80, height: veil.h + 80, opacity: v,
        backdropFilter: "blur(22px)", background: "rgba(26,27,31,.7)", borderRadius: 60,
        WebkitMaskImage: "radial-gradient(closest-side, #000 80%, transparent 100%)" }} />
      {f <= out + 16 && <>
        <div style={{ position: "absolute", left: 0, right: 0, ...band, background: `linear-gradient(90deg, rgba(10,12,18,${0.72 * dark}) 0%, rgba(10,12,18,${0.18 * dark}) 100%)`,
          WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 22%, #000 78%, transparent 100%)" }} />
        <div style={{ position: "absolute", left: M + x, top: y, width: W - 2 * M, color: WHITE, opacity: o }}>
          <div style={{ font: `500 26px/1 ${FONT}`, letterSpacing: "0.14em", textTransform: "uppercase", opacity: c01(sp(f, s, "settle")) }}>{caps}</div>
          <div style={{ font: `600 124px/1.02 ${FONT}`, letterSpacing: "-0.02em", marginTop: 26, textShadow: "0 2px 18px rgba(0,0,0,.35)" }}>
            {title.slice(0, typed)}<span style={{ opacity: 0 }}>{title.slice(typed)}</span>
          </div>
        </div>
      </>}
    </div>
  );
};

// ================================================================== 2 definition: the term splits into its parts
// nicotinamide (niacinamide): a pyridine ring (N at the bottom-left vertex) with -C(=O)NH2 on carbon 3. Static coordinates (no trig).
const RING: [number, number][] = [[100, 40], [152, 70], [152, 130], [100, 160], [48, 130], [48, 70]]; // hexagon, flat sides left/right
const MOL_BONDS = [
  "M100,40 L152,70", "M152,70 L152,130", "M152,130 L100,160", "M100,160 L48,130", "M48,130 L48,70", "M48,70 L100,40",
  "M140,78 L140,122", "M95,148 L58,126", "M60,74 L95,53",       // the three inner double-bond lines
  "M152,70 L204,40", "M204,40 L204,-8", "M214,40 L214,-8",      // ring C3 -> carbonyl C, C=O up
  "M204,40 L250,66",                                           // C -> N (amide)
];
export const NDefine: React.FC<Base & { box: B4; word: number; split: number; line: number; lineText: string }> = ({ s, out, spring, box, word, split, line, lineText }) => {
  const f = useCurrentFrame();
  if (f < s || f > out + 16) return null;
  const a = sp(f, s, spring), z = c01(sp(f, out, "snap"));
  const k = sp(f, split, "heavy");                   // the split: the term moves up and left, its parts come out under it
  const mol = c01(sp(f, split + 2, "heavy"));       // the molecule draws on
  const y = box.top + drift(f - s, 3, 41, 32) + (1 - a) * 20;
  return (
    <div style={{ ...glass(f, 41, 30), left: box.left, top: y, width: box.w, height: box.h, opacity: c01(a * 1.5) * (1 - z) }}>
      <div style={{ position: "absolute", left: 40, top: 34, ...CAPS }}><Build text="What is niacinamide?" at={s + 2} /></div>
      <div style={{ position: "absolute", left: 40, top: 78 - 10 * k, transform: `scale(${1 - 0.18 * k})`, transformOrigin: "0 0" }}>
        <Build text="Niacinamide" at={word + 1} style={{ font: `600 88px/1 ${FONT}`, letterSpacing: "-0.02em" }} />
      </div>
      <div style={{ position: "absolute", left: 40, top: 168, opacity: c01(k * 1.6 - 0.4), transform: `translateY(${(1 - k) * 36}px)`, font: `600 52px/1 ${FONT}`, color: INK }}>
        = vitamin B3
      </div>
      <div style={{ position: "absolute", left: 40, top: 246, width: 470, opacity: c01(sp(f, line, "settle")) }}>
        <Build text={lineText} at={line} gap={2} style={{ font: `500 30px/1.28 ${FONT}`, color: MUTED }} />
      </div>
      <svg width={300} height={260} viewBox="0 -40 290 220" style={{ position: "absolute", right: 34, top: 70 + drift(f - s, 4, 43, 32), overflow: "visible" }}>
        {MOL_BONDS.map((d, i) => (
          <path key={i} d={d} pathLength={1} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round"
            strokeDasharray={1} strokeDashoffset={1 - c01(mol * 1.6 - i * 0.05)} />
        ))}
        {[["N", 36, 146], ["O", 209, -22], ["NH₂", 252, 76]].map(([t, x, yy], i) => (
          <text key={i} x={x as number} y={yy as number} fill={INK} opacity={c01(mol * 2 - 0.8 - i * 0.2)} style={{ font: `600 30px ${FONT}` }}>{t}</text>
        ))}
        <text x={100} y={205} textAnchor="middle" fill={MUTED} opacity={c01(mol * 2 - 1.2)} style={{ font: `500 18px ${FONT}`, letterSpacing: "0.13em" }}>NICOTINAMIDE · B3</text>
      </svg>
    </div>
  );
};

// ================================================================== 3 the jar: the definition card's box grows into the plate
export const NJar: React.FC<Base & { from: B4; clipFrom: number; rows: { at: number; text: string }[]; pct: number; ink?: unknown }> = ({ s, out, from, clipFrom, rows, pct }) => {
  const f = useCurrentFrame();
  if (f < s || f > out + 16) return null;
  const g = c01(sp(f, s, "heavy")), z = c01(sp(f, out, "snap"));
  const L = lerp(from.left, 0, g), T = lerp(from.top, 0, g), Wd = lerp(from.w, W, g), Hd = lerp(from.h, H, g);
  const winA = sp(f, s + 6, "heavy");
  const WX = 98, WY = 290, WW = 540, WH = 962; // 606 x 1080 film at 0.89
  const px = drift(f - s, 5, 51, 32), py = drift(f - s, 4, 53, 32);
  const tx = 690, ty = 330;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - z }}>
      <div style={{ ...glass(f, 51, lerp(30, 0, g)), left: L, top: T, width: Wd, height: Hd, background: `linear-gradient(165deg, ${CREAM} 0%, #ffffff 60%, ${CREAM} 100%)` }} />
      <div style={{ ...glass(f, 55, 30), left: WX + px, top: WY + py + (1 - winA) * 60, width: WW + 20, height: WH + 20, opacity: c01(winA * 1.4) }}>
        <div style={{ position: "absolute", left: 10, top: 10, width: WW, height: WH, borderRadius: 22, overflow: "hidden", background: "#fff" }}>
          <Sequence from={s} layout="none"><OffthreadVideo src={staticFile(D + "shop_spin.mp4")} startFrom={clipFrom} muted toneMapped={false} style={{ width: WW, height: WH }} /></Sequence>
        </div>
      </div>
      <div style={{ position: "absolute", left: tx - px * 0.5, top: ty - py * 0.5, width: 300, color: INK, fontFamily: FONT }}>
        <Build text="On the label" at={s + 8} style={CAPS} />
        <Build text="Nia-C+" at={s + 12} style={{ font: `600 84px/1 ${FONT}`, letterSpacing: "-0.02em", marginTop: 14 }} />
        <div style={{ marginTop: 40, display: "flex", alignItems: "baseline", gap: 10, opacity: c01(sp(f, rows[0].at, "settle") * 1.4) }}>
          <Count from={0} to={pct} at={rows[0].at} suffix=" %" style={{ font: `600 110px/1 ${FONT}`, letterSpacing: "-0.03em", color: INK }} />
        </div>
        <Build text={rows[0].text} at={rows[0].at + 4} style={{ font: `600 36px/1.15 ${FONT}`, marginTop: 6 }} />
        {rows.slice(1).map((r, i) => (
          <div key={i} style={{ marginTop: 26, borderTop: `1.5px solid rgba(0,0,0,${0.12 * c01(sp(f, r.at, "settle"))})`, paddingTop: 18 }}>
            <Build text={r.text} at={r.at} style={{ font: `500 32px/1.2 ${FONT}`, color: i === rows.length - 2 ? MUTED : INK }} />
          </div>
        ))}
      </div>
      <Svg><Arrow x1={tx - 16} y1={ty + 190} x2={WX + WW * 0.62 + px} y2={WY + WH * 0.52 + py} p={c01(sp(f, rows[0].at + 6, "settle"))} /></Svg>
      <Img src={staticFile(D + "jar_front.jpg")} style={{ display: "none" }} />
    </div>
  );
};

// ================================================================== 4 the example window: red -> cream rubbed in -> clear, and held clear
// round 4: one continuous example. A (the cream spreads over the red cheeks and nose, no hands) holds on its red first frame, plays, then B
// (the cream sinks in, the redness clears) plays through to its clear last frame, which holds before the beat leaves. Both maps are dense
// (one key per frame, written by build.py) so each clip plays at a steady rate. The meter reads the measured redness of the clip frame
// on screen (cheeks minus forehead R-G, 100 = A's red first frame), through the float spring.
type Stage = { at: number; caps: string; title: string; line: string };
type Play = { src: string; n: number; map: [number, number][]; red: number[] };
export const NFace: React.FC<Base & {
  win: B4; panel: B4; stages: Stage[]; rub: Play; clear: Play & { at: number };
  cheek: [number, number]; loupe: { at: number; out: number }; meter: { at: number; drop: number; countAt: number };
}> = ({ s, out, spring, win, panel, stages, rub, clear, cheek, loupe, meter }) => {
  const f = useCurrentFrame();
  if (f < s || f > out + 16) return null;
  const e = sp(f, s, spring), z = c01(sp(f, out, "snap"));
  const IW = win.w - 20, IH = win.h - 20;
  const ZOOM = 1.45, OX = 0.5, OY = 0.3;
  const push = ZOOM * (1 + 0.025 * c01(sp(f, s, "float")) + drift(f - s, 0.006, 61, 32));
  const kB = (i: number) => c01(sp(i, clear.at, "settle"));
  const wy = win.top + drift(f - s, 3, 63, 32) + (1 - e) * 40, py = panel.top + drift(f - s, 3, 67, 32) + (1 - e) * 30;
  const cx = win.left + 10 + (OX + (cheek[0] - OX) * push) * IW, cy = wy + 10 + (OY + (cheek[1] - OY) * push) * IH;
  const lo = c01(sp(f, loupe.at, "heavy")) * (1 - c01(sp(f, loupe.out, "snap")));
  const LR = 128, LX = panel.left + panel.w - LR - 26, LY = py + 26 + LR;
  const mk = c01(sp(f, meter.at, "settle"));
  const frameOf = (p: Play, i: number) => Math.round(Math.max(0, Math.min(p.n - 1, chase(i, p.map, "float"))));
  const redAt = (i: number) => { const k = kB(i); return (1 - k) * rub.red[frameOf(rub, i)] + k * clear.red[frameOf(clear, i)]; };
  const keys: [number, number][] = [[-1e9, redAt(f - 49)]];
  for (let i = f - 48; i <= f; i++) keys.push([i, redAt(i)]);
  const bar = chase(f, keys, "float");
  return (
    <div style={{ position: "absolute", inset: 0, opacity: c01(e * 1.5) * (1 - z) }}>
      <div style={{ ...glass(f, 61, 30), left: win.left, top: wy, width: win.w, height: win.h }}>
        <div style={{ position: "absolute", left: 10, top: 10, width: IW, height: IH, borderRadius: 22, overflow: "hidden", background: "#fff" }}>
          <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: `${OX * 100}% ${OY * 100}%` }}>
            <ClipAt src={rub.src} n={rub.n} map={rub.map} w={IW} h={IH} />
            {f >= clear.at - 1 && <ClipAt src={clear.src} n={clear.n} map={clear.map} w={IW} h={IH} style={{ opacity: kB(f) }} />}
          </div>
        </div>
        <div style={{ position: "absolute", left: 22, bottom: 20, padding: "7px 12px 6px", borderRadius: 999, background: "rgba(255,255,255,.82)", backdropFilter: "blur(10px)", boxShadow: "0 4px 14px rgba(0,0,0,.18)", font: `500 15px/1 ${FONT}`, letterSpacing: "0.13em", color: MUTED }}>EXAMPLE</div>
      </div>
      <div style={{ ...glass(f, 65, 28), left: panel.left, top: py, width: panel.w, height: panel.h }}>
        {stages.map((x, i) => {
          const inK = sp(f, x.at, "settle"), outK = i + 1 < stages.length ? c01(sp(f, stages[i + 1].at, "snap")) : 0;
          if (f < x.at - 1 || outK >= 0.999) return null;
          const top = i === 1 ? 2 * LR + 52 : 34;
          return (
            <div key={i} style={{ position: "absolute", left: 30, top: top - outK * 30, width: panel.w - 60, opacity: (1 - outK) * c01(inK * 1.4) }}>
              <Build text={x.caps} at={x.at} style={CAPS} />
              <Build text={x.title} at={x.at + 3} style={{ font: `600 46px/1.06 ${FONT}`, letterSpacing: "-0.01em", marginTop: 12 }} />
              <Build text={x.line} at={x.at + 10} gap={2} style={{ font: `500 29px/1.28 ${FONT}`, color: MUTED, marginTop: 14 }} />
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 30, right: 30, bottom: 34, opacity: mk }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={CAPS}>Cheek redness</span>
            <span style={{ font: `600 46px/1 ${FONT}`, color: INK, opacity: c01(sp(f, meter.countAt, "settle") * 1.5) }}><Count from={0} to={-meter.drop} at={meter.countAt} suffix=" %" /></span>
          </div>
          <div style={{ marginTop: 14, height: 14, borderRadius: 7, background: "rgba(0,0,0,.07)", overflow: "hidden" }}>
            <div style={{ width: `${c01(bar / 100) * 100}%`, height: "100%", borderRadius: 7, background: INK }} />
          </div>
          <div style={{ ...CAPS, fontSize: 14, marginTop: 10 }}>measured on this example clip</div>
        </div>
      </div>
      {lo > 0.01 && (
        <div style={{ position: "absolute", left: LX - LR, top: LY - LR, width: 2 * LR, height: 2 * LR, borderRadius: "50%", overflow: "hidden", opacity: c01(lo * 1.5),
          transform: `scale(${0.6 + 0.4 * lo})`, boxShadow: "0 0 0 6px rgba(255,255,255,.9), 0 16px 40px rgba(8,12,22,.25)" }}>
          <Img src={staticFile(D + "R3A_vessels.jpg")} style={{ position: "absolute", width: 2 * LR * 2.6, left: -2 * LR * 2.6 * 0.30 + drift(f - loupe.at, 6, 69, 32), top: -(2 * LR * 2.6 * 1.2415 * 0.28 - LR) }} />
        </div>
      )}
      <Svg>
        <Arrow x1={panel.left - 8} y1={py + 70} x2={cx + 10} y2={cy} p={c01(sp(f, stages[0].at + 8, "settle")) * (1 - c01(sp(f, stages[1].at, "snap")))} />
        <Arrow x1={LX - LR - 10} y1={LY + 20} x2={cx + 12} y2={cy + 8} p={lo} />
      </Svg>
    </div>
  );
};

// ================================================================== 5 the barrier: the Seedance clip N1 (N1A -> N1B) retimed to her words
// cephra/MOTION.md section 2: the clip's own progress p_src(k) (cumulative mean frame difference in the changing region) is inverted for the
// target progress p_tgt(t) (the float spring from "ceramides", landing on "skin barrier"); frame k is shown as an <Img> per output frame.
// The holds before / after are the clip's own first / last frames (the N1A / N1B stills are framed differently: a cut would jump).
export const NBarrier: React.FC<Base & {
  caps: string; title: { text: string; at: number[] }; label2: { text: string; at: number }; frames: number[]; f0: number; half: number; bounce: number; mortar: [number, number];
}> = ({ s, out, caps, title, label2, frames, f0, half, bounce, mortar }) => {
  const f = useCurrentFrame();
  if (f < s || f > out + 16) return null;
  const g = c01(sp(f, s, "heavy")), z = c01(sp(f, out, "snap"));
  const SZ = 650, WX = (W - SZ - 20) / 2, WY0 = 470;
  const WY = WY0 + (1 - g) * 120 + drift(f - s, 4, 75, 32), WXd = WX + drift(f - s, 4, 73, 32);
  const push = 1.02 + 0.05 * c01(sp(f, s + 6, "float")) + drift(f - s, 0.004, 71, 32);
  const k = frames[Math.max(0, Math.min(frames.length - 1, f - f0))];
  // clip px (640 space) -> screen, through the push (origin at the window centre)
  const P = (u: number, v: number): [number, number] => [WXd + 10 + SZ / 2 + (u - 320) * (SZ / 640) * push, WY + 10 + SZ / 2 + (v - 320) * (SZ / 640) * push];
  const sealed = c01(sp(f, half + 10, "settle"));
  const SURF: [number, number][] = [[200, 118], [330, 92], [470, 128]];
  const dots = SURF.map(([u, v], i) => {
    const t0 = bounce + i * 7;
    const y = chase(f, [[-1e9, v - 150], [t0, v - 4], [t0 + 7, v - 90 - i * 14]], "snap");
    const o = c01(sp(f, t0 - 10, "settle")) * (1 - c01(sp(f, t0 + 20, "settle")));
    return { u: u + i * 4, v: y, o };
  });
  const leak = [[230, 170], [410, 150]].map(([u, v], i) => {
    const t0 = s + 14 + i * 8;
    const y = chase(f, [[-1e9, v - 140], [t0, v]], "settle");
    const o = c01(sp(f, t0 - 8, "settle")) * (1 - c01(sp(f, t0 + 12, "settle")));
    return { u, v: y, o };
  });
  const water = [[150, 300], [270, 330], [400, 290], [210, 372], [350, 380]].map(([u, v], i) => {
    const esc = i < 2 ? chase(f, [[-1e9, 0], [s + 20 + i * 6, -200]], "float") * (1 - sealed) : 0;
    return { u: u + drift(f, 4, 80 + i, 32), v: v + esc + drift(f, 4, 90 + i, 32), o: c01(sp(f, s + 8 + i * 3, "settle")) * (i < 2 ? 1 - c01(-esc / 160) * (1 - sealed) : 1) };
  });
  const [mx, my] = P(mortar[0], mortar[1]);
  const [bx, by] = P(330, 40);
  const l2 = c01(sp(f, label2.at, "settle"));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - z }}>
      <div style={{ position: "absolute", left: 0, top: (1 - g) * H * 0.5, width: W, height: H, background: `linear-gradient(180deg, #ffffff 0%, ${CREAM} 100%)`, opacity: c01(g * 1.6) }} />
      <div style={{ position: "absolute", left: 98, top: 250, width: W - 196, opacity: c01(g * 1.4) }}>
        <Build text={caps} at={s + 4} style={CAPS} />
        <Build text={title.text} at={title.at} style={{ font: `600 56px/1.06 ${FONT}`, letterSpacing: "-0.015em", color: INK, marginTop: 14 }} />
      </div>
      <div style={{ ...glass(f, 79, 30), left: WXd, top: WY, width: SZ + 20, height: SZ + 20, opacity: c01(g * 1.4) }}>
        <div style={{ position: "absolute", left: 10, top: 10, width: SZ, height: SZ, borderRadius: 22, overflow: "hidden" }}>
          <Img src={staticFile(`${D}n1/${String(k + 1).padStart(3, "0")}.jpg`)} style={{ width: SZ, height: SZ, transform: `scale(${push})`, filter: "grayscale(1) contrast(1.04) brightness(1.04)" }} />
        </div>
      </div>
      <Svg>
        {leak.map((d, i) => { const [x, y] = P(d.u, d.v); return <circle key={`l${i}`} cx={x} cy={y} r={10} fill={INK} opacity={0.75 * d.o} />; })}
        {dots.map((d, i) => { const [x, y] = P(d.u, d.v); return <circle key={`d${i}`} cx={x} cy={y} r={11} fill={INK} opacity={0.8 * d.o} />; })}
        {water.map((d, i) => { const [x, y] = P(d.u, d.v); return <ellipse key={`w${i}`} cx={x} cy={y} rx={11} ry={14} fill="rgba(255,255,255,.92)" stroke={MUTED} strokeWidth={2} opacity={d.o} />; })}
        <Arrow x1={bx} y1={by + 50} x2={bx + 8} y2={by - 60} p={c01(sp(f, bounce + 4, "settle")) * (1 - c01(sp(f, out - 6, "snap")))} />
        <Arrow x1={260} y1={430} x2={mx} y2={my - 6} p={c01(sp(f, title.at[0] + 6, "settle")) * (1 - c01(sp(f, half, "snap")))} />
      </Svg>
      <div style={{ ...glass(f, 77, 26), left: 98, top: WY0 + SZ + 60 + (1 - l2) * 30, width: W - 196, padding: "24px 32px", opacity: l2 }}>
        <Build text={label2.text} at={label2.at} style={{ font: `600 42px/1.15 ${FONT}`, color: INK }} />
      </div>
    </div>
  );
};

// ================================================================== 6 oil: a drawn pore + oil gland, the drop shrinks on her word
export const NOil: React.FC<Base & { box: B4; caps: string; title: { text: string; at: number[] }; line: string; less: number }> = ({ s, out, spring, box, caps, title, line, less }) => {
  const f = useCurrentFrame();
  if (f < s || f > out + 16) return null;
  const a = sp(f, s, spring), z = c01(sp(f, out, "snap"));
  const k = c01(sp(f, less, "heavy"));
  const y = box.top + drift(f - s, 3, 81, 32) + (1 - a) * 20;
  const drop = 1 - 0.62 * k, gland = 1 - 0.35 * k;
  const breathe = drift(f - s, 0.03, 83, 24);
  return (
    <div style={{ ...glass(f, 81, 30), left: box.left, top: y, width: box.w, height: box.h, opacity: c01(a * 1.5) * (1 - z) }}>
      <svg width={340} height={box.h - 40} viewBox="0 0 340 380" style={{ position: "absolute", left: 20, top: 20 }}>
        {/* skin in section: the surface, a pore canal going down, the oil gland (lobules) opening into the canal */}
        <path d="M0,100 L148,100 Q156,100 157,112 L160,330 L180,330 L183,112 Q184,100 192,100 L340,100 L340,380 L0,380 Z" fill={CREAM} stroke={MUTED} strokeWidth={2} />
        <path d="M0,100 L148,100 M192,100 L340,100" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path d="M160,112 L160,330 M180,112 L180,330" stroke={MUTED} strokeWidth={2} />
        {[[214, 196, 26], [246, 214, 24], [226, 236, 25], [252, 248, 20], [208, 226, 18]].map(([x, yy, r], i) => (
          <circle key={i} cx={x} cy={yy} r={r * (gland + breathe)} fill={GREY} opacity={0.9} stroke={INK} strokeWidth={2} />
        ))}
        <path d="M200,206 L182,190" stroke={GREY} strokeWidth={9 * gland} strokeLinecap="round" />
        <path d="M170,190 L170,104" stroke={GREY} strokeWidth={12 * gland} strokeLinecap="round" opacity={0.9} />
        <ellipse cx={170} cy={96 - 20 * drop} rx={36 * drop} ry={26 * drop} fill={GREY} stroke={INK} strokeWidth={2} opacity={0.95} />
        <text x={250} y={300} textAnchor="middle" fill={MUTED} style={{ font: `600 18px ${FONT}` }}>oil gland</text>
        <text x={80} y={88} textAnchor="middle" fill={MUTED} style={{ font: `600 18px ${FONT}` }}>surface</text>
        <text x={110} y={250} textAnchor="end" fill={MUTED} style={{ font: `600 18px ${FONT}` }}>pore</text>
      </svg>
      <div style={{ position: "absolute", left: 390, top: 36, width: box.w - 430 }}>
        <Build text={caps} at={s + 3} style={CAPS} />
        <Build text={title.text} at={title.at} style={{ font: `600 50px/1.06 ${FONT}`, letterSpacing: "-0.01em", marginTop: 14 }} />
        <Build text={line} at={s + 10} gap={2} style={{ font: `500 29px/1.28 ${FONT}`, color: MUTED, marginTop: 16 }} />
      </div>
    </div>
  );
};

// ================================================================== 7 compare: the example red and calm at one scale, the jar between
export const NCompare: React.FC<Base & { top: number; caps: string; left: string; right: string; at2: number }> = ({ s, out, spring, top, caps, left, right, at2 }) => {
  const f = useCurrentFrame();
  if (f < s || f > out + 16) return null;
  const a = sp(f, s, spring), z = c01(sp(f, out, "snap")), b = sp(f, at2, spring);
  const WW = 290, WH = 515, IW = WW - 16, IH = WH - 16;
  const win = (x: number, k: number, child: React.ReactNode, label: string, seed: number) => (
    <div style={{ position: "absolute", left: x, top: top + 40 + (1 - k) * 50 + drift(f - s, 3, seed, 32), opacity: c01(k * 1.4) }}>
      <div style={{ ...glass(f, seed, 24), position: "relative", width: WW, height: WH }}>
        <div style={{ position: "absolute", left: 8, top: 8, width: IW, height: IH, borderRadius: 18, overflow: "hidden", background: "#fff" }}>{child}</div>
      </div>
      <div style={{ font: `600 34px/1 ${FONT}`, color: WHITE, textShadow: "0 2px 10px rgba(0,0,0,.45)", marginTop: 16, textAlign: "center", width: WW }}>{label}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - z }}>
      <div style={{ ...glass(f, 91, 999), left: 98, top: top - 14, padding: "10px 18px 9px", opacity: c01(a * 1.4) }}><Build text={caps} at={s + 2} style={CAPS} /></div>
      {win(98, a, <ClipAt src={D + "R1_red_i.mp4"} n={241} map={[[s, 0], [out, 30]]} w={IW} h={IH} />, left, 93)}
      {win(W - 98 - WW, b, <ClipAt src={D + "B_clear_i.mp4"} n={119} map={[[s, 110], [out, 118]]} w={IW} h={IH} />, right, 95)}
      <div style={{ ...glass(f, 97, 22), left: W / 2 - 92 + drift(f - s, 4, 97, 32), top: top + 210 + (1 - b) * 40, width: 184, height: 250, opacity: c01(b * 1.4) }}>
        <Img src={staticFile(D + "jar_front.jpg")} style={{ position: "absolute", width: 300, left: -58, top: -150 }} />
      </div>
      <Svg><Arrow x1={98 + WW + 14} y1={top + 160} x2={W - 98 - WW - 14} y2={top + 160} p={c01(sp(f, at2 + 6, "settle"))} /></Svg>
    </div>
  );
};

// ================================================================== 8 the product + the office
export const NProduct: React.FC<Base & { box: B4; caps: { text: string; at: number }; title: { text: string; at: number[] }; line: string }> = ({ s, out, spring, box, caps, title, line }) => {
  const f = useCurrentFrame();
  if (f < s || f > out + 16) return null;
  const a = sp(f, s, spring), z = c01(sp(f, out, "snap"));
  const y = box.top + drift(f - s, 3, 101, 32) + (1 - a) * 20;
  const PW = 330, PH = box.h - 40;
  return (
    <div style={{ ...glass(f, 101, 30), left: box.left, top: y, width: box.w, height: box.h, opacity: c01(a * 1.5) * (1 - z) }}>
      <div style={{ position: "absolute", left: 20, top: 20, width: PW, height: PH, borderRadius: 22, overflow: "hidden", background: "#fff" }}>
        <Img src={staticFile(D + "jar_front.jpg")} style={{ position: "absolute", width: PW * 1.5, left: -PW * 0.25, top: -(PW * 1.5 * 1.5 * 0.69 - PH / 2) + drift(f - s, 5, 103, 32) }} />
      </div>
      <div style={{ position: "absolute", left: PW + 60, top: 50, width: box.w - PW - 100 }}>
        <Build text={caps.text} at={caps.at} style={CAPS} />
        <Build text={title.text} at={title.at} style={{ font: `600 64px/1.04 ${FONT}`, letterSpacing: "-0.015em", marginTop: 14 }} />
        <Build text={line} at={s + 10} gap={2} style={{ font: `500 29px/1.28 ${FONT}`, color: MUTED, marginTop: 20 }} />
      </div>
    </div>
  );
};

export const NEnd: React.FC<Base & { lines: string[]; handle: string }> = ({ s, spring, lines, handle }) => <EndCard s={s} spring={spring} lines={lines} handle={handle} />;
