import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SERIF, SANS, useExoFonts } from "../exo6/look";

// products/IngredientOrbit.tsx: one product post per product (Naim 2026-12-08).
// Motion: Are.na ref 54027352 (a big thin orbit with node dots carrying the key ingredients) + his curved-type GIF: the ingredient
// names ride a tilted 3D orbit as curved type and pass THROUGH the product (behind it on the back half, over it on the front half).
// Look: the feed's Black Friday post (serif DR. ARIEL OSTAD, spaced small caps, navy type, outline pill) in a light-blue space.
// Ingredient wording: research/ostad/products/ingredients.json (brand product pages only; shared claims stay shared, nothing invented).
// Seamless loop: one full orbit revolution per composition length.

export type Ingredient = { name: string; benefit?: string };
export type Pic = { img: string; iw: number; ih: number };
export type Product = Pic & {
  name: string[]; sub: string; size: string; ingredients: Ingredient[]; together?: string;
  orbit?: string[];   // words on the orbit (default: the ingredient names); same length as ingredients = the list follows the orbit
  chips?: string[];   // skin type / free-from / format tags, the brand's own words
  use?: string;       // how to use, from the product page
  pics?: Pic[];       // more than one product (the lip duo), side by side
  titlePx?: number;
};

export const PRODUCTS: Record<string, Product> = {
  "retinoid-body-serum": {
    img: "products/retinoid-body-serum.png", iw: 445, ih: 1800, name: ["Retinoid Brightening", "Body Serum"], sub: "Smooth, firm and visibly brighten uneven skin tone", size: "6.76 FL OZ / 200 ML",
    ingredients: [
      { name: "Gentle Retinol", benefit: "Encourages cell turnover and supports collagen" },
      { name: "Arbutase", benefit: "Targets dark spots and uneven pigmentation" },
    ],
    orbit: ["Crepey Skin Corrector", "Renewal + Brightening", "Elbows · Knees · Arms"],
    chips: ["Medical-grade yet tolerable", "Lightweight, fast-absorbing"],
    use: "Nightly or every other night · SPF by day",
  },
  "ceg-ferulic": {
    img: "products/ceg-ferulic.png", iw: 1061, ih: 1800, name: ["CEG + Ferulic", "Complex"], sub: "Antioxidant serum for daily use", size: "1 FL OZ / 30 ML",
    ingredients: [
      { name: "Vitamin C", benefit: "Illuminates the complexion and refines texture" },
      { name: "Vitamin E" }, { name: "Ferulic Acid" }, { name: "Green Tea Polyphenols" },
    ],
    together: "Vitamin E, ferulic acid and green tea shield against environmental aggressors",
    chips: ["All skin types", "Fragrance-free"],
    use: "AM + PM · 4–5 drops, face and neck",
  },
  "sun-shade-tint": {
    img: "products/sun-shade-tint.png", iw: 471, ih: 1800, name: ["Sun Shade Tint", "SPF 40"], sub: "Tinted mineral sunscreen with a matte finish", size: "1.75 OZ / 50 G",
    ingredients: [
      { name: "Zinc Oxide", benefit: "Broad-spectrum UVA / UVB protection" },
      { name: "Vitamin C" }, { name: "Vitamin E" }, { name: "Ferulic Acid" },
    ],
    together: "Vitamins C, E and ferulic acid help defend against sun-induced damage",
    chips: ["Fitzpatrick I–III", "Matte finish"],
    use: "Every morning · works under makeup",
  },
  "hyla-complex": {
    img: "products/hyla-complex.png", iw: 1369, ih: 1800, name: ["Hyla Complex"], sub: "Lightweight moisturizer that strengthens the skin barrier", size: "1.75 OZ / 50 G",
    ingredients: [
      { name: "Hyaluronic Acid", benefit: "Multi-molecular; holds 1,000× its weight in water" },
      { name: "Bioactive Peptides", benefit: "Support collagen and fortify the skin barrier" },
      { name: "Barrier Lipids", benefit: "Replenish the skin's natural barrier" },
    ],
    chips: ["Oil-free", "For dry, crepey skin"],
    use: "AM + PM · one pump, final step",
  },
  "lip-rejuvenate-pm": {
    img: "products/lip-rejuvenate-pm.png", iw: 366, ih: 1800, name: ["Lip Rejuvenate", "PM"], sub: "Intensive overnight lip treatment", size: "0.27 FL OZ / 8 ML",
    ingredients: [{ name: "Retinoids" }, { name: "Peptides" }, { name: "Barrier Complex" }],
    together: "Smooths fine lines and supports firmness overnight",
    chips: ["Night only", "Contains retinol"],
    use: "At night, lips and the skin around them",
  },
  "lip-rescue-am": {
    img: "products/lip-rescue-am.png", iw: 363, ih: 1800, name: ["Lip Rescue", "AM"], sub: "Daytime lip treatment with broad-spectrum SPF 30", size: "0.27 FL OZ / 8 ML",
    ingredients: [{ name: "SPF 30", benefit: "Protects lips from UVA / UVB damage" }, { name: "Vitamin C" }, { name: "Ferulic Acid" }],
    together: "Helps prevent fine lines and smooths lip texture",
    chips: ["Daytime", "Broad-spectrum SPF 30"],
    use: "Mornings · layers under lip colour",
  },
  "lip-duo": {
    img: "products/lip-rescue-am.png", iw: 363, ih: 1800, name: ["Lip Rescue AM +", "Lip Rejuvenate PM"], titlePx: 40,
    pics: [{ img: "products/lip-rescue-am.png", iw: 363, ih: 1800 }, { img: "products/lip-rejuvenate-pm.png", iw: 366, ih: 1800 }],
    sub: "Protects and smooths by day. Repairs and restores while you sleep", size: "2 × 0.27 FL OZ / 8 ML",
    ingredients: [
      { name: "Lip Rescue AM", benefit: "Broad-spectrum SPF 30 · Vitamin C · Ferulic Acid" },
      { name: "Lip Rejuvenate PM", benefit: "Retinoids · Peptides · Barrier Complex" },
    ],
    orbit: ["AM · Protect", "PM · Repair"],
    chips: ["Lips + the skin around them"],
    use: "AM by day · PM at night only",
  },
};

const NAVY = "#15264a", NAVY2 = "rgba(21,38,74,.62)", W = 1080, H = 1350, M = 96;
// orbit (3D circle, tilted), centred on the product
const CX = 738, R = 296, TILT = 0.28, PERSP = 1500, ROLL = -0.11, ORBIT_FONT = 25;

let canvas: HTMLCanvasElement | null = null;
const measure = (s: string, font: string) => {
  canvas = canvas ?? document.createElement("canvas");
  const c = canvas.getContext("2d")!; c.font = font; return c.measureText(s).width;
};

export const IngredientOrbit: React.FC<{ product: string }> = ({ product }) => {
  useExoFonts();
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const P = PRODUCTS[product];
  // product box: 700 px tall (wide jars a little shorter), standing on the floor line
  const pics = P.pics ?? [P], GAP = 34, aspect = pics.reduce((t, q) => t + q.iw / q.ih, 0);
  const ph = Math.min(700, (420 - GAP * (pics.length - 1)) / aspect), pw = ph * aspect + GAP * (pics.length - 1), floor = 1040; // width cap 420: wide jars never reach the list column
  const px = CX - pw / 2, py = floor - ph, CY = py + ph * 0.30;   // orbit rides the shoulder, clear of the label
  const spin = (frame / durationInFrames) * Math.PI * 2;
  const proj = (th: number) => {
    const x = R * Math.cos(th), y = R * Math.sin(th) * TILT, z = R * Math.sin(th) * Math.sqrt(1 - TILT * TILT);
    const s = PERSP / (PERSP - z);
    const rx = x * s, ry = y * s;
    return { x: CX + rx * Math.cos(ROLL) - ry * Math.sin(ROLL), y: CY + rx * Math.sin(ROLL) + ry * Math.cos(ROLL), z, s };
  };
  // orbit line, split into back (under the product) and front (over it)
  const seg = (front: boolean) => {
    let d = "", pen = false;
    for (let i = 0; i <= 360; i++) {
      const q = proj((i / 360) * Math.PI * 2);
      if ((q.z >= 0) === front) { d += `${pen ? "L" : "M"}${q.x.toFixed(1)},${q.y.toFixed(1)}`; pen = true; } else pen = false;
    }
    return d;
  };
  const words = P.orbit ?? P.ingredients.map((i) => i.name);
  const N = words.length, follows = N === P.ingredients.length;
  const font = `500 ${ORBIT_FONT}px neue-haas-grotesk-text, Inter, Arial`;
  type G = { ch: string; x: number; y: number; rot: number; s: number; z: number; f: number };
  const glyphs: G[] = [], nodes: { x: number; y: number; s: number; z: number }[] = [];
  const weights: number[] = [];
  words.forEach((word, i) => {
    const th0 = -spin + (i / N) * Math.PI * 2 + Math.PI / 2;     // node angle (front-most at +PI/2)
    const n = proj(th0); nodes.push(n);
    weights.push(Math.max(0, Math.cos(th0 - Math.PI / 2)) ** 6);
    let th = th0 - 26 / R;                                        // type starts just after the node; laid out so the FRONT reads left to right
    for (const ch of word.toUpperCase()) {
      const adv = measure(ch, font) + ORBIT_FONT * 0.16;          // tracked caps
      const mid = th - adv / 2 / R, a = proj(mid), b = proj(mid - 0.002);
      const edge = Math.abs(Math.cos(mid)), f = Math.min(1, Math.max(0, (0.86 - edge) / 0.22));   // fade where the ring turns edge-on
      glyphs.push({ ch, x: a.x, y: a.y, rot: Math.atan2(b.y - a.y, b.x - a.x), s: a.s, z: a.z, f: f * f * (3 - 2 * f) });
      th -= adv / R;
    }
  });
  const glyph = (g: G, k: number) => (
    <text key={k} x={0} y={0} transform={`translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) rotate(${(g.rot * 180 / Math.PI).toFixed(2)}) scale(${g.s.toFixed(3)})`}
      textAnchor="middle" dominantBaseline="central" fill={NAVY} opacity={(g.z >= 0 ? 0.92 : 0.32) * g.f}
      style={{ font, letterSpacing: 0 }}>{g.ch}</text>
  );
  const node = (n: { x: number; y: number; s: number; z: number }, k: number) => (
    <circle key={k} cx={n.x} cy={n.y} r={8 * n.s} fill="#f3f9fd" stroke={NAVY} strokeWidth={1.5 * n.s} opacity={n.z >= 0 ? 1 : 0.45} />
  );
  const Orbit: React.FC<{ front: boolean }> = ({ front }) => (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <path d={seg(front)} fill="none" stroke={NAVY} strokeWidth={front ? 1.6 : 1.2} opacity={front ? 0.55 : 0.28} />
      {glyphs.map((g, k) => ((g.z >= 0) === front ? glyph(g, k) : null))}
      {nodes.map((n, k) => ((n.z >= 0) === front ? node(n, k) : null))}
    </svg>
  );
  const caps = (px_: number, ls = "0.22em", c = NAVY): React.CSSProperties => ({ fontFamily: SANS, fontWeight: 500, fontSize: px_, letterSpacing: ls, textTransform: "uppercase", color: c, lineHeight: 1.2 });
  const glow = 0.5 + 0.5 * Math.sin(spin);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(120% 90% at 66% 44%, #f6fbfe 0%, #e4f1fa 38%, #c9e4f5 72%, #b4d8ef 100%)" }}>
      {/* depth: a soft light that breathes with the orbit, and a floor that falls off toward the viewer */}
      <div style={{ position: "absolute", left: CX - 420 + 30 * glow, top: CY - 470, width: 840, height: 840, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,255,255,.75), rgba(255,255,255,0) 62%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: floor - 160, bottom: 0, background: "linear-gradient(180deg, rgba(255,255,255,0), rgba(255,255,255,.42) 36%, rgba(255,255,255,.18) 62%, rgba(255,255,255,0))" }} />
      <Orbit front={false} />
      {/* contact shadow + faint reflection, then the product (photo untouched) */}
      <div style={{ position: "absolute", left: CX - pw * 0.62, top: floor - 14, width: pw * 1.24, height: 30, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(21,38,74,.30), rgba(21,38,74,0))" }} />
      {pics.map((q, i) => {
        const qw = ph * q.iw / q.ih, qx = px + pics.slice(0, i).reduce((t, r) => t + ph * r.iw / r.ih + GAP, 0);
        return (
          <React.Fragment key={q.img}>
            <Img src={staticFile(q.img)} style={{ position: "absolute", left: qx, top: floor, width: qw, height: ph, transform: "scaleY(-1)", opacity: 0.14,
              WebkitMaskImage: "linear-gradient(0deg, rgba(0,0,0,1), rgba(0,0,0,0) 20%)", maskImage: "linear-gradient(0deg, rgba(0,0,0,1), rgba(0,0,0,0) 20%)" }} />
            <Img src={staticFile(q.img)} style={{ position: "absolute", left: qx, top: py, width: qw, height: ph }} />
          </React.Fragment>
        );
      })}
      <Orbit front />
      {/* header: the Black Friday post's wordmark */}
      <div style={{ position: "absolute", left: M, top: M }}>
        <div style={{ fontFamily: SERIF, fontWeight: 500, fontSize: 34, letterSpacing: "0.14em", color: NAVY, lineHeight: 1 }}>DR. ARIEL OSTAD</div>
        <div style={{ ...caps(13, "0.42em", NAVY2), marginTop: 10 }}>Medical Grade Skincare</div>
      </div>
      {/* product + key ingredients, left column */}
      <div style={{ position: "absolute", left: M, top: 262, width: 336 }}>
        <div style={caps(15, "0.24em", NAVY2)}>Key ingredients</div>
        <div style={{ fontFamily: SERIF, fontWeight: 500, fontSize: P.titlePx ?? 52, lineHeight: 1.0, letterSpacing: "-0.01em", color: NAVY, marginTop: 16 }}>
          {P.name.map((l) => <div key={l}>{l}</div>)}
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 400, fontSize: 21, lineHeight: 1.35, color: NAVY2, marginTop: 16 }}>{P.sub}</div>
        {P.chips && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 16 }}>
            {P.chips.map((c) => <div key={c} style={{ ...caps(11.5, "0.16em"), border: "1px solid rgba(21,38,74,.35)", borderRadius: 40, padding: "7px 12px 6px", background: "rgba(255,255,255,.35)" }}>{c}</div>)}
          </div>
        )}
        <div style={{ height: 1, background: "rgba(21,38,74,.2)", margin: "30px 0 8px" }} />
        {P.ingredients.map((ing, i) => (
          <div key={ing.name} style={{ display: "flex", gap: 14, padding: "14px 0", borderBottom: "1px solid rgba(21,38,74,.14)", opacity: follows ? 0.5 + 0.5 * weights[i] : 1 }}>
            <div style={{ width: 12, height: 12, borderRadius: 6, marginTop: 7, flex: "none", border: `1.5px solid ${NAVY}`, background: `rgba(21,38,74,${follows ? weights[i] : 0.85})` }} />
            <div>
              <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 23, color: NAVY, lineHeight: 1.2 }}>{ing.name}</div>
              {ing.benefit && <div style={{ fontFamily: SANS, fontWeight: 400, fontSize: 18, color: NAVY2, lineHeight: 1.3, marginTop: 4, opacity: follows ? Math.min(1, weights[i] * 2.2) : 1 }}>{ing.benefit}</div>}
            </div>
          </div>
        ))}
        {P.together && <div style={{ fontFamily: SANS, fontWeight: 400, fontSize: 18, lineHeight: 1.35, color: NAVY2, marginTop: 14 }}>{P.together}</div>}
        {P.use && (
          <div style={{ marginTop: 26 }}>
            <div style={caps(12.5, "0.24em", NAVY2)}>How to use</div>
            <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 18, lineHeight: 1.35, color: NAVY, marginTop: 6 }}>{P.use}</div>
          </div>
        )}
      </div>
      {/* footer */}
      <div style={{ position: "absolute", left: M, right: M, bottom: 84, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={caps(14, "0.24em", NAVY2)}>{P.size}</div>
        <div style={{ ...caps(14, "0.26em"), border: `1.2px solid ${NAVY}`, padding: "11px 22px 10px" }}>Shop now</div>
        <div style={caps(14, "0.18em", NAVY2)}>drarielostadskincare.com</div>
      </div>
    </AbsoluteFill>
  );
};
