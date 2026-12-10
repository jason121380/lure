"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { cardHeadline, pagePath, type PageData } from "@/content/data";
import { Arrow } from "@/components/ui";
import { DuoIcon, kindIcon, slugIcon } from "@/components/visual/Icons";
import { ToolMock } from "@/components/visual/Mockups";

/**
 * 首頁曜石黑 AI 工具互動展演台（桌機左側精準選單、手機頂部快選列）：
 * 切換時平滑重播介面進場與長條圖成長動效。
 */
export function ToolSwitcher({ tools }: { tools: PageData[] }) {
  const [i, setI] = useState(0);
  const t = tools[i];
  if (!t) return null;

  return (
    <div className="grid min-w-0 gap-6 lg:grid-cols-[0.8fr_1.4fr] lg:items-start lg:gap-8">
      {/* 手機橫向快選列 */}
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
              className={`shrink-0 rounded-full px-4 py-2.5 text-[14px] font-bold tracking-[0.04em] transition-colors duration-250 ${
                active
                  ? "bg-lure text-white"
                  : "border border-obsidian-line bg-obsidian-soft text-on-dark-muted hover:text-white"
              }`}
            >
              {tool.name}
            </button>
          );
        })}
      </div>

      {/* 桌機左側精準切換清單 */}
      <div className="hidden lg:block" role="tablist" aria-label="LURE AI 工具列表">
        <ul className="divide-y divide-obsidian-line border-y border-obsidian-line">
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
                    active ? "bg-obsidian-soft" : "hover:bg-velvet-deep"
                  }`}
                >
                  <span
                    aria-hidden
                    className={`absolute inset-y-0 left-0 w-[3px] origin-top bg-lure transition-transform duration-350 ${
                      active ? "scale-y-100" : "scale-y-0"
                    }`}
                  />
                  <span className="flex min-w-0 items-center gap-4">
                    <DuoIcon icon={slugIcon[tool.slug] ?? kindIcon.tool} size="sm" tone={active ? "lure" : "default"} />
                    <span className="min-w-0">
                      <span className="flex items-baseline gap-2.5">
                        <span className={`text-[12px] font-bold tabular-nums ${active ? "text-lure" : "text-on-dark-dim"}`}>
                          0{idx + 1}
                        </span>
                        <span
                          className={`text-[18px] font-extrabold tracking-[0.05em] ${
                            active ? "text-white" : "text-on-dark-muted group-hover:text-white"
                          }`}
                        >
                          {tool.name}
                        </span>
                      </span>
                      <span className="mt-0.5 block truncate text-[13px] tracking-[0.03em] text-on-dark-faint">
                        {tool.tagline}
                      </span>
                    </span>
                  </span>
                  <Arrow
                    className={`transition-transform duration-300 ${
                      active ? "translate-x-1 text-lure" : "text-on-dark-dim group-hover:text-white"
                    }`}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* 右側深色產品展演面板 */}
      <div className="panel-dark min-w-0 overflow-hidden p-6 sm:p-8 lg:p-10" aria-live="polite" data-spotlight>
        <div key={t.slug} className="swap-in">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[13px] font-bold tracking-[0.05em] text-on-dark-faint">
              <span className="text-lure">0{i + 1}</span> {t.name} {t.tagline}
            </p>
            {t.externalUrl && (
              <a
                href={t.externalUrl}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-1 text-[13px] font-medium text-on-dark-muted transition-colors hover:text-white"
              >
                {t.externalUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
              </a>
            )}
          </div>

          <h3 className="mt-3 text-[24px] font-extrabold leading-snug tracking-[0.07em] text-white sm:text-[30px]">
            {cardHeadline(t)}
          </h3>
          <p className="mt-2.5 max-w-[34em] text-[15px] text-on-dark-muted">{t.summary}</p>

          <ul className="mt-5 flex flex-wrap gap-2">
            {t.items.map((it) => (
              <li
                key={it.name}
                className="rounded-full border border-obsidian-line bg-obsidian-soft px-3.5 py-1 text-[12px] font-semibold tracking-[0.04em] text-on-dark-soft"
              >
                {it.name}
              </li>
            ))}
          </ul>

          <div className="mt-6">
            <ToolMock slug={t.slug} theme="dark" />
          </div>

          <div className="btn-row mt-7 flex flex-wrap items-center gap-3">
            <Link href={pagePath(t)} className="btn btn-lure" data-magnetic="0.18">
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
