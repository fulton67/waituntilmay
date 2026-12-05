"use client";

import { DragEvent, PointerEvent, useCallback, useEffect, useRef, useState } from "react";
import { upload } from "@vercel/blob/client";

type Size = "sm" | "md" | "lg";
type Item = { l: string; s: string; w: number; h: number; z?: Size; b?: string };
const SIZE_LABEL: [Size | undefined, string][] = [[undefined, "auto"], ["sm", "S"], ["md", "M"], ["lg", "L"]];
type Key = "book" | "people" | "her" | "made" | "rest";
type Site = Record<Key, Item[]>;
type Pending = { id: string; key: Key; preview: string };

const SECTIONS: { key: Key; label: string; note: string }[] = [
  { key: "rest", label: "home", note: "only on the main page" },
  { key: "people", label: "people", note: "people page + main page" },
  { key: "her", label: "her", note: "contact page ring, sprinkled into people + main page" },
  { key: "made", label: "made", note: "made page + main page" },
  { key: "book", label: "book", note: "book page, in this order — first and last are the covers" },
];

async function encode(bitmap: ImageBitmap, max: number, quality = 0.84): Promise<{ blob: Blob; ext: string }> {
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob>((ok) => canvas.toBlob((b) => ok(b!), "image/webp", quality));
  // Safari can't encode WebP and quietly hands back a PNG; JPEG is far smaller than that.
  if (blob.type === "image/webp") return { blob, ext: "webp" };
  return { blob: await new Promise<Blob>((ok) => canvas.toBlob((b) => ok(b!), "image/jpeg", quality)), ext: "jpg" };
}

const dataUrl = (blob: Blob) => new Promise<string>((ok) => { const r = new FileReader(); r.onload = () => ok(r.result as string); r.readAsDataURL(blob); });

async function send(file: File): Promise<Item> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const put = async (max: number, tag: string) => {
    const { blob, ext } = await encode(bitmap, max);
    return (await upload(`lilybee/${stamp}-${tag}.${ext}`, blob, { access: "public", handleUploadUrl: "/api/lilybee/admin/upload" })).url;
  };
  const [l, s, b] = await Promise.all([put(1800, "l"), put(700, "s"), encode(bitmap, 16, 0.4).then((x) => dataUrl(x.blob))]);
  return { l, s, w: bitmap.width, h: bitmap.height, b };
}

export default function LilybeeAdmin() {
  const [site, setSite] = useState<Site | null>(null);
  const [past, setPast] = useState<Site[]>([]);
  const [status, setStatus] = useState("loading…");
  const [pending, setPending] = useState<Pending[]>([]);
  const [over, setOver] = useState<Key | null>(null);
  const loaded = useRef(false);
  const drag = useRef<{ key: Key; i: number } | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/lilybee/data?json", { cache: "no-store" })
      .then((r) => r.json())
      .then((s: Site) => { setSite(s); setStatus("all saved"); });
  }, []);

  // Every change saves itself, so there is no button to forget.
  useEffect(() => {
    if (!site) return;
    if (!loaded.current) { loaded.current = true; return; }
    setStatus("saving…");
    const t = setTimeout(async () => {
      const res = await fetch("/api/lilybee/admin/save", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(site) });
      setStatus(res.ok ? "all saved" : res.status === 401 ? "signed out — reload to sign in again" : "couldn't save, try again");
    }, 700);
    return () => clearTimeout(t);
  }, [site]);

  const edit = useCallback((fn: (s: Site) => Site, record = true) => {
    setSite((s) => {
      if (!s) return s;
      if (record) setPast((p) => [...p.slice(-40), s]);
      return fn(structuredClone(s));
    });
  }, []);

  const undo = () => {
    const prev = past.at(-1);
    if (!prev) return;
    setPast((p) => p.slice(0, -1));
    setSite(prev);
  };

  async function add(key: Key, files: File[]) {
    const images = files.filter((f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name));
    if (!images.length) return;
    const jobs = images.map((f) => ({ id: Math.random().toString(36).slice(2), key, preview: URL.createObjectURL(f), file: f }));
    setPending((p) => [...jobs, ...p]);
    setStatus(`uploading ${jobs.length}…`);
    await Promise.all(jobs.map(async (j) => {
      try {
        const it = await send(j.file);
        edit((s) => { s[key].unshift(it); return s; });
      } catch {
        setStatus(`couldn't upload ${j.file.name}`);
      } finally {
        setPending((p) => p.filter((x) => x.id !== j.id));
        URL.revokeObjectURL(j.preview);
      }
    }));
  }

  const onDrop = (key: Key) => (e: DragEvent) => {
    e.preventDefault();
    setOver(null);
    add(key, [...e.dataTransfer.files]);
  };

  // Reordering runs on pointer events rather than HTML drag-and-drop so it also works with a finger on a phone.
  const startDrag = (key: Key, i: number) => (e: PointerEvent) => {
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { key, i };
    setDragging(site![key][i].l);
    edit((s) => s);
  };
  const moveDrag = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const fig = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-slot]");
    if (!fig || fig.dataset.key !== d.key) return;
    const j = Number(fig.dataset.slot);
    if (j === d.i) return;
    edit((s) => { const [it] = s[d.key].splice(d.i, 1); s[d.key].splice(j, 0, it); return s; }, false);
    drag.current = { key: d.key, i: j };
  };
  const endDrag = () => { drag.current = null; setDragging(null); };

  if (!site) return <main style={wrap}><p style={{ fontSize: 13 }}>{status}</p></main>;

  return (
    <main style={wrap} onDragOver={(e) => e.preventDefault()} onDrop={onDrop("rest")} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag}>
      <header style={{ display: "flex", gap: 16, alignItems: "baseline", position: "sticky", top: 0, background: "#fff", padding: "14px 0", zIndex: 3 }}>
        <span style={{ fontSize: 15 }}>lily buck — photos</span>
        <button style={{ ...btn, fontSize: 12, opacity: past.length ? 1 : 0.3 }} disabled={!past.length} onClick={undo}>undo</button>
        <a href="/lilybee" target="_blank" style={{ fontSize: 12, color: "#000" }}>view site</a>
        <span style={{ marginLeft: "auto", fontSize: 12, color: status === "all saved" ? "#4A7C59" : "#888" }}>{status}</span>
      </header>
      <p style={{ fontSize: 12, color: "#888", marginTop: 0, lineHeight: 1.5 }}>
        drop photos onto a section (or tap “+ add”) · “page” picks which page a photo is on · hold ⠿ and drag to reorder · changes go live right away · size: auto is random each visit, S / M / L fixes it (where it lands is always random)
      </p>
      {SECTIONS.map(({ key, label, note }) => (
        <section
          key={key}
          onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setOver(key); }}
          onDragLeave={() => setOver((o) => (o === key ? null : o))}
          onDrop={(e) => { e.stopPropagation(); onDrop(key)(e); }}
          style={{ marginTop: 28, padding: 10, margin: "28px -10px 0", outline: over === key ? "1px dashed #ff3d98" : "1px dashed transparent", background: over === key ? "#fff5fa" : "transparent" }}
        >
          <div style={{ display: "flex", gap: 12, alignItems: "baseline", flexWrap: "wrap" }}>
            <h2 style={{ fontSize: 15, fontWeight: 400, margin: 0 }}>{label} <span style={{ color: "#aaa" }}>{site[key].length}</span></h2>
            <span style={{ fontSize: 11, color: "#aaa" }}>{note}</span>
            <label style={{ marginLeft: "auto", fontSize: 13, textDecoration: "underline", cursor: "pointer" }}>
              + add
              <input type="file" accept="image/*" multiple onChange={(e) => { add(key, [...(e.target.files ?? [])]); e.target.value = ""; }} style={{ display: "none" }} />
            </label>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(108px, 1fr))", gap: 10, marginTop: 12 }}>
            {pending.filter((p) => p.key === key).map((p) => (
              <figure key={p.id} style={{ margin: 0 }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- local preview of a file still uploading */}
                <img src={p.preview} alt="" style={{ ...thumb, opacity: 0.35 }} />
                <figcaption style={{ fontSize: 11, color: "#888", marginTop: 4 }}>uploading…</figcaption>
              </figure>
            ))}
            {site[key].map((it, i) => (
              <figure key={it.l} data-slot={i} data-key={key} style={{ margin: 0, opacity: dragging === it.l ? 0.4 : 1 }}>
                <div style={{ position: "relative" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- thumbnails of her own uploads; next/image would need every blob host configured */}
                  <img src={it.s} alt="" draggable={false} style={{ ...thumb, backgroundImage: it.b ? `url(${it.b})` : undefined }} />
                  <span onPointerDown={startDrag(key, i)} title="drag to reorder" style={{ position: "absolute", top: 4, left: 4, padding: "2px 5px", background: "rgba(255,255,255,.85)", fontSize: 13, cursor: "grab", touchAction: "none", userSelect: "none" }}>⠿</span>
                </div>
                <figcaption style={{ display: "flex", gap: 8, fontSize: 11, marginTop: 4, flexWrap: "wrap", alignItems: "center" }}>
                  <button style={btn} onClick={() => edit((s) => { s[key].splice(i, 1); return s; })}>remove</button>
                  {key !== "book" && (
                    <span style={{ display: "inline-flex", gap: 5 }} title="size on the wall (auto = random)">
                      {SIZE_LABEL.map(([z, label]) => (
                        <button key={label} style={{ ...btn, textDecoration: it.z === z ? "underline" : "none", color: it.z === z ? "#ff3d98" : "#999" }} onClick={() => edit((s) => { const x = s[key][i]; if (z) x.z = z; else delete x.z; return s; })}>{label}</button>
                      ))}
                    </span>
                  )}
                  <label style={{ fontSize: 11, color: "#888", display: "inline-flex", gap: 3, alignItems: "center" }}>
                    page
                    <select
                      value={key}
                      aria-label="which page this photo is on"
                      onChange={(e) => { const to = e.target.value as Key; if (to === key) return; edit((s) => { const [x] = s[key].splice(i, 1); s[to].unshift(x); return s; }); }}
                      style={{ fontSize: 11, border: "none", borderBottom: "1px solid #ccc", background: "none", padding: 0, fontFamily: "inherit", color: "#000" }}
                    >
                      {SECTIONS.map((x) => <option key={x.key} value={x.key}>{x.label}</option>)}
                    </select>
                  </label>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}

const wrap = { maxWidth: 920, margin: "0 auto", padding: "0 16px 80px", fontFamily: "Helvetica, Arial, sans-serif", background: "#fff", minHeight: "100vh" } as const;
const thumb = { width: "100%", aspectRatio: "1", objectFit: "contain", backgroundColor: "#f4f4f4", backgroundSize: "cover", display: "block" } as const;
const btn = { border: "none", background: "none", padding: 0, fontSize: 11, textDecoration: "underline", cursor: "pointer", fontFamily: "inherit" } as const;
