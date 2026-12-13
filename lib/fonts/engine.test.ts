import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { blendGlyph, matchGlyphs, outlineDistance, outlineSamples, overlapDistance, rasterize, type Glyph } from "./engine";
import { glyphFromFont, parseFont } from "./load";

const CHARS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const dir = join(process.cwd(), "public", "fonts-lab");
const load = (file: string) => {
  const buf = readFileSync(join(dir, file));
  return parseFont(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer);
};
const fonts = {
  lato: load("Lato-Regular.ttf"),
  serif: load("DMSerifDisplay-Regular.ttf"),
  poppins: load("Poppins-Regular.ttf"),
  mono: load("SpaceMono-Regular.ttf"),
};
const overlap = (a: Glyph, b: Glyph) => overlapDistance(rasterize(a), rasterize(b));
const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length;

for (const [na, nb] of [
  ["lato", "serif"],
  ["poppins", "mono"],
  ["serif", "mono"],
] as const) {
  test(`${na} × ${nb}: compatible, exact at the ends, distinct in the middle`, () => {
    const atA: number[] = [];
    const atB: number[] = [];
    const midA: number[] = [];
    const midB: number[] = [];
    const parents: number[] = [];
    const outline: number[] = [];
    let unmatched = 0;
    for (const ch of CHARS) {
      const a = glyphFromFont(fonts[na], ch);
      const b = glyphFromFont(fonts[nb], ch);
      assert.ok(a && b, `missing ${ch}`);
      const m = matchGlyphs(a, b);
      for (const p of m.pairs) {
        assert.equal(p.a.length, p.b.length, `${ch}: segment counts differ`);
        if (p.source !== "both") unmatched++;
      }
      const mid = blendGlyph(m, 0.5);
      for (const c of mid.contours) for (const s of c) for (const pt of s) assert.ok(Number.isFinite(pt[0]) && Number.isFinite(pt[1]), `${ch}: NaN`);
      atA.push(overlap(blendGlyph(m, 0), a));
      atB.push(overlap(blendGlyph(m, 1), b));
      midA.push(overlap(mid, a));
      midB.push(overlap(mid, b));
      parents.push(overlap(a, b));
      outline.push(outlineDistance(outlineSamples(a), outlineSamples(b)));
    }
    const r = (v: number) => v.toFixed(4);
    console.log(
      `${na}×${nb}: d(F0,A) mean ${r(mean(atA))} max ${r(Math.max(...atA))} | d(F1,B) mean ${r(mean(atB))} max ${r(Math.max(...atB))} | ` +
        `d(A,B) ${r(mean(parents))} outline ${r(mean(outline))} | d(F½,A) ${r(mean(midA))} d(F½,B) ${r(mean(midB))} | unmatched contours ${unmatched}`,
    );
    assert.ok(Math.max(...atA) < 0.02, "t=0 must reproduce parent A");
    assert.ok(Math.max(...atB) < 0.02, "t=1 must reproduce parent B");
    assert.ok(mean(midA) > 0.02 && mean(midB) > 0.02, "the midpoint must differ from both parents");
    assert.ok(mean(midA) < mean(parents) && mean(midB) < mean(parents), "the midpoint must sit between the parents");
  });
}
