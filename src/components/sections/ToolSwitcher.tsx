"use client";

import Link from "next/link";
import { useState } from "react";
import { cardHeadline, pagePath, type PageData } from "@/content/data";
import { Arrow } from "@/components/ui";
import { DuoIcon, kindIcon, slugIcon } from "@/components/visual/Icons";
import { ToolMock } from "@/components/visual/Mockups";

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
              <span className="flex items-center gap-4">
                <DuoIcon icon={slugIcon[tool.slug] ?? kindIcon.tool} size="sm" />
                <span>
                <span className="block text-lg font-bold tracking-tight">{tool.name}</span>
                <span className="block text-[14px] text-muted">{tool.tagline}</span>
                </span>
              </span>
              <span
                aria-hidden
                className={`h-2.5 w-2.5 shrink-0 rounded-full transition-[background-color,box-shadow] duration-500 ${
                  idx === i ? "bg-ink shadow-[0_0_0_5px_rgb(17_17_17/0.08)]" : "bg-line-strong"
                }`}
              />
            </Link>
          </li>
        ))}
      </ul>
      <div className="card relative hidden overflow-hidden p-10 lg:block" aria-live="polite">
        <div key={t.slug} className="relative animate-[rise_1s_var(--ease-soft)_both]">
          <p className="text-[13px] font-medium text-muted">{t.name} {t.tagline}</p>
          <p className="mt-2 text-[40px] font-bold leading-tight tracking-tight">{cardHeadline(t)}</p>
          <p className="mt-4 max-w-[30em] text-muted">{t.summary}</p>
          {/* 介面示意：每套工具各一張（HTML／CSS 做的，不是截圖） */}
          <ToolMock slug={t.slug} className="mt-8" />
          <Link href={pagePath(t)} className="btn btn-ink mt-8">
            認識 {t.name} <Arrow />
          </Link>
        </div>
      </div>
    </div>
  );
}
