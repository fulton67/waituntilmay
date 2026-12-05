"use client";

import { ChangeEvent, useEffect, useRef, useState } from "react";
import { upload } from "@vercel/blob/client";

type Item = { l: string; s: string; w: number; h: number; z?: "sm" };
type Key = "book" | "people" | "her" | "made" | "rest";
type Site = Record<Key, Item[]>;

const SECTIONS: { key: Key; label: string; note: string }[] = [
  { key: "rest", label: "home", note: "only on the main page" },
  { key: "people", label: "people", note: "people page + main page" },
  { key: "her", label: "people extras", note: "sprinkled into people + main page" },
  { key: "made", label: "furniture", note: "furniture page + main page" },
  { key: "book", label: "book", note: "book page, in this order (first and last are the covers)" },
];

async function encode(bitmap: ImageBitmap, max: number): Promise<{ blob: Blob; ext: string }> {
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob>((ok) => canvas.toBlob((b) => ok(b!), "image/webp", 0.84));
  // Safari can't encode WebP and quietly hands back a PNG; JPEG is far smaller than that.
  if (blob.type === "image/webp") return { blob, ext: "webp" };
  return { blob: await new Promise<Blob>((ok) => canvas.toBlob((b) => ok(b!), "image/jpeg", 0.86)), ext: "jpg" };
}

async function send(file: File): Promise<Item> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const put = async (max: number, tag: string) => {
    const { blob, ext } = await encode(bitmap, max);
    return (await upload(`lilybee/${stamp}-${tag}.${ext}`, blob, { access: "public", handleUploadUrl: "/api/lilybee/admin/upload" })).url;
  };
  const [l, s] = await Promise.all([put(1800, "l"), put(700, "s")]);
  return { l, s, w: bitmap.width, h: bitmap.height };
}

export default function LilybeeAdmin() {
  const [site, setSite] = useState<Site | null>(null);
  const [status, setStatus] = useState("loading…");
  const [busy, setBusy] = useState<Key | null>(null);
  const first = useRef(true);

  useEffect(() => {
    fetch("/api/lilybee/data?json", { cache: "no-store" })
      .then((r) => r.json())
      .then((s: Site) => { setSite(s); setStatus("all saved"); });
  }, []);

  // Every change saves itself, so there is no button to forget.
  useEffect(() => {
    if (!site) return;
    if (first.current) { first.current = false; return; }
    setStatus("saving…");
    const t = setTimeout(async () => {
      const res = await fetch("/api/lilybee/admin/save", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(site) });
      setStatus(res.ok ? "all saved" : res.status === 401 ? "logged out — reload to sign in again" : "couldn't save, try again");
    }, 600);
    return () => clearTimeout(t);
  }, [site]);

  const edit = (key: Key, fn: (list: Item[]) => Item[]) => setSite((s) => (s ? { ...s, [key]: fn([...s[key]]) } : s));

  async function add(key: Key, e: ChangeEvent<HTMLInputElement>) {
    const files = [...(e.target.files ?? [])];
    e.target.value = "";
    if (!files.length) return;
    setBusy(key);
    let done = 0;
    for (const f of files) {
      setStatus(`uploading ${++done} of ${files.length}…`);
      try {
        const it = await send(f);
        edit(key, (list) => [it, ...list]);
      } catch {
        setStatus(`couldn't upload ${f.name}`);
      }
    }
    setBusy(null);
  }

  if (!site) return <main style={wrap}><p style={{ fontSize: 13 }}>{status}</p></main>;

  return (
    <main style={wrap}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", position: "sticky", top: 0, background: "#fff", padding: "14px 0", zIndex: 2 }}>
        <span style={{ fontSize: 15 }}>lily buck — photos</span>
        <span style={{ fontSize: 12, color: status === "all saved" ? "#4A7C59" : "#888" }}>{status}</span>
      </header>
      <p style={{ fontSize: 12, color: "#888", marginTop: 0 }}>
        add or remove photos below; changes go live on the site right away. “small” keeps a photo little on the wall.{" "}
        <a href="/lilybee" target="_blank" style={{ color: "#000" }}>view site</a>
      </p>
      {SECTIONS.map(({ key, label, note }) => (
        <section key={key} style={{ marginTop: 34 }}>
          <div style={{ display: "flex", gap: 12, alignItems: "baseline", flexWrap: "wrap" }}>
            <h2 style={{ fontSize: 15, fontWeight: 400, margin: 0 }}>{label} <span style={{ color: "#aaa" }}>{site[key].length}</span></h2>
            <span style={{ fontSize: 11, color: "#aaa" }}>{note}</span>
            <label style={{ marginLeft: "auto", fontSize: 13, textDecoration: "underline", cursor: busy ? "wait" : "pointer", opacity: busy ? 0.4 : 1 }}>
              {busy === key ? "uploading…" : "+ add photos"}
              <input type="file" accept="image/*" multiple disabled={!!busy} onChange={(e) => add(key, e)} style={{ display: "none" }} />
            </label>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(104px, 1fr))", gap: 10, marginTop: 12 }}>
            {site[key].map((it, i) => (
              <figure key={it.l} style={{ margin: 0 }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- thumbnails of her own uploads; next/image would need every blob host configured */}
                <img src={it.s} alt="" style={{ width: "100%", aspectRatio: "1", objectFit: "contain", background: "#f4f4f4", display: "block" }} />
                <figcaption style={{ display: "flex", gap: 8, fontSize: 11, marginTop: 4, flexWrap: "wrap" }}>
                  <button style={btn} onClick={() => { if (confirmRemove()) edit(key, (l) => l.filter((_, j) => j !== i)); }}>remove</button>
                  {key !== "book" && (
                    <button style={{ ...btn, color: it.z ? "#000" : "#aaa" }} onClick={() => edit(key, (l) => l.map((x, j) => (j === i ? (x.z ? { l: x.l, s: x.s, w: x.w, h: x.h } : { ...x, z: "sm" }) : x)))}>
                      small
                    </button>
                  )}
                  {key === "book" && i > 0 && <button style={btn} onClick={() => edit(key, (l) => { [l[i - 1], l[i]] = [l[i], l[i - 1]]; return l; })}>←</button>}
                  {key === "book" && i < site[key].length - 1 && <button style={btn} onClick={() => edit(key, (l) => { [l[i + 1], l[i]] = [l[i], l[i + 1]]; return l; })}>→</button>}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}

const confirmRemove = () => window.confirm("remove this photo from the site?");
const wrap = { maxWidth: 900, margin: "0 auto", padding: "0 16px 80px", fontFamily: "Helvetica, Arial, sans-serif", background: "#fff", minHeight: "100vh" } as const;
const btn = { border: "none", background: "none", padding: 0, fontSize: 11, textDecoration: "underline", cursor: "pointer", fontFamily: "inherit" } as const;
