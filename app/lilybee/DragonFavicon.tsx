"use client";

import { useEffect } from "react";

// The tab icon is the dragon flapping, as on the front page. Browsers only animate a favicon that is
// swapped frame by frame, and the parent site's icon tags are removed so they can't win.
export default function DragonFavicon() {
  useEffect(() => {
    const link = Object.assign(document.createElement("link"), { rel: "icon", type: "image/png", href: "/lilybee/assets/favicon.png" });
    // Next keeps re-adding the parent site's favicon.ico to the head, so it is swept out whenever it reappears.
    const sweep = () => { for (const l of document.querySelectorAll('link[rel~="icon"]')) if (l !== link) l.remove(); };
    sweep();
    document.head.append(link);
    const watch = new MutationObserver(sweep);
    watch.observe(document.head, { childList: true });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => { watch.disconnect(); link.remove(); };
    const cv = Object.assign(document.createElement("canvas"), { width: 64, height: 64 });
    const cx = cv.getContext("2d")!;
    const strip = new Image();
    let timer: ReturnType<typeof setInterval> | undefined;
    strip.onload = () => {
      let i = 0;
      timer = setInterval(() => {
        cx.clearRect(0, 0, 64, 64);
        cx.drawImage(strip, i * 64, 0, 64, 64, 0, 0, 64, 64);
        link.href = cv.toDataURL("image/png");
        i = (i + 1) % 16;
      }, 140);
    };
    strip.src = "/lilybee/assets/fav-strip.png";
    return () => { clearInterval(timer); watch.disconnect(); link.remove(); };
  }, []);
  return null;
}
