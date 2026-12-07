"use client";

import { RefObject, useEffect, useRef } from "react";

// Pinch / ctrl+wheel density zoom, ported from the Store 69 archive grid (dauanjacari.com/archive).
// During the gesture the layout never changes: the grid carries one translate+scale that tracks the
// fingers on the compositor. On release the column count changes exactly once and each tile is FLIPped
// from where it was drawn to its new home, because tiles move between rows and one container
// transform can't express that.

const LADDER = {
  desk: { cols: [24, 20, 16, 14, 12, 10, 8, 6, 5, 4, 3], def: 5 },
  mob: { cols: [10, 8, 6, 5, 4, 3, 2, 1], def: 4 },
};
const RUBBER = 0.55;
const WHEEL_K = 0.01;
const VEL_MS = 80;
const VEL_TRIP = 0.0022;
const DUR_MIN = 300, DUR_MAX = 550, RATE_FAST = 0.012, STAGGER_MS = 70;
const EASING = "cubic-bezier(0.25,0.1,0.25,1)";
const STORE_KEY = "oxy-grid-level";
const GAP = 6;

type Rect = { el: HTMLElement; x: number; y: number; w: number; h: number };
type Gesture = { D0: number; Lf: { x: number; y: number }; base: Rect[]; gr0: { left: number; top: number }; s: number; T: { x: number; y: number }; vel: { t: number; s: number }[] };

export function useGridZoom(ref: RefObject<HTMLDivElement | null>, paused: RefObject<boolean>, onWidth: (px: number) => void) {
  const report = useRef(onWidth);
  useEffect(() => { report.current = onWidth; });
  const api = useRef<{ step: (d: number) => void; cols: () => number }>({ step: () => {}, cols: () => 10 });

  useEffect(() => {
    const g = ref.current;
    if (!g) return;

    const mobile = () => matchMedia("(max-width:700px)").matches;
    const lad = () => (mobile() ? LADDER.mob : LADDER.desk);
    const count = () => lad().cols.length;
    const colsOf = (i: number) => lad().cols[i];
    const reduced = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
    const items = () => g.querySelectorAll<HTMLElement>(".oxy-tile");

    let level = lad().def;
    try {
      const saved = parseInt(localStorage.getItem(STORE_KEY + (mobile() ? "-m" : "")) ?? "", 10);
      if (saved >= 0 && saved < count()) level = saved;
    } catch {}
    const remember = () => { try { localStorage.setItem(STORE_KEY + (mobile() ? "-m" : ""), String(level)); } catch {} };

    const widthAt = (i: number) => { const n = colsOf(i); return Math.max(1, ((g.clientWidth || 1) - (n - 1) * GAP) / n); };
    const scaleBetween = (a: number, b: number) => widthAt(b) / widthAt(a);
    const minScale = () => scaleBetween(level, 0);
    const maxScale = () => scaleBetween(level, count() - 1);
    const rubberband = (s: number) => {
      const lo = minScale(), hi = maxScale();
      if (s < lo) { const u = (lo - s) / lo; return lo - lo * (1 - Math.pow(1 + u, -RUBBER)); }
      if (s > hi) { const o = (s - hi) / hi; return hi + hi * (1 - Math.pow(1 + o, -RUBBER)); }
      return s;
    };

    const applyLevel = () => {
      g.style.setProperty("--cols", String(colsOf(level)));
      g.classList.toggle("is-dense", colsOf(level) >= 14);
      report.current(Math.ceil(widthAt(level)));
    };
    applyLevel();

    const pts = new Map<number, { x: number; y: number }>();
    let gesture: Gesture | null = null;
    let raf: number | null = null;
    let flipTimer: ReturnType<typeof setTimeout> | null = null;
    let flipEls: HTMLElement[] | null = null;
    let wheelEnd: ReturnType<typeof setTimeout> | null = null;

    const readBase = () => {
      const gr = g.getBoundingClientRect();
      return { gr, base: [...items()].map((el) => { const r = el.getBoundingClientRect(); return { el, x: r.left - gr.left, y: r.top - gr.top, w: r.width, h: r.height }; }) };
    };
    const nearest = (base: Rect[], lx: number, ly: number) => {
      let best = 0, bd = Infinity;
      base.forEach((b, i) => { const dx = b.x + b.w / 2 - lx, dy = b.y + b.h / 2 - ly, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = i; } });
      return best;
    };

    const clearItemTransforms = () => {
      for (const el of flipEls ?? []) { el.style.transition = ""; el.style.transform = ""; el.style.transformOrigin = ""; }
    };
    const endFlip = () => {
      if (flipTimer) { clearTimeout(flipTimer); flipTimer = null; }
      clearItemTransforms();
      flipEls = null;
      g.classList.remove("is-flipping");
      g.style.willChange = "";
    };
    // Interrupting a settle continues from where it visually is, not where it was heading.
    const freezeFlip = () => {
      if (!flipEls) return;
      if (flipTimer) { clearTimeout(flipTimer); flipTimer = null; }
      for (const el of flipEls) { const t = getComputedStyle(el).transform; el.style.transition = "none"; el.style.transform = t && t !== "none" ? t : ""; }
      g.classList.remove("is-flipping");
    };

    const begin = (lx: number, ly: number) => {
      freezeFlip();
      const { gr, base } = readBase();
      gesture = { D0: 1, Lf: { x: lx - gr.left, y: ly - gr.top }, base, gr0: { left: gr.left, top: gr.top }, s: 1, T: { x: 0, y: 0 }, vel: [] };
      g.classList.add("is-zooming");
      g.style.transformOrigin = "0 0";
      g.style.willChange = "transform";
    };
    const show = (P: { x: number; y: number }, s: number) => {
      if (!gesture) return;
      const now = performance.now();
      gesture.vel.push({ t: now, s });
      while (gesture.vel.length > 1 && now - gesture.vel[0].t > VEL_MS) gesture.vel.shift();
      // The anchor rides the live midpoint, so the content follows the fingers (two-finger pan for free).
      const T = { x: P.x - s * gesture.Lf.x, y: P.y - s * gesture.Lf.y };
      gesture.s = s; gesture.T = T;
      g.style.transform = `translate(${T.x}px,${T.y}px) scale(${s})`;
    };
    const rate = (log: boolean) => {
      const v = gesture?.vel ?? [];
      if (v.length < 2) return 0;
      const a = v[0], b = v[v.length - 1], dt = b.t - a.t;
      if (dt <= 0) return 0;
      return log ? (Math.log(b.s) - Math.log(a.s)) / dt : (b.s - a.s) / dt;
    };
    const pickLevel = (s: number, v: number) => {
      let best = level, bd = Infinity;
      for (let i = 0; i < count(); i++) { const d = Math.abs(Math.log(scaleBetween(level, i)) - Math.log(s)); if (d < bd) { bd = d; best = i; } }
      if (Math.abs(v) > VEL_TRIP) { const n = best + (v > 0 ? 1 : -1); if (n >= 0 && n < count()) best = n; }
      return best;
    };

    // Move to a new rung and FLIP every tile that is on screen before or after; off-screen tiles just reflow.
    const settle = (target: number, focus: number, first: { x: number; y: number; w: number }[], els: HTMLElement[], dur: number, focusH: number) => {
      const anchorY = first[focus] ? first[focus].y + focusH / 2 : null;
      level = target;
      remember();
      g.classList.remove("is-zooming");
      g.style.transform = "";
      g.style.transformOrigin = "";
      clearItemTransforms();
      flipEls = null;
      applyLevel();
      // The column count changes the page height, so put the focal tile back where it was before anyone sees it.
      if (anchorY !== null && els[focus]) {
        const fr = els[focus].getBoundingClientRect();
        const delta = fr.top + fr.height / 2 - anchorY;
        if (Math.abs(delta) > 0.5) scrollBy(0, delta);
      }
      if (reduced()) { g.style.willChange = ""; return; }
      const vh = innerHeight, m = vh * 0.5;
      const onScreen = (y: number, h: number) => y + h > -m && y < vh + m;
      const moving: { el: HTMLElement; dx: number; dy: number; sc: number; d: number }[] = [];
      const last = els.map((el) => el.getBoundingClientRect());
      const fx = last[focus]?.left ?? 0, fy = last[focus]?.top ?? 0;
      let far = 1;
      els.forEach((el, i) => {
        const f = first[i], l = last[i];
        if (!onScreen(f.y, f.w) && !onScreen(l.top, l.height)) return;
        const d = Math.hypot(l.left - fx, l.top - fy);
        far = Math.max(far, d);
        moving.push({ el, dx: f.x - l.left, dy: f.y - l.top, sc: l.width > 0 ? f.w / l.width : 1, d });
      });
      flipEls = moving.map((x) => x.el);
      g.classList.add("is-flipping");
      for (const x of moving) {
        x.el.style.transition = "none";
        x.el.style.transformOrigin = "0 0";
        x.el.style.transform = `translate(${x.dx}px,${x.dy}px) scale(${x.sc})`;
      }
      requestAnimationFrame(() => requestAnimationFrame(() => {
        for (const x of moving) {
          x.el.style.transition = `transform ${dur}ms ${EASING} ${Math.round((x.d / far) * STAGGER_MS)}ms`;
          x.el.style.transform = "none";
        }
        if (flipTimer) clearTimeout(flipTimer);
        flipTimer = setTimeout(endFlip, dur + STAGGER_MS + 60);
      }));
    };

    const commit = () => {
      if (!gesture) return;
      if (raf !== null) { cancelAnimationFrame(raf); raf = null; }
      const { s, T, base, gr0 } = gesture;
      const dur = Math.round(DUR_MAX - Math.min(Math.abs(rate(true)) / RATE_FAST, 1) * (DUR_MAX - DUR_MIN));
      const target = pickLevel(s, rate(false));
      const focus = nearest(base, gesture.Lf.x, gesture.Lf.y);
      gesture = null;
      const first = base.map((b) => ({ x: gr0.left + b.x * s + T.x, y: gr0.top + b.y * s + T.y, w: b.w * s }));
      settle(target, focus, first, base.map((b) => b.el), dur, (base[focus]?.h ?? 0) * s);
    };

    api.current.step = (d: number) => {
      const target = Math.max(0, Math.min(count() - 1, level + d));
      if (target === level) return;
      freezeFlip();
      const els = [...items()];
      const rects = els.map((el) => el.getBoundingClientRect());
      const cx = innerWidth / 2, cy = innerHeight / 2;
      let focus = 0, bd = Infinity;
      rects.forEach((r, i) => { const dd = (r.left + r.width / 2 - cx) ** 2 + (r.top + r.height / 2 - cy) ** 2; if (dd < bd) { bd = dd; focus = i; } });
      settle(target, focus, rects.map((r) => ({ x: r.left, y: r.top, w: r.width })), els, 420, rects[focus]?.height ?? 0);
    };
    api.current.cols = () => colsOf(level);

    const two = () => [...pts.values()];
    const update = () => {
      raf = null;
      if (!gesture || pts.size < 2) return;
      const [a, b] = two();
      const D = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      show({ x: (a.x + b.x) / 2 - gesture.gr0.left, y: (a.y + b.y) / 2 - gesture.gr0.top }, rubberband(D / gesture.D0));
    };

    const lockNative = (on: boolean) => document.documentElement.classList.toggle("oxy-pinch-lock", on);

    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || paused.current) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size >= 2) lockNative(true);
      if (pts.size === 2) {
        const [a, b] = two();
        begin((a.x + b.x) / 2, (a.y + b.y) / 2);
        gesture!.D0 = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      }
    };
    const move = (e: PointerEvent) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (gesture) { e.preventDefault(); if (raf === null) raf = requestAnimationFrame(update); }
    };
    const up = (e: PointerEvent) => {
      if (!pts.delete(e.pointerId)) return;
      if (pts.size < 2) lockNative(false);
      if (gesture && pts.size < 2) commit();
    };
    // The browser's own pinch would zoom the whole page instead.
    const touchmove = (e: TouchEvent) => { if (!paused.current && e.touches.length >= 2) e.preventDefault(); };
    const gestureEv = (e: Event) => { if (!paused.current) e.preventDefault(); };
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey || paused.current) return;
      e.preventDefault();
      if (!gesture) begin(e.clientX, e.clientY);
      show({ x: e.clientX - gesture!.gr0.left, y: e.clientY - gesture!.gr0.top }, rubberband(gesture!.s * Math.exp(-e.deltaY * WHEEL_K)));
      if (wheelEnd) clearTimeout(wheelEnd);
      wheelEnd = setTimeout(commit, 140);
    };

    let wasMobile = mobile();
    const resize = () => {
      if (mobile() === wasMobile) return;
      const want = colsOf(level);
      wasMobile = mobile();
      let best = lad().def, bd = Infinity;
      for (let i = 0; i < count(); i++) { const d = Math.abs(colsOf(i) - want); if (d < bd) { bd = d; best = i; } }
      level = best;
      applyLevel();
    };

    const opt = { passive: false } as const;
    document.addEventListener("pointerdown", down, opt);
    document.addEventListener("pointermove", move, opt);
    document.addEventListener("pointerup", up, opt);
    document.addEventListener("pointercancel", up, opt);
    document.addEventListener("touchmove", touchmove, opt);
    for (const n of ["gesturestart", "gesturechange", "gestureend"]) document.addEventListener(n, gestureEv, opt);
    addEventListener("wheel", wheel, opt);
    addEventListener("resize", resize);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", up);
      document.removeEventListener("pointercancel", up);
      document.removeEventListener("touchmove", touchmove);
      for (const n of ["gesturestart", "gesturechange", "gestureend"]) document.removeEventListener(n, gestureEv);
      removeEventListener("wheel", wheel);
      removeEventListener("resize", resize);
      if (flipTimer) clearTimeout(flipTimer);
      if (wheelEnd) clearTimeout(wheelEnd);
      lockNative(false);
    };
  }, [ref, paused]);

  return api;
}
