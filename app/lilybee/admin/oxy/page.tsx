"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type Photo = { i: string; l: string; w: number; h: number };
type View = "all" | "mine" | "anyone" | string;

const ink = "#0A0A0A";
const line = "#E0DED8";
const pill = { border: `1px solid ${line}`, background: "transparent", color: ink, padding: "6px 12px", font: "inherit", fontSize: 12, cursor: "pointer", borderRadius: 999 } as const;
const on = { ...pill, background: ink, color: "#FAF9F6", borderColor: ink } as const;
const thumb = (id: string) => `/lilybee/oxy/${id}.webp`;
// The same Blender foil stars that fall on the front page: each strip is 16 frames of one star turning over.
const strip = (id: string) => `url(/lilybee/assets/stars/holo-${parseInt(id, 10) % 6}.webp)`;

function Star({ id, lit, size = 30 }: { id: string; lit: boolean; size?: number }) {
  return (
    <span
      className={lit ? "holo lit" : "holo"}
      style={{ width: size, height: size, backgroundImage: strip(id), backgroundSize: `${size * 16}px ${size}px`, ["--w" as string]: `${-size * 16}px` }}
    />
  );
}

export default function OxyWip() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [stars, setStars] = useState<Record<string, string[]>>({});
  const [me, setMe] = useState("");
  const [draft, setDraft] = useState("");
  const [view, setView] = useState<View>("all");
  const [open, setOpen] = useState<number | null>(null);
  const [status, setStatus] = useState("loading…");
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const load = useCallback(() => fetch("/api/lilybee/admin/oxy", { cache: "no-store" }).then((r) => r.json()), []);

  useEffect(() => {
    load().then((d) => { setMe(localStorage.getItem("oxy-name") ?? ""); setPhotos(d.photos); setStars(d.stars); setStatus(""); });
  }, [load]);

  // Pick up other people's stars while the page stays open, without clobbering your own unsaved clicks.
  useEffect(() => {
    const t = setInterval(() => load().then((d) => setStars((cur) => ({ ...d.stars, ...(me && cur[me] ? { [me]: cur[me] } : {}) }))), 30000);
    return () => clearInterval(t);
  }, [load, me]);

  const mine = useMemo(() => new Set(stars[me] ?? []), [stars, me]);
  const who = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const [name, ids] of Object.entries(stars)) for (const id of ids) m.set(id, [...(m.get(id) ?? []), name]);
    return m;
  }, [stars]);

  const shown = useMemo(() => {
    if (view === "all") return photos;
    if (view === "mine") return photos.filter((p) => mine.has(p.i));
    if (view === "anyone") return photos.filter((p) => who.has(p.i));
    return photos.filter((p) => (stars[view] ?? []).includes(p.i));
  }, [view, photos, mine, who, stars]);

  const toggle = (id: string) => {
    if (!me) return;
    const next = mine.has(id) ? [...mine].filter((x) => x !== id) : [...mine, id];
    setStars((s) => ({ ...s, [me]: next }));
    setStatus("saving…");
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      const r = await fetch("/api/lilybee/admin/oxy", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: me, ids: next }) });
      setStatus(r.ok ? "saved" : "couldn't save — try again");
    }, 600);
  };

  useEffect(() => {
    if (open === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((o) => (o === null ? o : Math.min(shown.length - 1, o + 1)));
      if (e.key === "ArrowLeft") setOpen((o) => (o === null ? o : Math.max(0, o - 1)));
      if (e.key === "s" || e.key === " ") { e.preventDefault(); toggle(shown[open].i); }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });

  const people = Object.keys(stars).filter((n) => (stars[n] ?? []).length).sort();
  const current = open === null ? null : shown[open];

  return (
    <main style={{ background: "#FAF9F6", color: ink, minHeight: "100vh", padding: "0 20px 80px", font: "13px/1.35 system-ui, sans-serif" }}>
      <style>{`.oxy-grid{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:6px}@media(max-width:700px){.oxy-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}.oxy-tile{position:relative;aspect-ratio:1;background:#EFEDE7;overflow:hidden;cursor:zoom-in}.oxy-tile img{width:100%;height:100%;object-fit:cover;display:block}.oxy-star{position:absolute;top:2px;right:2px;border:0;background:none;cursor:pointer;padding:2px;line-height:0}.holo{display:inline-block;background-repeat:no-repeat;background-position:0 0;vertical-align:middle;filter:grayscale(1) brightness(1.6) drop-shadow(0 0 2px rgba(0,0,0,.45));opacity:.55;transition:opacity .2s}.oxy-star:hover .holo{opacity:.9}.holo.lit{filter:drop-shadow(0 1px 2px rgba(0,0,0,.35));opacity:1;animation:holo-drop .55s cubic-bezier(.3,1.5,.6,1) both,holo-turn 1.1s steps(16) infinite}@keyframes holo-turn{to{background-position-x:var(--w)}}@keyframes holo-drop{from{transform:translateY(-60px) rotate(-90deg)}to{transform:none}}.oxy-who{position:absolute;left:4px;bottom:4px;right:4px;font-size:10px;color:#fff;text-shadow:0 0 3px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}`}</style>
      <header style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", position: "sticky", top: 0, padding: "28px 0 16px", zIndex: 3, background: "linear-gradient(#FAF9F6 75%, rgba(250,249,246,0))" }}>
        <Link href="/lilybee/admin" style={{ ...pill, textDecoration: "none" }}>← photos</Link>
        <h1 style={{ fontSize: 15, fontWeight: 500, margin: "0 10px" }}>work in progress for oxy</h1>
        <button style={view === "all" ? on : pill} onClick={() => setView("all")}>all {photos.length}</button>
        {me && <button style={view === "mine" ? on : pill} onClick={() => setView("mine")}>my stars {mine.size}</button>}
        <button style={view === "anyone" ? on : pill} onClick={() => setView("anyone")}>everyone&apos;s stars {who.size}</button>
        {people.filter((n) => n !== me).map((n) => (
          <button key={n} style={view === n ? on : pill} onClick={() => setView(n)}>{n} {stars[n].length}</button>
        ))}
        <span style={{ marginLeft: "auto", opacity: 0.45, fontSize: 12 }}>{status}{me && <> · starring as <button onClick={() => { setMe(""); localStorage.removeItem("oxy-name"); }} style={{ ...pill, padding: "2px 8px", fontSize: 11 }}>{me}</button></>}</span>
      </header>

      {!me && (
        <form onSubmit={(e) => { e.preventDefault(); const n = draft.trim().slice(0, 32); if (!n) return; localStorage.setItem("oxy-name", n); setMe(n); }}
          style={{ display: "flex", gap: 6, alignItems: "center", margin: "4px 0 18px" }}>
          <span style={{ opacity: 0.6 }}>your name, so everyone can see whose stars are whose:</span>
          <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="lily" style={{ ...pill, borderRadius: 4, fontSize: 16, cursor: "text" }} />
          <button style={on}>start starring</button>
        </form>
      )}

      {!status && !shown.length && <p style={{ opacity: 0.4 }}>No stars here yet.</p>}

      <div className="oxy-grid">
        {shown.map((p, n) => {
          const names = who.get(p.i);
          return (
            <div key={p.i} className="oxy-tile" onClick={() => setOpen(n)}>
              <img src={thumb(p.i)} alt="" loading={n < 60 ? "eager" : "lazy"} decoding="async" width={240} height={240} />
              {me && <button className="oxy-star" aria-label="star" onClick={(e) => { e.stopPropagation(); toggle(p.i); }}><Star id={p.i} lit={mine.has(p.i)} /></button>}
              {names && <span className="oxy-who">★ {names.join(", ")}</span>}
            </div>
          );
        })}
      </div>

      {current && (
        <div onClick={() => setOpen(null)} style={{ position: "fixed", inset: 0, background: "rgba(250,249,246,.97)", zIndex: 10, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, padding: 24 }}>
          {/* The small copy shows instantly; the original swaps in on top once it has loaded. */}
          <div style={{ position: "relative", maxWidth: "min(92vw, 1100px)", maxHeight: "78vh", aspectRatio: `${current.w} / ${current.h}`, height: "78vh" }} onClick={(e) => e.stopPropagation()}>
            <img src={thumb(current.i)} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" }} />
            <img key={current.l} src={current.l} alt="" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.style.display = "none"; }} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" }} />
          </div>
          <div style={{ display: "flex", gap: 6, alignItems: "center" }} onClick={(e) => e.stopPropagation()}>
            <button style={pill} onClick={() => setOpen(Math.max(0, open! - 1))}>←</button>
            {me && <button style={mine.has(current.i) ? on : pill} onClick={() => toggle(current.i)}><Star id={current.i} lit={mine.has(current.i)} size={22} /> {mine.has(current.i) ? "starred" : "star"}</button>}
            <button style={pill} onClick={() => setOpen(Math.min(shown.length - 1, open! + 1))}>→</button>
            <span style={{ opacity: 0.45, fontSize: 12, marginLeft: 8 }}>{open! + 1} / {shown.length}{who.get(current.i) ? ` · ★ ${who.get(current.i)!.join(", ")}` : ""}</span>
          </div>
        </div>
      )}
    </main>
  );
}
