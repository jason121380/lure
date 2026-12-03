"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { cardHeadline, pagePath, type PageData } from "@/content/data";
import { Arrow } from "@/components/ui";
import { DuoIcon, kindIcon, slugIcon } from "@/components/visual/Icons";
import { ToolMock } from "@/components/visual/Mockups";

/**
 * 首頁 AI 工具曜石黑互動展演台：
 * - 桌機：左側 5 項精準軌道清單（點擊／滑過／鍵盤聚焦即時切換），右側展示介面與功能。
 * - 手機：上方橫向快選列＋下方完整介面示意，讓手機訪客也能實際體驗全部 5 套工具。
 */
export function ToolSwitcher({ tools }: { tools: PageData[] }) {
  const [i, setI] = useState(0);
  const t = tools[i];
  if (!t) return null;

  return (
    <div className="grid min-w-0 gap-6 lg:grid-cols-[0.82fr_1.38fr] lg:items-start lg:gap-8">
      {/* 手機橫向選擇列 */}
      <div
        className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:hidden"
        role="tablist"
        aria-label="LURE AI 工具列表"
      >
        {tools.map((tool, idx) => {
          const active = idx === i;
          return (
            <button
              key={tool.slug}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setI(idx)}
              className={`shrink-0 rounded-full px-4 py-2.5 text-[14px] font-semibold transition-colors duration-250 ${
                active
                  ? "bg-lure text-white"
                  : "border border-[#2b2b2b] bg-[#161616] text-[#c7c7c7] hover:text-white"
              }`}
            >
              {tool.name}
            </button>
          );
        })}
      </div>

      {/* 桌機左側精準選單 */}
      <div className="hidden lg:block" role="tablist" aria-label="LURE AI 工具列表">
        <ul className="divide-y divide-[#222222] border-y border-[#222222]">
          {tools.map((tool, idx) => {
            const active = idx === i;
            return (
              <li key={tool.slug}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setI(idx)}
                  onMouseEnter={() => setI(idx)}
                  onFocus={() => setI(idx)}
                  className={`group relative flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition-colors duration-250 ${
                    active ? "bg-[#161616]" : "hover:bg-[#121212]"
                  }`}
                >
                  <span
                    aria-hidden
                    className={`absolute inset-y-0 left-0 w-[3px] transition-opacity duration-250 ${
                      active ? "bg-lure opacity-100" : "bg-lure opacity-0"
                    }`}
                  />
                  <span className="flex min-w-0 items-center gap-4">
                    <DuoIcon icon={slugIcon[tool.slug] ?? kindIcon.tool} size="sm" />
                    <span className="min-w-0">
                      <span className="flex items-baseline gap-2.5">
                        <span className={`text-[12px] font-bold tabular-nums ${active ? "text-lure" : "text-[#6e6e6e]"}`}>
                          0{idx + 1}
                        </span>
                        <span className={`text-[19px] font-bold tracking-tight ${active ? "text-white" : "text-[#b8b8b8] group-hover:text-white"}`}>
                          {tool.name}
                        </span>
                      </span>
                      <span className="mt-0.5 block truncate text-[13px] text-[#8a8a8a]">{tool.tagline}</span>
                    </span>
                  </span>
                  <Arrow
                    className={`transition-transform duration-300 ${
                      active ? "translate-x-0.5 text-lure" : "text-[#555555] group-hover:text-white"
                    }`}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* 右側深色產品展演面板（桌機與手機皆可見） */}
      <div className="panel-dark min-w-0 overflow-hidden p-6 sm:p-8 lg:p-10" aria-live="polite" data-spotlight>
        <div key={t.slug} className="swap-in">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[13px] font-semibold text-[#9a9a9a]">
              <span className="text-lure">0{i + 1}</span> {t.name} {t.tagline}
            </p>
            {t.externalUrl && (
              <a
                href={t.externalUrl}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-1 text-[13px] font-medium text-[#b5b5b5] transition-colors hover:text-white"
              >
                {t.externalUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
              </a>
            )}
          </div>

          <h3 className="mt-3 text-[26px] font-extrabold leading-tight tracking-tight text-white sm:text-[32px]">
            {cardHeadline(t)}
          </h3>
          <p className="mt-3 max-w-[36em] text-[15px] leading-relaxed text-[#b5b5b5]">{t.summary}</p>

          <ul className="mt-5 flex flex-wrap gap-2">
            {t.items.map((it) => (
              <li
                key={it.name}
                className="rounded-full border border-[#2a2a2a] bg-[#191919] px-3.5 py-1 text-[12px] font-medium text-[#d4d4d4]"
              >
                {it.name}
              </li>
            ))}
          </ul>

          <div className="mt-7">
            <ToolMock slug={t.slug} theme="dark" />
          </div>

          <div className="btn-row mt-7 flex flex-wrap items-center gap-3">
            <Link href={pagePath(t)} className="btn btn-lure" data-magnetic="0.16">
              認識 {t.name} <Arrow />
            </Link>
            <Link href="/ai-tools" className="btn btn-dark-outline">
              看全部 AI 工具
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
