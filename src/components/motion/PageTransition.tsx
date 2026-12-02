"use client";

import { useEffect, useRef } from "react";

let firstMount = true;

/** 頁面轉場：首次載入不動（保護 LCP），之後每次站內換頁做一次遮罩揭露。 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (firstMount) {
      firstMount = false;
      return;
    }
    const el = ref.current;
    if (!el || !document.documentElement.classList.contains("motion")) return;
    window.scrollTo({ top: 0 });
    const a = el.animate(
      [
        { opacity: 0, transform: "translate3d(0, 24px, 0)", clipPath: "inset(6% 0 0 0)" },
        { opacity: 1, transform: "translate3d(0, 0, 0)", clipPath: "inset(0 0 0 0)" },
      ],
      { duration: 700, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
    );
    return () => a.cancel();
  }, []);
  return <div ref={ref}>{children}</div>;
}
