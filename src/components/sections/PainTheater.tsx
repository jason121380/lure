"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Film, Palette, Sparkles, Target } from "lucide-react";
import { kindMeta, type PainChapter } from "@/content/data";
import { Arrow } from "@/components/ui";
import { CourseArt, ServiceArt } from "@/components/visual/CourseArt";
import { DuoIcon, painTrioIcons } from "@/components/visual/Icons";
import {
  BeautyosMock,
  LurebizMock,
  LurechatMock,
  LuredashMock,
  MeimateMock,
} from "@/components/visual/Mockups";

function StageVisual({ visual }: { visual: PainChapter["visual"] }) {
  switch (visual) {
    case "ads":
      return (
        <div className="space-y-4">
          <ServiceArt slug="ads" sizes="(min-width: 1024px) 42vw, 100vw" priority />
          <LuredashMock theme="light" />
        </div>
      );
    case "inbox":
      return (
        <div className="space-y-4">
          <LurechatMock theme="light" />
          <MeimateMock theme="light" />
        </div>
      );
    case "search":
      return (
        <div className="space-y-4">
          <ServiceArt slug="web" sizes="(min-width: 1024px) 42vw, 100vw" />
          <LurebizMock theme="light" />
        </div>
      );
    case "ops":
      return (
        <div className="space-y-4">
          <BeautyosMock theme="light" />
          <ul className="grid grid-cols-3 gap-2.5 text-center">
            {[
              ["打單結帳", "即時入帳"],
              ["抽成薪資", "規則自動算"],
              ["庫存報表", "一眼看清"],
            ].map(([k, v]) => (
              <li key={k} className="rounded-xl border border-line bg-surface px-3 py-3.5">
                <CheckCircle2 className="mx-auto h-4 w-4 text-lure" strokeWidth={2} />
                <p className="mt-2 text-[12px] font-medium text-ink">{k}</p>
                <p className="mt-0.5 text-[11px] text-muted">{v}</p>
              </li>
            ))}
          </ul>
        </div>
      );
    case "social":
      return (
        <div className="space-y-4">
          <ServiceArt slug="social" sizes="(min-width: 1024px) 42vw, 100vw" />
          <ul className="grid grid-cols-3 gap-2.5 text-center">
            {[
              { icon: Target, t: "帳號定位" },
              { icon: Palette, t: "一致視覺" },
              { icon: Film, t: "手藝短影音" },
            ].map((x) => {
              const I = x.icon;
              return (
                <li key={x.t} className="rounded-xl border border-line bg-surface px-3 py-3.5">
                  <I className="mx-auto h-4 w-4 text-lure" strokeWidth={1.9} />
                  <p className="mt-2 text-[12px] font-medium text-ink">{x.t}</p>
                </li>
              );
            })}
          </ul>
        </div>
      );
    case "team":
      return (
        <div className="grid grid-cols-2 gap-3.5">
          {[
            { slug: "marketing", label: "行銷觀念" },
            { slug: "instagram", label: "IG 經營" },
            { slug: "photography", label: "拍攝 攝影" },
            { slug: "ai", label: "AI 應用" },
          ].map((c) => (
            <Link
              key={c.slug}
              href={`/courses/${c.slug}`}
              className="group block overflow-hidden rounded-[16px] border border-line bg-white p-2.5 transition-transform duration-300 hover:-translate-y-1"
            >
              <CourseArt slug={c.slug} sizes="(min-width: 1024px) 20vw, 46vw" />
              <p className="mt-2.5 flex items-center justify-between px-1 text-[13px] font-medium tracking-[0.06em] text-ink">
                {c.label}
                <Arrow className="h-3.5 w-3.5 text-lure" />
              </p>
            </Link>
          ))}
        </div>
      );
  }
}

/**
 * 黏性捲動痛點章節切換劇院：
 * - 桌機：捲動左側 6 大痛點章節時，右側黏性展演台即時流暢切換對應視覺與產品介面。
 * - 手機：每個痛點精簡卡片直接內嵌視覺，純 transform／opacity 錯落浮現，iPhone 60fps 不卡頓。
 */
export function PainTheater({ chapters }: { chapters: PainChapter[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const els = refs.current.filter((el): el is HTMLElement => el !== null);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const idx = Number((e.target as HTMLElement).dataset.idx);
          if (!Number.isNaN(idx)) setActive(idx);
        }
      },
      { rootMargin: "-32% 0px -48% 0px", threshold: 0.05 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const current = chapters[active] ?? chapters[0];

  return (
    <section id="pains" className="bg-white py-16 md:py-24" aria-label="美業商家六大痛點與解法">
      <div className="container-x">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start lg:gap-16">
          {/* 左側：6 個精簡痛點章節（各含 3 個 ≤12 字圖示標籤） */}
          <div className="min-w-0 space-y-12 lg:space-y-20">
            {chapters.map((ch, idx) => {
              const icons = painTrioIcons[ch.visual];
              const isActive = idx === active;
              return (
                <article
                  key={ch.id}
                  id={ch.id}
                  data-idx={idx}
                  ref={(el) => {
                    refs.current[idx] = el;
                  }}
                  onMouseEnter={() => setActive(idx)}
                  className={`relative min-w-0 scroll-mt-28 pl-5 transition-opacity duration-400 lg:py-4 lg:pl-7 ${
                    isActive ? "opacity-100" : "lg:opacity-55 lg:hover:opacity-100"
                  }`}
                >
                  {/* 左側動態高亮軌道線 */}
                  <span aria-hidden className="absolute inset-y-0 left-0 w-[2px] bg-line" />
                  <span
                    aria-hidden
                    className={`absolute inset-y-0 left-0 w-[3px] origin-top bg-lure transition-transform duration-500 ${
                      isActive ? "scale-y-100" : "scale-y-0"
                    }`}
                  />

                  <div className="flex items-center gap-3">
                    <span className="text-[13px] font-medium tabular-nums tracking-[0.08em] text-lure">
                      0{idx + 1}
                    </span>
                    <span className="text-[13px] font-medium tracking-[0.06em] text-muted">{ch.category}</span>
                  </div>

                  <h2 className="t-h2 mt-3">
                    <span className="block">{ch.titleLines[0]}</span>
                    <span className="block">{ch.titleLines[1]}</span>
                  </h2>

                  {/* 3 個精簡短標籤（各 ≤12 字）＋專屬圖示 */}
                  <ul className="pill-trio mt-6">
                    <li className="trio-row group" data-reveal="left" style={{ ["--d" as string]: "0ms" }}>
                      <DuoIcon icon={icons.pain} size="sm" />
                      <div className="min-w-0">
                        <span className="block text-[11px] font-medium tracking-[0.06em] text-muted">你遇到的狀況</span>
                        <span className="block text-[15px] font-normal tracking-[0.05em] text-ink">{ch.situation}</span>
                      </div>
                    </li>
                    <li className="trio-row group" data-reveal="left" style={{ ["--d" as string]: "70ms" }}>
                      <DuoIcon icon={icons.help} size="sm" tone="lure" />
                      <div className="min-w-0">
                        <span className="block text-[11px] font-medium tracking-[0.06em] text-lure">我們怎麼幫</span>
                        <span className="block text-[15px] font-normal tracking-[0.05em] text-ink">{ch.howWeHelp}</span>
                      </div>
                    </li>
                    <li className="trio-row group" data-reveal="left" style={{ ["--d" as string]: "140ms" }}>
                      <DuoIcon icon={icons.gain} size="sm" tone="ink" />
                      <div className="min-w-0">
                        <span className="block text-[11px] font-medium tracking-[0.06em] text-ink">你會得到什麼</span>
                        <span className="block text-[15px] font-normal tracking-[0.05em] text-ink">{ch.outcome}</span>
                      </div>
                    </li>
                  </ul>

                  {/* 手機版直接內嵌視覺 */}
                  <div className="mt-6 lg:hidden" data-reveal="scale">
                    <StageVisual visual={ch.visual} />
                  </div>

                  {/* 對應解法連結 */}
                  <div className="mt-6 flex flex-wrap gap-2">
                    {ch.solutions.map((s) => (
                      <Link
                        key={s.href}
                        href={s.href}
                        className="group inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-4 py-2 text-[13px] font-medium tracking-[0.04em] text-ink transition-colors duration-250 hover:border-peach hover:bg-peach/45 hover:text-ink"
                      >
                        <span className="text-[11px] font-medium text-muted group-hover:text-body">
                          {kindMeta[s.kind].label}
                        </span>
                        <span>{s.label}</span>
                        <Arrow className="h-3.5 w-3.5" />
                      </Link>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>

          {/* 右側桌機黏性動態展演台 */}
          <div className="hidden lg:sticky lg:top-28 lg:block">
            <div className="panel p-6 md:p-7" data-spotlight>
              <div className="mb-5 flex items-center justify-between gap-3 border-b border-line pb-4">
                <div className="flex items-center gap-2 text-[13px] font-medium tracking-[0.06em] text-ink">
                  <Sparkles className="spark-pulse h-4 w-4 text-lure" strokeWidth={2} />
                  <span>{current.shortLabel}</span>
                </div>
                <div className="flex items-center gap-1.5" role="tablist" aria-label="切換痛點視覺">
                  {chapters.map((ch, idx) => (
                    <button
                      key={ch.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === active}
                      aria-label={ch.shortLabel}
                      onClick={() => {
                        setActive(idx);
                        refs.current[idx]?.scrollIntoView({ behavior: "smooth", block: "center" });
                      }}
                      className={`h-7 rounded-full px-2.5 text-[11px] font-medium tabular-nums transition-colors duration-250 ${
                        idx === active
                          ? "bg-lure text-white"
                          : "bg-surface text-muted hover:bg-peach/60 hover:text-ink"
                      }`}
                    >
                      0{idx + 1}
                    </button>
                  ))}
                </div>
              </div>

              <div key={current.visual} className="swap-in">
                <StageVisual visual={current.visual} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
