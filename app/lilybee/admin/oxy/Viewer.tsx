"use client";

import { PointerEvent as RPointerEvent, ReactNode, WheelEvent, useEffect, useRef, useState } from "react";

type Photo = { i: string; l: string; w: number; h: number };
type Pt = { x: number; y: number };

const MAX = 6;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export default function Viewer({ photo, small, onPrev, onNext, onClose, hasPrev, hasNext, children }: {
  photo: Photo; small: string; onPrev: () => void; onNext: () => void; onClose: () => void; hasPrev: boolean; hasNext: boolean; children: ReactNode;
}) {
  const [z, setZ] = useState({ s: 1, x: 0, y: 0 });
  const [drag, setDrag] = useState<Pt>({ x: 0, y: 0 });
  const [settling, setSettling] = useState(false);
  const pts = useRef(new Map<number, Pt>());
  const start = useRef<{ z: typeof z; mid: Pt; dist: number; at: Pt; t: number } | null>(null);
  const lastTap = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(photo.i);
  // A swipe commits to one direction once it has moved a little, so a sideways flick never wobbles or shrinks.
  const axis = useRef<"x" | "y" | null>(null);
  const [enter, setEnter] = useState(0);

  // A new photo starts un-zoomed, parked off to the side it is sliding in from; adjusting state during render avoids an extra pass.
  if (shown !== photo.i) { setShown(photo.i); setZ({ s: 1, x: 0, y: 0 }); setSettling(false); setDrag({ x: enter, y: 0 }); }

  useEffect(() => {
    if (!enter) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => { setEnter(0); setSettling(true); setDrag({ x: 0, y: 0 }); }));
    return () => cancelAnimationFrame(id);
  }, [photo.i, enter]);

  const slide = (dir: 1 | -1) => {
    const w = innerWidth;
    setSettling(true);
    setDrag({ x: -dir * w, y: 0 });
    setTimeout(() => { setEnter(dir * w); (dir > 0 ? onNext : onPrev)(); }, 170);
  };

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  const centre = (): Pt => {
    const r = box.current!.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };

  // Zoom toward a screen point so whatever is under the finger or cursor stays put.
  const zoomAt = (s: number, at: Pt, from = z) => {
    const ns = clamp(s, 1, MAX);
    if (ns === 1) return { s: 1, x: 0, y: 0 };
    const c = centre();
    const k = ns / from.s;
    return { s: ns, x: (at.x - c.x) * (1 - k) + from.x * k, y: (at.y - c.y) * (1 - k) + from.y * k };
  };

  const snapshot = () => {
    const list = [...pts.current.values()];
    const mid = list.length > 1 ? { x: (list[0].x + list[1].x) / 2, y: (list[0].y + list[1].y) / 2 } : list[0];
    const dist = list.length > 1 ? Math.hypot(list[0].x - list[1].x, list[0].y - list[1].y) : 0;
    start.current = { z, mid, dist, at: mid, t: performance.now() };
  };

  const down = (e: RPointerEvent) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    if (!pts.current.size) axis.current = null;
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    setSettling(false);
    snapshot();
  };

  const move = (e: RPointerEvent) => {
    if (!pts.current.has(e.pointerId) || !start.current) return;
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const list = [...pts.current.values()];
    const st = start.current;
    if (list.length > 1) {
      const mid = { x: (list[0].x + list[1].x) / 2, y: (list[0].y + list[1].y) / 2 };
      const dist = Math.hypot(list[0].x - list[1].x, list[0].y - list[1].y);
      const next = zoomAt(st.z.s * (dist / st.dist), st.mid, st.z);
      setZ({ ...next, x: next.x + mid.x - st.mid.x, y: next.y + mid.y - st.mid.y });
      return;
    }
    const dx = list[0].x - st.mid.x, dy = list[0].y - st.mid.y;
    if (st.z.s > 1) { setZ({ ...st.z, x: st.z.x + dx, y: st.z.y + dy }); return; }
    if (!axis.current && Math.hypot(dx, dy) > 10) axis.current = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    if (axis.current === "x") setDrag({ x: (dx > 0 ? hasPrev : hasNext) ? dx : dx * 0.3, y: 0 });
    else if (axis.current === "y") setDrag({ x: 0, y: dy });
  };

  const up = (e: RPointerEvent) => {
    if (!pts.current.has(e.pointerId)) return;
    const st = start.current;
    pts.current.delete(e.pointerId);
    if (pts.current.size) { snapshot(); return; }
    start.current = null;
    if (!st) return;
    const moved = Math.hypot(drag.x, drag.y);
    const now = performance.now();
    if (z.s === 1 && st.z.s === 1) {
      const fast = now - st.t < 300;
      if (axis.current === "x" && (Math.abs(drag.x) > 70 || (fast && Math.abs(drag.x) > 30))) {
        const dir = drag.x < 0 ? 1 : -1;
        if (dir > 0 ? hasNext : hasPrev) { slide(dir); return; }
      }
      if (axis.current === "y" && (Math.abs(drag.y) > 110 || (fast && Math.abs(drag.y) > 50))) { onClose(); return; }
    }
    setSettling(true);
    setDrag({ x: 0, y: 0 });
    if (z.s < 1.05) setZ({ s: 1, x: 0, y: 0 });
    if (moved < 8 && now - st.t < 300) {
      if (now - lastTap.current < 320) { setZ(z.s > 1 ? { s: 1, x: 0, y: 0 } : zoomAt(2.5, { x: e.clientX, y: e.clientY })); lastTap.current = 0; }
      else lastTap.current = now;
    }
  };

  const wheel = (e: WheelEvent) => {
    setSettling(false);
    setZ(zoomAt(z.s * Math.exp(-e.deltaY * 0.0022), { x: e.clientX, y: e.clientY }));
  };

  const away = z.s === 1 && drag.y ? Math.min(1, Math.abs(drag.y) / 300) : 0;
  const t = `translate(${z.x + drag.x}px, ${z.y + drag.y}px) scale(${z.s * (1 - away * 0.25)})`;
  const img = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", pointerEvents: "none", userSelect: "none" } as const;

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: `rgba(250,249,246,${0.97 * (1 - away * 0.7)})`, zIndex: 10, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, padding: 24, overflow: "hidden" }}>
      <div
        ref={box}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onWheel={wheel}
        style={{ position: "relative", width: `min(92vw, 1100px, calc(76vh * ${photo.w / photo.h}))`, aspectRatio: `${photo.w} / ${photo.h}`, touchAction: "none", cursor: z.s > 1 ? "grab" : "zoom-in", transform: t, transition: settling ? "transform .25s ease" : "none", zIndex: 1 }}
      >
        {/* The small copy shows instantly; the original swaps in on top once it has loaded. */}
        <img src={small} alt="" draggable={false} style={img} />
        <img key={photo.l} src={photo.l} alt="" draggable={false} referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.style.display = "none"; }} style={img} />
      </div>
      <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", justifyContent: "center", opacity: 1 - away }} onClick={(e) => e.stopPropagation()}>
        {children}
        <button aria-label="zoom out" style={btn} onClick={() => setZ(zoomAt(z.s / 1.6, centre()))}>−</button>
        <button aria-label="zoom in" style={btn} onClick={() => setZ(zoomAt(z.s * 1.6, centre()))}>+</button>
        <button aria-label="close" style={btn} onClick={onClose}>✕</button>
      </div>
    </div>
  );
}

const btn = { border: "1px solid #E0DED8", background: "transparent", color: "#0A0A0A", padding: "6px 12px", font: "inherit", fontSize: 12, cursor: "pointer", borderRadius: 999 } as const;
