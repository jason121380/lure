"use client";

import Link from "next/link";
import { useId, useState } from "react";
import type { ServicePageData } from "@/content/data";

/** 服務切換：桌機左側清單切換右側浮動面板；手機版全部展開（內容一律在 HTML 中，利於 SEO） */
export function ServiceSwitcher({ pages }: { pages: ServicePageData[] }) {
  const [active, setActive] = useState(0);
  const uid = useId();
  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div role="tablist" aria-label="LURE 服務項目" aria-orientation="vertical" className="hidden lg:col-span-5 lg:flex lg:flex-col">
        {pages.map((p, i) => (
          <button
            key={p.slug}
            role="tab"
            id={`${uid}-tab-${i}`}
            aria-selected={active === i}
            aria-controls={`${uid}-panel-${i}`}
            tabIndex={active === i ? 0 : -1}
            onPointerEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onClick={() => setActive(i)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                const next = (i + (e.key === "ArrowDown" ? 1 : -1) + pages.length) % pages.length;
                document.getElementById(`${uid}-tab-${next}`)?.focus();
              }
            }}
            className={`group flex items-baseline justify-between gap-6 border-b border-hairline py-5 text-left transition-colors duration-500 ${
              active === i ? "text-ink" : "text-silver hover:text-stone"
            }`}
          >
            <span className="t-h3 !text-[clamp(1.5rem,1.1rem+1.4vw,2.5rem)] !leading-tight">{p.name}</span>
            <span
              aria-hidden
              className={`h-2 w-2 shrink-0 rounded-full bg-lure transition-transform duration-500 ${active === i ? "scale-100" : "scale-0"}`}
            />
          </button>
        ))}
      </div>
      <div className="grid gap-5 lg:col-span-7 lg:grid-cols-1 lg:grid-rows-1">
        {pages.map((p, i) => (
          <div
            key={p.slug}
            id={`${uid}-panel-${i}`}
            role="tabpanel"
            aria-labelledby={`${uid}-tab-${i}`}
            data-state={active === i ? "active" : "inactive"}
            className="svc-panel rounded-card border border-hairline bg-paper p-6 shadow-float md:p-10 lg:[grid-area:1/1]"
          >
            <h3 className="t-h3">{p.name}</h3>
            <p className="mt-3 text-stone">{p.summary}</p>
            <ul className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {p.items.slice(0, 6).map((it) => (
                <li key={it.name} className="border-t border-hairline pt-4">
                  <p className="font-medium">{it.name}</p>
                  <p className="mt-1 text-[14px] leading-relaxed text-ash">{it.description}</p>
                </li>
              ))}
            </ul>
            <Link href={`/services/${p.slug}`} className="btn btn-ghost mt-9 !min-h-11 text-[15px]">
              了解{p.name}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
