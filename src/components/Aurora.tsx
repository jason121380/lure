"use client";

import { useEffect, useRef } from "react";

/**
 * 全站光暈背景：改寫自 goodui Aurora（radial-gradient 團塊，只動 transform，不用 filter: blur）。
 * 顏色只用 LURE 橘深淺；分頁隱藏時暫停；prefers-reduced-motion 時靜止。
 */
const BLOBS = [
  { c: "#FF9A5C", n: "au-a", t: "26s", k: 90, s: { top: "-28%", right: "-18%", width: "68%" } },
  { c: "#FFD2B0", n: "au-b", t: "32s", k: -60, s: { top: "-22%", left: "-22%", width: "62%" } },
  { c: "#FFB27A", n: "au-c", t: "36s", k: 120, s: { bottom: "-38%", left: "-8%", width: "58%" } },
  { c: "#FF6B2C", n: "au-d", t: "30s", k: -100, s: { bottom: "-46%", right: "-10%", width: "50%" } },
] as const;

export function Aurora() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => el.toggleAttribute("data-paused", document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  return (
    <div ref={ref} className="aurora" aria-hidden="true">
      {BLOBS.map((b) => (
        <i key={b.n} style={{ ...b.s, ["--c" as string]: b.c, ["--n" as string]: b.n, ["--t" as string]: b.t, ["--k" as string]: b.k }} />
      ))}
    </div>
  );
}
