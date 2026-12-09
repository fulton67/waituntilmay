import { useEffect, useState } from "react";
import React from "react";
import { AbsoluteFill, Img, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FlowingImage, type FlowPiece } from "../components/FlowingImage";
import { PRODUCTS as P0, type Pic } from "./IngredientOrbit";

// products/IngredientArc.tsx: round 2 of the product posts (Naim 2026-12-08: the curved orbit type was unreadable and not like the
// site ref; "the line through it is hard to read").
// Layout + type + background + entrance = the Black Friday feed post (src/promo/SunShade.tsx, bg "white", feed): logo, giant
// Montserrat 700 navy headline (here the product name), the product floating, then the centred info block and pill.
// Motion = Are.na ref 54027352 (the ingredient site): one big thin arc behind the product, node dots gliding along it, each carrying an
// UPRIGHT label (name + one line), fading in at the top of the arc and out at the bottom. No type ever crosses a line or the product.
// Copy = research/ostad/products/ingredients.json (brand pages only), via IngredientOrbit's PRODUCTS.

const FONT = "https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&display=block";
const NAVY = "#0f1b33", W = 1080, H = 1350, FPS = 30;
const TILE: FlowPiece = { src: "sunshade/tile.jpg", crop: [200, 200, 860, 860], anchor: [0.55, 0.5] };

const useMontserrat = () => {
  const [h] = useState(() => delayRender("Montserrat"));
  useEffect(() => {
    if (!document.querySelector(`link[href="${FONT}"]`)) {
      const l = document.createElement("link"); l.rel = "stylesheet"; l.href = FONT; document.head.appendChild(l);
    }
    const need = ["400 40px Montserrat", "500 40px Montserrat", "600 40px Montserrat", "700 40px Montserrat"];
    (async () => {
      for (let i = 0; i < 100; i++) {
        const got = await Promise.all(need.map((f) => document.fonts.load(f).catch(() => [])));
        if (got.every((g) => g.length)) return;
        await new Promise((r) => setTimeout(r, 150));
      }
      throw new Error("Montserrat did not load");
    })().then(() => continueRender(h)).catch((e) => cancelRender(e));
  }, [h]);
};
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const quint = (q: number) => 1 - (1 - q) ** 5;
const enter = (f: number, at: number): React.CSSProperties => { const i = quint(clamp((f - at) / (0.45 * FPS))); return { opacity: i, transform: `translateY(${(1 - i) * 18}px)` }; };
const blurSlide = (f: number, at: number): React.CSSProperties => {
  const q = clamp((f - at) / 8), i = quint(q), v = 5 * (1 - q) ** 4;
  return { opacity: clamp(q * 3), transform: `translateX(${(1 - i) * 0.15 * W}px)`, filter: `blur(${Math.min(14, v * 4)}px)` };
};

// per-product copy for this layout (headline lines, the info block). Ingredient labels come from P0.
type Copy = { head: string[]; headPx?: number; line2: string; caps: string };
const COPY: Record<string, Copy> = {
  "ceg-ferulic": { head: ["CEG + Ferulic", "Complex"], line2: "Vitamin E, ferulic acid and green tea shield against environmental aggressors", caps: "AM + PM · 4–5 DROPS" },
  "hyla-complex": { head: ["Hyla Complex"], line2: "Oil-free · For dry, crepey skin", caps: "AM + PM · FINAL STEP" },
  "sun-shade-tint": { head: ["Sun Shade Tint", "SPF 40"], line2: "Vitamins C, E and ferulic acid help defend against sun-induced damage", caps: "EVERY MORNING" },
  "retinoid-body-serum": { head: ["Retinoid Brightening", "Body Serum"], headPx: 70, line2: "Crepey skin corrector · Elbows, knees, arms", caps: "NIGHTLY · SPF BY DAY" },
  "lip-rescue-am": { head: ["Lip Rescue AM"], line2: "Helps prevent fine lines and smooths lip texture", caps: "MORNINGS · UNDER LIP COLOUR" },
  "lip-rejuvenate-pm": { head: ["Lip Rejuvenate PM"], line2: "Smooths fine lines and supports firmness overnight", caps: "NIGHT ONLY" },
  "lip-duo": { head: ["Lip Rescue AM", "+ Lip Rejuvenate PM"], headPx: 64, line2: "Lips + the skin around them", caps: "AM BY DAY · PM AT NIGHT" },
};

// the arc: a big circle whose centre sits off the right edge; only its left flank shows, passing behind the product
const ACX = 1330, ACY = 650, AR = 780, TOPY = 330, BOTY = 960, FADE = 7; // degrees of fade at each end
// θ in degrees along the left flank: x = ACX − AR·cos θ, y = ACY + AR·sin θ (θ < 0 above the centre line, > 0 below)
const thAt = (y: number) => (Math.asin((y - ACY) / AR) * 180) / Math.PI;
const TH_TOP = thAt(TOPY), TH_BOT = thAt(BOTY);

export const IngredientArc: React.FC<{ product: string }> = ({ product }) => {
  useMontserrat();
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const P = P0[product], C = COPY[product];
  const pics: Pic[] = P.pics ?? [P];

  // product: centred right of the arc, width-capped so labels never touch it; BF float-in, blur -> sharp, then bob + sway
  const GAP = 26, aspect = pics.reduce((t, q) => t + q.iw / q.ih, 0);
  const ph = Math.min(600, (330 - GAP * (pics.length - 1)) / aspect), pw = ph * aspect + GAP * (pics.length - 1);
  const PCX = 760, floor = 975, px = PCX - pw / 2, ptop = floor - ph;
  const B0 = 14, up = quint(clamp((f - B0) / 45)), sharp = clamp((f - B0) / 52), held = clamp((f - B0 - 30) / 30);
  const bob = Math.sin(((f - B0) / 120) * Math.PI * 2) * 8 * held, sway = Math.sin(((f - B0) / 180) * Math.PI * 2) * 0.5 * held;
  const py = ptop + (1 - up) * (H - ptop + 40) + bob;

  // nodes glide down the arc (top -> bottom), evenly spaced, a whole number of cycles per piece so it loops
  const N = P.ingredients.length;
  const spacing = Math.max(16, 54 / N), span = N * spacing;
  const cycles = Math.max(1, Math.round((durationInFrames / FPS) * 7.5 / span));   // ~7.5°/s: each label is on screen ~8 s
  const t = (f / durationInFrames) * cycles * span;
  const arcIn = quint(clamp((f - 30) / 40));                                          // the arc draws on after the headline
  const nodes = P.ingredients.map((ing, i) => {
    const th = TH_TOP - 4 + ((t + i * spacing) % span);                              // increasing = moving down the arc
    const r = (th * Math.PI) / 180, x = ACX - AR * Math.cos(r), y = ACY + AR * Math.sin(r);
    const vis = clamp((th - TH_TOP) / FADE) * clamp((TH_BOT - th) / FADE);
    return { ing, x, y, vis: vis * arcIn };
  });
  // circle path (only the left flank is on screen)
  // only the stretch beside the product, its ends fading out: the line never runs into the headline or the info block
  const pt = (th: number) => { const r = (th * Math.PI) / 180; return [ACX - AR * Math.cos(r), ACY + AR * Math.sin(r)]; };
  const [ax0, ay0] = pt(TH_TOP - 2), [ax1, ay1] = pt(TH_BOT + 2);
  const arcPath = `M ${ax0} ${ay0} A ${AR} ${AR} 0 0 0 ${ax1} ${ay1}`;
  const arcLen = (AR * (TH_BOT - TH_TOP + 4) * Math.PI) / 180;
  const T: React.CSSProperties = { fontFamily: "Montserrat", color: NAVY, textAlign: "center", lineHeight: 1.15, margin: 0 };
  const k = 0.8, I0 = 58;

  return (
    <AbsoluteFill style={{ background: "#eef2f6", overflow: "hidden" }}>
      <FlowingImage piece={TILE} width={W} height={H} fit="cover" sat={0.45} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,255,255,.55), rgba(255,255,255,.35) 55%, rgba(255,255,255,.6))" }} />

      <Img src={staticFile("sunshade/logo.png")} style={{ position: "absolute", left: (W - 240) / 2, top: 40, width: 240, ...enter(f, 0) }} />
      <div style={{ position: "absolute", left: 0, width: W, top: 150, ...blurSlide(f, 8) }}>
        {C.head.map((l) => <p key={l} style={{ ...T, fontWeight: 700, fontSize: C.headPx ?? 84, lineHeight: 1.0, letterSpacing: "-0.04em" }}>{l}</p>)}
      </div>

      {/* arc + nodes: behind the product */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="arcfade" gradientUnits="userSpaceOnUse" x1="0" y1={ay0} x2="0" y2={ay1}>
            <stop offset="0" stopColor={NAVY} stopOpacity="0" /><stop offset="0.14" stopColor={NAVY} stopOpacity="1" />
            <stop offset="0.86" stopColor={NAVY} stopOpacity="1" /><stop offset="1" stopColor={NAVY} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={arcPath} fill="none" stroke="url(#arcfade)" strokeOpacity={0.36} strokeWidth={1.4} strokeDasharray={`${arcLen * arcIn} ${arcLen}`} />
        {nodes.map((n) => n.vis > 0 && (
          <circle key={n.ing.name} cx={n.x} cy={n.y} r={9} fill="#f4f7fb" stroke={NAVY} strokeOpacity={0.55} strokeWidth={1.4} opacity={n.vis} />
        ))}
      </svg>

      {pics.map((q, i) => {
        const qw = ph * q.iw / q.ih, qx = px + pics.slice(0, i).reduce((s, r) => s + ph * r.iw / r.ih + GAP, 0);
        return <Img key={q.img} src={staticFile(q.img)} style={{ position: "absolute", left: qx, top: py, width: qw, height: ph,
          transform: `rotate(${sway}deg)`, transformOrigin: "50% 85%", opacity: clamp((f - B0) / 10),
          filter: `blur(${(1 - sharp) * 16}px) drop-shadow(0 30px 36px rgba(15,27,51,${0.22 * up}))` }} />;
      })}

      {/* labels: upright, to the left of their node, never over the arc or the product */}
      {nodes.map((n) => n.vis > 0 && (
        <div key={n.ing.name} style={{ position: "absolute", left: n.x - 34 - 300, top: n.y - 19, width: 300, opacity: n.vis }}>
          <div style={{ fontFamily: "Montserrat", fontWeight: 600, fontSize: 27, lineHeight: 1.15, color: NAVY, letterSpacing: "-0.01em" }}>{n.ing.name}</div>
          {n.ing.benefit && <div style={{ fontFamily: "Montserrat", fontWeight: 400, fontSize: 18.5, lineHeight: 1.35, color: "rgba(15,27,51,.66)", marginTop: 6 }}>{n.ing.benefit}</div>}
        </div>
      ))}

      <div style={{ position: "absolute", left: 90, width: W - 180, top: 1015, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <p style={{ ...T, ...enter(f, I0), fontSize: 50 * k, fontWeight: 600 }}>{P.sub}</p>
        <p style={{ ...T, ...enter(f, I0 + 6), fontSize: 30 * k, fontWeight: 500, marginTop: 10 * k, lineHeight: 1.3 }}>{C.line2}</p>
        <p style={{ ...T, ...enter(f, I0 + 12), fontSize: 36 * k, fontWeight: 600, letterSpacing: 4 * k, marginTop: 16 * k }}>{C.caps}</p>
        <div style={{ ...enter(f, I0 + 18), marginTop: 22 * k, border: `2px solid ${NAVY}`, borderRadius: 999, padding: `${12 * k}px ${48 * k}px` }}>
          <p style={{ ...T, fontSize: 30 * k, fontWeight: 600, letterSpacing: 2.5 * k }}>SHOP NOW</p>
        </div>
        <p style={{ ...T, ...enter(f, I0 + 24), fontSize: 28 * k, fontWeight: 400, marginTop: 14 * k }}>drarielostadskincare.com</p>
      </div>
    </AbsoluteFill>
  );
};
