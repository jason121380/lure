"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

type Engine = typeof import("./engine");
let enginePromise: Promise<Engine> | null = null;

function idle(cb: () => void) {
  if ("requestIdleCallback" in window) window.requestIdleCallback(cb, { timeout: 1500 });
  else setTimeout(cb, 300);
}

/** 互動 JS（含 Motion）延後到瀏覽器閒置才載入，不擋 LCP；每次換頁重新掃描新內容。 */
export function MotionBoot() {
  const pathname = usePathname();
  useEffect(() => {
    if (!document.documentElement.classList.contains("motion")) return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    idle(() => {
      enginePromise ??= import("./engine");
      enginePromise.then((m) => {
        if (cancelled) return;
        m.mountGlobal(); // 游標、光暈、陀螺儀：只裝一次，跨頁常駐
        cleanup = m.mount(document);
      });
    });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [pathname]);
  return null;
}
