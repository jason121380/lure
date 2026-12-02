"use client";

import Link from "next/link";
import { useState } from "react";
import { pagePath, type PageData } from "@/content/data";
import { Arrow } from "@/components/ui";

/** 首頁 AI 工具：左側清單（滑過／聚焦就切換），右側大卡片顯示該工具 */
export function ToolSwitcher({ tools }: { tools: PageData[] }) {
  const [i, setI] = useState(0);
  const t = tools[i];
  if (!t) return null;
  return (
    <div className="grid gap-4 md:gap-5 lg:grid-cols-[0.9fr_1.4fr]">
      <ul className="card p-2 md:p-3" role="list">
        {tools.map((tool, idx) => (
          <li key={tool.slug}>
            <Link
              href={pagePath(tool)}
              onMouseEnter={() => setI(idx)}
              onFocus={() => setI(idx)}
              className={`flex items-center justify-between gap-4 rounded-[22px] px-5 py-4 transition-colors duration-500 md:rounded-[28px] ${
                idx === i ? "bg-chip" : "hover:bg-chip/60"
              }`}
            >
              <span>
                <span className="block text-lg font-bold tracking-tight">{tool.name}</span>
                <span className="block text-[14px] text-muted">{tool.tagline}</span>
              </span>
              <span
                aria-hidden
                className={`h-2.5 w-2.5 shrink-0 rounded-full transition-[background-color,box-shadow] duration-500 ${
                  idx === i ? "bg-lure shadow-[0_0_0_6px_rgb(255_107_44/0.15)]" : "bg-line-strong"
                }`}
              />
            </Link>
          </li>
        ))}
      </ul>
      <div className="card beam relative hidden overflow-hidden p-10 lg:block" aria-live="polite">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full [background:radial-gradient(closest-side,#ffb27a,transparent)] opacity-70" />
        <div key={t.slug} className="relative animate-[rise_1s_var(--ease-soft)_both]">
          <p className="text-[13px] text-lure-ink">{t.tagline}</p>
          <p className="mt-2 text-[44px] font-bold leading-tight tracking-tight">{t.name}</p>
          <p className="mt-4 max-w-[30em] text-muted">{t.summary}</p>
          <ul className="mt-8 grid grid-cols-2 gap-3">
            {t.items.slice(0, 4).map((it) => (
              <li key={it.name} className="rounded-[22px] border border-line bg-chip/70 p-4">
                <span className="block font-medium">{it.name}</span>
                <span className="mt-1 block text-[13px] text-muted">{it.description}</span>
              </li>
            ))}
          </ul>
          <Link href={pagePath(t)} className="btn btn-ink mt-8">
            認識 {t.name} <Arrow />
          </Link>
        </div>
      </div>
    </div>
  );
}
