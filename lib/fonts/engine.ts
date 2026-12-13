// Font synthesis engine: makes two unrelated glyph outlines point-compatible, blends them,
// and measures how far a glyph sits from another. Pure geometry, no DOM and no font parser.
// Units are 1000 per em, y up.

export type Pt = readonly [number, number];
export type Seg = readonly [Pt, Pt, Pt, Pt];
export type Contour = Seg[];

export interface Glyph {
  contours: Contour[];
  advance: number;
}

export interface PathCommand {
  type: string;
  x?: number;
  y?: number;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
}

const STEPS = 12; // flattening steps per cubic
const SAMPLES = 128; // arc-length samples per contour used for alignment
const MERGE_EPS = 0.025; // nodes of A and B closer than this (fraction of contour length) become one
const TANGENT_WEIGHT = 0.05;
const IDENTITY_MIX = 0.1; // keeps the warp strictly increasing
const UNMATCHED_COST = 0.5;

const lerpPt = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const frac = (x: number) => x - Math.floor(x);

function lineSeg(a: Pt, b: Pt): Seg {
  return [a, lerpPt(a, b, 1 / 3), lerpPt(a, b, 2 / 3), b];
}

/** Path commands (lines, quadratics, cubics) to closed contours of cubics. */
export function contoursFromCommands(cmds: PathCommand[], flipY: boolean): Contour[] {
  const out: Contour[] = [];
  let cur: Seg[] = [];
  let start: Pt | null = null;
  let pen: Pt = [0, 0];
  const pt = (x = 0, y = 0): Pt => [x, flipY ? -y : y];
  const close = () => {
    if (start && cur.length) {
      if (dist(pen, start) > 1e-6) cur.push(lineSeg(pen, start));
      out.push(cur);
    }
    cur = [];
    start = null;
  };
  for (const c of cmds) {
    if (c.type === "M") {
      close();
      start = pen = pt(c.x, c.y);
    } else if (c.type === "L") {
      const p = pt(c.x, c.y);
      if (dist(pen, p) > 1e-6) cur.push(lineSeg(pen, p));
      pen = p;
    } else if (c.type === "Q") {
      const q = pt(c.x1, c.y1);
      const p = pt(c.x, c.y);
      cur.push([pen, lerpPt(pen, q, 2 / 3), lerpPt(p, q, 2 / 3), p]);
      pen = p;
    } else if (c.type === "C") {
      const p = pt(c.x, c.y);
      cur.push([pen, pt(c.x1, c.y1), pt(c.x2, c.y2), p]);
      pen = p;
    } else if (c.type === "Z") {
      close();
    }
  }
  close();
  return out.filter((c) => Math.abs(polyArea(flatten(c))) > 1);
}

function evalSeg(s: Seg, t: number): Pt {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return [a * s[0][0] + b * s[1][0] + c * s[2][0] + d * s[3][0], a * s[0][1] + b * s[1][1] + c * s[2][1] + d * s[3][1]];
}

function splitSeg(s: Seg, t: number): [Seg, Seg] {
  const ab = lerpPt(s[0], s[1], t);
  const bc = lerpPt(s[1], s[2], t);
  const cd = lerpPt(s[2], s[3], t);
  const abc = lerpPt(ab, bc, t);
  const bcd = lerpPt(bc, cd, t);
  const m = lerpPt(abc, bcd, t);
  return [
    [s[0], ab, abc, m],
    [m, bcd, cd, s[3]],
  ];
}

function subSeg(s: Seg, t0: number, t1: number): Seg {
  if (t1 <= t0) {
    const p = evalSeg(s, t0);
    return [p, p, p, p];
  }
  const left = t1 >= 1 ? s : splitSeg(s, t1)[0];
  return t0 <= 0 ? left : splitSeg(left, t0 / t1)[1];
}

function reverseContour(c: Contour): Contour {
  return c.map((s): Seg => [s[3], s[2], s[1], s[0]]).reverse();
}

function flatten(c: Contour, steps = STEPS): Pt[] {
  const pts: Pt[] = [];
  for (const s of c) for (let i = 0; i < steps; i++) pts.push(evalSeg(s, i / steps));
  return pts;
}

function polyArea(p: Pt[]): number {
  let a = 0;
  for (let i = 0; i < p.length; i++) {
    const q = p[(i + 1) % p.length];
    a += p[i][0] * q[1] - q[0] * p[i][1];
  }
  return a / 2;
}

function pointInPoly(pt: Pt, poly: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i];
    const b = poly[j];
    if (a[1] > pt[1] !== b[1] > pt[1] && pt[0] < ((b[0] - a[0]) * (pt[1] - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}

interface Box {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

function boxOf(pts: Pt[]): Box {
  const b = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  for (const p of pts) {
    if (p[0] < b.minX) b.minX = p[0];
    if (p[0] > b.maxX) b.maxX = p[0];
    if (p[1] < b.minY) b.minY = p[1];
    if (p[1] > b.maxY) b.maxY = p[1];
  }
  return b;
}

/** A contour re-oriented to positive area, with an arc-length parameterisation. */
interface Info {
  segs: Seg[];
  cum: number[]; // cumulative length at each node, length n + 1
  tables: Float64Array[]; // per segment, cumulative length at k / STEPS
  total: number;
  poly: Pt[];
  box: Box;
  hole: boolean;
}

function buildInfo(contour: Contour): Info {
  const segs = polyArea(flatten(contour)) < 0 ? reverseContour(contour) : contour;
  const cum = [0];
  const tables: Float64Array[] = [];
  for (const s of segs) {
    const tb = new Float64Array(STEPS + 1);
    let prev = s[0];
    for (let i = 1; i <= STEPS; i++) {
      const p = evalSeg(s, i / STEPS);
      tb[i] = tb[i - 1] + dist(prev, p);
      prev = p;
    }
    tables.push(tb);
    cum.push(cum[cum.length - 1] + tb[STEPS]);
  }
  const poly = flatten(segs);
  return { segs, cum, tables, total: cum[cum.length - 1], poly, box: boxOf(poly), hole: false };
}

function segAt(info: Info, len: number): number {
  let lo = 0;
  let hi = info.segs.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (info.cum[mid] <= len) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

/** Curve parameter at a given length along one segment. */
function localT(info: Info, k: number, len: number): number {
  const tb = info.tables[k];
  if (len <= 0) return 0;
  if (len >= tb[STEPS]) return 1;
  let i = 1;
  while (tb[i] < len) i++;
  const span = tb[i] - tb[i - 1];
  return (i - 1 + (span > 0 ? (len - tb[i - 1]) / span : 0)) / STEPS;
}

function pointAt(info: Info, s: number): Pt {
  const len = frac(s) * info.total;
  const k = segAt(info, len);
  return evalSeg(info.segs[k], localT(info, k, len - info.cum[k]));
}

/** The piece of the contour between two arc fractions that lie inside one segment. */
function piece(info: Info, s0: number, s1: number): Seg {
  if (s1 - s0 < 1e-9) {
    const p = pointAt(info, s0);
    return [p, p, p, p];
  }
  const half = ((s1 - s0) * info.total) / 2;
  const mid = frac((s0 + s1) / 2) * info.total;
  const k = segAt(info, mid);
  return subSeg(info.segs[k], localT(info, k, mid - half - info.cum[k]), localT(info, k, mid + half - info.cum[k]));
}

interface Feat {
  x: number;
  y: number;
  tx: number;
  ty: number;
}

function features(info: Info): Feat[] {
  const { box } = info;
  const cx = (box.minX + box.maxX) / 2;
  const cy = (box.minY + box.maxY) / 2;
  const size = Math.max(box.maxX - box.minX, box.maxY - box.minY) || 1;
  const pts: Pt[] = [];
  for (let i = 0; i < SAMPLES; i++) pts.push(pointAt(info, i / SAMPLES));
  return pts.map((p, i) => {
    const a = pts[(i + SAMPLES - 1) % SAMPLES];
    const b = pts[(i + 1) % SAMPLES];
    const l = dist(a, b) || 1;
    return { x: (p[0] - cx) / size, y: (p[1] - cy) / size, tx: (b[0] - a[0]) / l, ty: (b[1] - a[1]) / l };
  });
}

function featCost(a: Feat, b: Feat): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy + TANGENT_WEIGHT * (1 - (a.tx * b.tx + a.ty * b.ty));
}

/**
 * Cyclic alignment of two contours. Returns the rotation of B (in samples) and a strictly
 * increasing map from sample positions on A to sample positions on B after that rotation.
 */
function align(fa: Feat[], fb: Feat[]): { rot: number; map: Float64Array } {
  const M = SAMPLES;
  const rough: { r: number; c: number }[] = [];
  for (let r = 0; r < M; r += 4) {
    let c = 0;
    for (let i = 0; i < M; i += 2) c += featCost(fa[i], fb[(i + r) % M]);
    rough.push({ r, c });
  }
  rough.sort((p, q) => p.c - q.c);

  const W = M + 1;
  const D = new Float64Array(W * W);
  let best = { cost: Infinity, rot: 0, map: new Float64Array(W) };
  for (const { r } of rough.slice(0, 3)) {
    for (let i = 0; i < W; i++) {
      for (let j = 0; j < W; j++) {
        const c = featCost(fa[i % M], fb[(j + r) % M]);
        let prev = 0;
        if (i > 0 || j > 0) {
          prev = Infinity;
          if (i > 0 && j > 0) prev = D[(i - 1) * W + j - 1];
          if (i > 0 && D[(i - 1) * W + j] < prev) prev = D[(i - 1) * W + j];
          if (j > 0 && D[i * W + j - 1] < prev) prev = D[i * W + j - 1];
        }
        D[i * W + j] = c + prev;
      }
    }
    const cost = D[W * W - 1];
    if (cost >= best.cost) continue;
    const sum = new Float64Array(W);
    const cnt = new Float64Array(W);
    let i = M;
    let j = M;
    for (;;) {
      sum[i] += j;
      cnt[i]++;
      if (i === 0 && j === 0) break;
      let ni = i;
      let nj = j;
      let v = Infinity;
      if (i > 0 && j > 0) {
        v = D[(i - 1) * W + j - 1];
        ni = i - 1;
        nj = j - 1;
      }
      if (i > 0 && D[(i - 1) * W + j] < v) {
        v = D[(i - 1) * W + j];
        ni = i - 1;
        nj = j;
      }
      if (j > 0 && D[i * W + j - 1] < v) {
        ni = i;
        nj = j - 1;
      }
      i = ni;
      j = nj;
    }
    const map = new Float64Array(W);
    for (let k = 0; k < W; k++) map[k] = (1 - IDENTITY_MIX) * (sum[k] / cnt[k]) + IDENTITY_MIX * k;
    map[0] = 0;
    map[M] = M;
    best = { cost, rot: r, map };
  }
  return best;
}

function warp(map: Float64Array, s: number): number {
  const x = Math.min(Math.max(s, 0), 1) * SAMPLES;
  const i = Math.min(Math.floor(x), SAMPLES - 1);
  return (map[i] + (map[i + 1] - map[i]) * (x - i)) / SAMPLES;
}

function unwarp(map: Float64Array, s: number): number {
  const y = Math.min(Math.max(s, 0), 1) * SAMPLES;
  let lo = 0;
  let hi = SAMPLES - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (map[mid] <= y) lo = mid;
    else hi = mid - 1;
  }
  const span = map[lo + 1] - map[lo];
  return (lo + (span > 0 ? (y - map[lo]) / span : 0)) / SAMPLES;
}

/** Splits both contours at a shared list of breakpoints so they have the same segment count. */
function matchContours(a: Info, b: Info): { a: Seg[]; b: Seg[] } {
  const { rot, map } = align(features(a), features(b));
  const rotFrac = rot / SAMPLES;
  type BP = { sa: number; sb: number; from: "a" | "b" | "ab" };
  const bps: BP[] = [];
  for (let k = 0; k < a.segs.length; k++) {
    const sa = a.cum[k] / a.total;
    bps.push({ sa, sb: warp(map, sa), from: "a" });
  }
  for (let k = 0; k < b.segs.length; k++) {
    const sb = frac(b.cum[k] / b.total - rotFrac);
    bps.push({ sa: unwarp(map, sb), sb, from: "b" });
  }
  bps.sort((p, q) => p.sa - q.sa || p.sb - q.sb);

  const merged: BP[] = [];
  for (const bp of bps) {
    const last = merged[merged.length - 1];
    if (last && last.from !== "ab" && last.from !== bp.from && bp.sa - last.sa < MERGE_EPS && Math.abs(bp.sb - last.sb) < MERGE_EPS) {
      merged[merged.length - 1] = { sa: last.from === "a" ? last.sa : bp.sa, sb: last.from === "b" ? last.sb : bp.sb, from: "ab" };
    } else {
      merged.push(bp);
    }
  }
  // Merging can leave sb slightly out of order next to a merged node; restore monotonicity.
  for (let k = 1; k < merged.length; k++) if (merged[k].sb < merged[k - 1].sb) merged[k].sb = merged[k - 1].sb;

  const outA: Seg[] = [];
  const outB: Seg[] = [];
  for (let k = 0; k < merged.length; k++) {
    const p = merged[k];
    const last = k === merged.length - 1;
    const q = last ? merged[0] : merged[k + 1];
    outA.push(piece(a, p.sa, q.sa + (last ? 1 : 0)));
    outB.push(piece(b, p.sb + rotFrac, q.sb + rotFrac + (last ? 1 : 0)));
  }
  return { a: outA, b: outB };
}

export interface MatchedPair {
  a: Seg[];
  b: Seg[];
  hole: boolean;
  /** "both" when the contour exists in both parents, otherwise the parent that owns it. */
  source: "both" | "a" | "b";
}

export interface MatchedGlyph {
  pairs: MatchedPair[];
  advA: number;
  advB: number;
}

function glyphInfos(g: Glyph): { infos: Info[]; box: Box } {
  const infos = g.contours.map(buildInfo);
  infos.forEach((c, i) => {
    let depth = 0;
    infos.forEach((o, j) => {
      if (i !== j && pointInPoly(c.poly[0], o.poly)) depth++;
    });
    c.hole = depth % 2 === 1;
  });
  return { infos, box: boxOf(infos.flatMap((c) => c.poly)) };
}

/** Position and size of a contour inside its glyph's bounding box, each in 0..1. */
function placement(c: Info, g: Box) {
  const gw = g.maxX - g.minX || 1;
  const gh = g.maxY - g.minY || 1;
  return {
    cx: ((c.box.minX + c.box.maxX) / 2 - g.minX) / gw,
    cy: ((c.box.minY + c.box.maxY) / 2 - g.minY) / gh,
    w: (c.box.maxX - c.box.minX) / gw,
    h: (c.box.maxY - c.box.minY) / gh,
  };
}

function collapsed(c: Info, from: Box, to: Box, hasTarget: boolean): Seg[] {
  const p = placement(c, from);
  const pt: Pt = hasTarget
    ? [to.minX + p.cx * (to.maxX - to.minX), to.minY + p.cy * (to.maxY - to.minY)]
    : [(c.box.minX + c.box.maxX) / 2, (c.box.minY + c.box.maxY) / 2];
  return c.segs.map((): Seg => [pt, pt, pt, pt]);
}

/** Pairs up the contours of two glyphs and makes every pair point-compatible. */
export function matchGlyphs(ga: Glyph, gb: Glyph): MatchedGlyph {
  const A = glyphInfos(ga);
  const B = glyphInfos(gb);
  const candidates: { i: number; j: number; cost: number }[] = [];
  A.infos.forEach((ca, i) => {
    const pa = placement(ca, A.box);
    B.infos.forEach((cb, j) => {
      if (ca.hole !== cb.hole) return;
      const pb = placement(cb, B.box);
      const cost = Math.hypot(pa.cx - pb.cx, pa.cy - pb.cy) + 0.5 * (Math.abs(pa.w - pb.w) + Math.abs(pa.h - pb.h));
      if (cost < UNMATCHED_COST) candidates.push({ i, j, cost });
    });
  });
  candidates.sort((p, q) => p.cost - q.cost);
  const usedA = new Set<number>();
  const usedB = new Set<number>();
  const pairs: MatchedPair[] = [];
  for (const { i, j } of candidates) {
    if (usedA.has(i) || usedB.has(j)) continue;
    usedA.add(i);
    usedB.add(j);
    pairs.push({ ...matchContours(A.infos[i], B.infos[j]), hole: A.infos[i].hole, source: "both" });
  }
  A.infos.forEach((c, i) => {
    if (!usedA.has(i)) pairs.push({ a: c.segs, b: collapsed(c, A.box, B.box, B.infos.length > 0), hole: c.hole, source: "a" });
  });
  B.infos.forEach((c, j) => {
    if (!usedB.has(j)) pairs.push({ a: collapsed(c, B.box, A.box, A.infos.length > 0), b: c.segs, hole: c.hole, source: "b" });
  });
  return { pairs, advA: ga.advance, advB: gb.advance };
}

/** F(t) = (1 - t)·A + t·B on every control point. t outside 0..1 extrapolates. */
export function blendGlyph(m: MatchedGlyph, t: number): Glyph {
  const contours = m.pairs.map((p) => {
    const segs = p.a.map((sa, k): Seg => {
      const sb = p.b[k];
      return [lerpPt(sa[0], sb[0], t), lerpPt(sa[1], sb[1], t), lerpPt(sa[2], sb[2], t), lerpPt(sa[3], sb[3], t)];
    });
    return p.hole ? reverseContour(segs) : segs;
  });
  return { contours, advance: m.advA + (m.advB - m.advA) * t };
}

export function glyphToSvgPath(g: Glyph, dx = 0): string {
  const n = (v: number) => Math.round(v * 10) / 10;
  let d = "";
  for (const c of g.contours) {
    if (!c.length) continue;
    d += `M${n(c[0][0][0] + dx)} ${n(-c[0][0][1])}`;
    for (const s of c) d += `C${n(s[1][0] + dx)} ${n(-s[1][1])} ${n(s[2][0] + dx)} ${n(-s[2][1])} ${n(s[3][0] + dx)} ${n(-s[3][1])}`;
    d += "Z";
  }
  return d;
}

// ---------------------------------------------------------------- distance

export const RASTER_RES = 96;
const FRAME = 1500; // the em box plus margin, in font units
const FRAME_X0 = -250;
const FRAME_Y0 = -400;

/** Horizontal shift that centres a glyph's advance in the em box, so widths compare fairly. */
const centreShift = (g: Glyph) => (1000 - g.advance) / 2;

/** Filled pixels of a glyph (nonzero winding) on a RASTER_RES square grid. */
export function rasterize(g: Glyph): Uint8Array {
  const res = RASTER_RES;
  const cell = FRAME / res;
  const out = new Uint8Array(res * res);
  const shift = centreShift(g);
  const edges: [number, number, number, number][] = [];
  for (const c of g.contours) {
    const p = flatten(c, 8);
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length];
      if (p[i][1] !== q[1]) edges.push([p[i][0] + shift, p[i][1], q[0] + shift, q[1]]);
    }
  }
  const hits: [number, number][] = [];
  for (let row = 0; row < res; row++) {
    const y = FRAME_Y0 + (row + 0.5) * cell;
    hits.length = 0;
    for (const [x0, y0, x1, y1] of edges) {
      if (y0 <= y === y1 <= y) continue;
      hits.push([x0 + ((y - y0) / (y1 - y0)) * (x1 - x0), y1 > y0 ? 1 : -1]);
    }
    hits.sort((a, b) => a[0] - b[0]);
    let wind = 0;
    for (let h = 0; h < hits.length - 1; h++) {
      wind += hits[h][1];
      if (wind === 0) continue;
      const c0 = Math.max(0, Math.ceil((hits[h][0] - FRAME_X0) / cell - 0.5));
      const c1 = Math.min(res - 1, Math.floor((hits[h + 1][0] - FRAME_X0) / cell - 0.5));
      for (let col = c0; col <= c1; col++) out[row * res + col] = 1;
    }
  }
  return out;
}

/** Shape-overlap distance: 1 − (shared area ÷ combined area). 0 is identical, 1 is disjoint. */
export function overlapDistance(a: Uint8Array, b: Uint8Array): number {
  let inter = 0;
  let union = 0;
  for (let i = 0; i < a.length; i++) {
    inter += a[i] & b[i];
    union += a[i] | b[i];
  }
  return union ? 1 - inter / union : 0;
}

/** Points spread along a glyph's outline, centred like the raster. */
export function outlineSamples(g: Glyph): Pt[] {
  const shift = centreShift(g);
  return g.contours.flatMap((c) => flatten(c, 4).map((p): Pt => [p[0] + shift, p[1]]));
}

/** Outline distance: mean gap between the two outlines, as a fraction of the em. */
export function outlineDistance(a: Pt[], b: Pt[]): number {
  if (!a.length || !b.length) return a.length === b.length ? 0 : 1;
  const oneWay = (p: Pt[], q: Pt[]) => {
    let sum = 0;
    for (const u of p) {
      let best = Infinity;
      for (const v of q) {
        const d = (u[0] - v[0]) * (u[0] - v[0]) + (u[1] - v[1]) * (u[1] - v[1]);
        if (d < best) best = d;
      }
      sum += Math.sqrt(best);
    }
    return sum / p.length;
  };
  return (oneWay(a, b) + oneWay(b, a)) / 2 / 1000;
}
