"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import {
  blendGlyph,
  glyphToSvgPath,
  matchGlyphs,
  outlineDistance,
  outlineSamples,
  overlapDistance,
  rasterize,
  type Glyph,
  type MatchedGlyph,
  type Pt,
} from "@/lib/fonts/engine";
import { fontLicence, fontName, glyphFromFont, isOpenLicence, parseFont, type Font } from "@/lib/fonts/load";

// The distance is averaged over this set, whatever the preview text says.
const METRIC_CHARS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const BUNDLED = ["Lato-Regular.ttf", "DMSerifDisplay-Regular.ttf", "Poppins-Regular.ttf", "SpaceMono-Regular.ttf"];

interface Loaded {
  id: string;
  name: string;
  font: Font;
  open: boolean;
}

interface Entry {
  a: Glyph;
  b: Glyph;
  matched: MatchedGlyph;
  rasterA: Uint8Array;
  rasterB: Uint8Array;
  samplesA: Pt[];
  samplesB: Pt[];
}

const mean = (v: number[]) => (v.length ? v.reduce((s, x) => s + x, 0) / v.length : 0);
const pct = (v: number) => `${(v * 100).toFixed(1)}%`;

function Line({ glyphs, width, fill }: { glyphs: Glyph[]; width: number; fill: string }) {
  let x = 0;
  let d = "";
  for (const g of glyphs) {
    d += glyphToSvgPath(g, x);
    x += g.advance;
  }
  const pad = (width - x) / 2;
  return (
    <svg viewBox={`${-pad - 40} -1000 ${width + 80} 1320`} style={{ display: "block", width: "100%", height: "auto" }} role="img">
      <path d={d} fill={fill} />
    </svg>
  );
}

function Meter({ label, value, tau, max }: { label: string; value: number; tau: number; max: number }) {
  const pass = value >= tau;
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
        <span>{label}</span>
        <span style={{ color: pass ? "#0a7a2f" : "#b00020" }}>
          {pct(value)} {pass ? "clears" : "below"} threshold
        </span>
      </div>
      <div style={{ position: "relative", height: 10, background: "#eee" }}>
        <div style={{ width: `${Math.min(100, (value / max) * 100)}%`, height: "100%", background: pass ? "#0a7a2f" : "#b00020" }} />
        <div style={{ position: "absolute", top: -3, bottom: -3, left: `${Math.min(100, (tau / max) * 100)}%`, width: 1, background: "#000" }} />
      </div>
    </div>
  );
}

export default function FontsPage() {
  const [fonts, setFonts] = useState<Loaded[]>([]);
  const [aId, setAId] = useState(BUNDLED[0]);
  const [bId, setBId] = useState(BUNDLED[1]);
  const [text, setText] = useState("Hamburgefonstiv");
  const [mix, setMix] = useState(50);
  const [tau, setTau] = useState(20);
  const [error, setError] = useState("");
  const uploadTarget = useRef<"a" | "b">("a");
  const fileInput = useRef<HTMLInputElement>(null);
  const t = useDeferredValue(mix) / 100;

  useEffect(() => {
    let live = true;
    Promise.all(
      BUNDLED.map(async (file): Promise<Loaded> => {
        const font = parseFont(await (await fetch(`/fonts-lab/${file}`)).arrayBuffer());
        return { id: file, name: fontName(font), font, open: true };
      }),
    )
      .then((loaded) => live && setFonts((prev) => [...loaded, ...prev.filter((f) => !BUNDLED.includes(f.id))]))
      .catch(() => live && setError("Could not load the built-in fonts."));
    return () => {
      live = false;
    };
  }, []);

  async function onUpload(file: File) {
    try {
      const font = parseFont(await file.arrayBuffer());
      const id = `upload:${file.name}:${file.size}`;
      const loaded: Loaded = { id, name: fontName(font), font, open: isOpenLicence(fontLicence(font)) };
      setFonts((prev) => [...prev.filter((f) => f.id !== id), loaded]);
      if (uploadTarget.current === "a") setAId(id);
      else setBId(id);
      setError("");
    } catch {
      setError(`Could not read ${file.name} as a font. TTF, OTF and WOFF files work.`);
    }
  }

  const fontA = fonts.find((f) => f.id === aId);
  const fontB = fonts.find((f) => f.id === bId);

  const model = useMemo(() => {
    if (!fontA || !fontB) return null;
    const entries = new Map<string, Entry>();
    for (const ch of new Set(METRIC_CHARS + text)) {
      const a = glyphFromFont(fontA.font, ch);
      const b = glyphFromFont(fontB.font, ch);
      if (!a || !b) continue;
      entries.set(ch, {
        a,
        b,
        matched: matchGlyphs(a, b),
        rasterA: rasterize(a),
        rasterB: rasterize(b),
        samplesA: outlineSamples(a),
        samplesB: outlineSamples(b),
      });
    }
    const metric = [...METRIC_CHARS].filter((ch) => entries.has(ch));
    const parents = mean(metric.map((ch) => overlapDistance(entries.get(ch)!.rasterA, entries.get(ch)!.rasterB)));
    return { entries, metric, parents };
  }, [fontA, fontB, text]);

  const frame = useMemo(() => {
    if (!model) return null;
    const blended = new Map<string, Glyph>();
    for (const [ch, e] of model.entries) blended.set(ch, blendGlyph(e.matched, t));
    const overlapA: number[] = [];
    const overlapB: number[] = [];
    const outlineA: number[] = [];
    const outlineB: number[] = [];
    for (const ch of model.metric) {
      const e = model.entries.get(ch)!;
      const g = blended.get(ch)!;
      const raster = rasterize(g);
      const samples = outlineSamples(g);
      overlapA.push(overlapDistance(raster, e.rasterA));
      overlapB.push(overlapDistance(raster, e.rasterB));
      outlineA.push(outlineDistance(samples, e.samplesA));
      outlineB.push(outlineDistance(samples, e.samplesB));
    }
    return { blended, dA: mean(overlapA), dB: mean(overlapB), oA: mean(outlineA), oB: mean(outlineB) };
  }, [model, t]);

  const chars = [...text];
  const shown = model ? chars.filter((ch) => model.entries.has(ch)) : [];
  const skipped = model ? [...new Set(chars.filter((ch) => !model.entries.has(ch)))] : [];
  const lineA = shown.map((ch) => model!.entries.get(ch)!.a);
  const lineB = shown.map((ch) => model!.entries.get(ch)!.b);
  const lineF = frame ? shown.map((ch) => frame.blended.get(ch)!) : [];
  const width = Math.max(1000, ...[lineA, lineB, lineF].map((l) => l.reduce((s, g) => s + g.advance, 0)));
  const oneParentOnly = model ? shown.filter((ch) => model.entries.get(ch)!.matched.pairs.some((p) => p.source !== "both")) : [];
  const threshold = tau / 100;
  const passes = frame ? frame.dA >= threshold && frame.dB >= threshold : false;
  const restricted = [fontA, fontB].filter((f): f is Loaded => !!f && !f.open);

  const picker = (side: "a" | "b", value: string, set: (id: string) => void) => (
    <div style={{ flex: 1, minWidth: 220 }}>
      <label style={{ fontSize: 12, display: "block", marginBottom: 4 }}>parent {side.toUpperCase()}</label>
      <div style={{ display: "flex", gap: 8 }}>
        <select value={value} onChange={(e) => set(e.target.value)} style={{ flex: 1, minWidth: 0, fontSize: 12, padding: "6px 8px", border: "1px solid #ccc", background: "#fff", fontFamily: "inherit" }}>
          {fonts.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
        <button
          onClick={() => {
            uploadTarget.current = side;
            fileInput.current?.click();
          }}
          style={{ fontSize: 12, padding: "6px 10px", border: "1px solid #ccc", background: "#fff", cursor: "pointer" }}
        >
          upload
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ padding: "clamp(24px, 5vw, 64px) clamp(20px, 5vw, 32px)", maxWidth: 860, margin: "0 auto", fontFamily: "'Courier New', monospace" }}>
      <div style={{ marginBottom: 20 }}>
        <Link href="/" style={{ fontSize: 12, opacity: 0.45 }}>
          ← back
        </Link>
      </div>
      <h1 style={{ fontSize: 13, marginBottom: 8, letterSpacing: "0.08em" }}>font synthesis</h1>
      <p style={{ fontSize: 12, opacity: 0.6, marginBottom: 24, lineHeight: 1.5 }}>
        Pick two parent fonts. The slider moves a new font along the line between them, and past either end. The meter shows how far the result sits from each parent.
      </p>

      <input
        ref={fileInput}
        type="file"
        accept=".ttf,.otf,.woff"
        style={{ display: "none" }}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onUpload(f);
          e.target.value = "";
        }}
      />
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 16 }}>
        {picker("a", aId, setAId)}
        {picker("b", bId, setBId)}
      </div>
      {error && <p style={{ fontSize: 12, color: "#b00020", marginBottom: 12 }}>{error}</p>}
      {restricted.length > 0 && (
        <p style={{ fontSize: 12, color: "#b00020", marginBottom: 12, lineHeight: 1.5 }}>
          {restricted.map((f) => f.name).join(" and ")} {restricted.length > 1 ? "do" : "does"} not carry an open licence. Most font licences forbid making new fonts from them, so only continue if you own the rights.
        </p>
      )}

      <label style={{ fontSize: 12, display: "block", marginBottom: 4 }}>preview text</label>
      <input
        value={text}
        maxLength={40}
        onChange={(e) => setText(e.target.value)}
        style={{ width: "100%", fontSize: 13, padding: "6px 8px", border: "1px solid #ccc", marginBottom: 16 }}
      />

      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
        <label htmlFor="mix">blend</label>
        <span>
          {mix}% toward B{mix < 0 || mix > 100 ? " (extrapolated)" : ""}
        </span>
      </div>
      <input id="mix" type="range" min={-50} max={150} value={mix} onChange={(e) => setMix(Number(e.target.value))} style={{ width: "100%", marginBottom: 20 }} />

      {!model || !frame ? (
        <p style={{ fontSize: 12, opacity: 0.6 }}>loading fonts…</p>
      ) : (
        <>
          <div style={{ border: "1px solid #ccc", padding: "8px 12px", marginBottom: 8 }}>
            <Line glyphs={lineF} width={width} fill="#000" />
          </div>
          <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
            {[
              { label: `A · ${fontA!.name}`, line: lineA },
              { label: `B · ${fontB!.name}`, line: lineB },
            ].map((p) => (
              <div key={p.label} style={{ flex: 1, minWidth: 0, border: "1px solid #eee", padding: "4px 8px" }}>
                <div style={{ fontSize: 11, opacity: 0.5 }}>{p.label}</div>
                <Line glyphs={p.line} width={width} fill="#888" />
              </div>
            ))}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
            <label htmlFor="tau">originality threshold</label>
            <span>{tau}%</span>
          </div>
          <input id="tau" type="range" min={0} max={50} value={tau} onChange={(e) => setTau(Number(e.target.value))} style={{ width: "100%", marginBottom: 16 }} />

          <Meter label={`distance from A · ${fontA!.name}`} value={frame.dA} tau={threshold} max={Math.max(0.6, model.parents * 1.2)} />
          <Meter label={`distance from B · ${fontB!.name}`} value={frame.dB} tau={threshold} max={Math.max(0.6, model.parents * 1.2)} />
          <p style={{ fontSize: 13, margin: "16px 0 12px", color: passes ? "#0a7a2f" : "#b00020" }}>
            {passes ? "Clears the threshold from both parents." : "Too close to a parent. Move the blend away from it or lower the threshold."}
          </p>

          <div style={{ fontSize: 11, opacity: 0.6, lineHeight: 1.6 }}>
            <p>
              Distance is shape overlap: 1 − (shared area ÷ combined area), averaged over {model.metric.length} letters and digits. The two parents are {pct(model.parents)} apart.
            </p>
            <p>
              Outline gap, as a share of the em: {pct(frame.oA)} from A, {pct(frame.oB)} from B.
            </p>
            {oneParentOnly.length > 0 && <p>Built differently in the two parents, so a part grows or shrinks instead of blending: {[...new Set(oneParentOnly)].join(" ")}</p>}
            {skipped.filter((ch) => ch.trim()).length > 0 && <p>Missing from one parent and left out: {skipped.filter((ch) => ch.trim()).join(" ")}</p>}
            <p>This is a design measure, not a legal test. Uploaded fonts stay in your browser.</p>
          </div>
        </>
      )}
    </div>
  );
}
