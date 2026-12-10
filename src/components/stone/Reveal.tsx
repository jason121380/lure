"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * 捲動淡入：只在 html.motion（未要求減少動態）時運作，替 .rv 與 .rv-line 加上 .in。
 * 每次換頁重新掃描；不載入任何動畫函式庫，只動 transform 與 opacity。
 */
export function Reveal() {
  const pathname = usePathname();
  useEffect(() => {
    const root = document.documentElement;
    const els = Array.from(document.querySelectorAll<HTMLElement>(".rv:not(.in), .rv-line:not(.in)"));
    if (!root.classList.contains("motion") || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);
  return null;
}
