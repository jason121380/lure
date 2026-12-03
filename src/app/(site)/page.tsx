import type { Metadata } from "next";
import Link from "next/link";
import { Bubbles } from "@/components/motion/Bubbles";
import { SplitLine } from "@/components/motion/Split";
import { CaseGrid, CasesMore, TrackStats } from "@/components/sections/Cases";
import { Marquee } from "@/components/sections/Showcase";
import { ToolSwitcher } from "@/components/sections/ToolSwitcher";
import { Arrow, Ask, CtaCard, FaqList, Fill, SectionHead } from "@/components/ui";
import { BrandStudioArt, CourseArt, ServiceArt } from "@/components/visual/CourseArt";
import { DuoIcon, stepIcons } from "@/components/visual/Icons";
import {
  BeautyosMock,
  HeroMockups,
  LurebizMock,
  LurechatMock,
  LuredashMock,
  MeimateMock,
} from "@/components/visual/Mockups";
import {
  cardHeadline,
  kindMeta,
  pagePath,
  painChapters,
  painQuestions,
  POSITIONING,
  type PageKind,
  type PainChapter,
} from "@/content/data";
import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "LURE 吸引力 解決美業商家找客 私訊 預約與店務痛點",
  absoluteTitle: true,
  description: `LURE 吸引力 ${POSITIONING} 針對髮廊 美容 美甲 美睫等美業商家解決廣告沒預約 私訊回不完漏接 網路找不到與店務對帳耗時 提供代操 luredash lurechat lurebiz BeautyOS Meimate 與實戰課程`,
  path: "/",
  keywords: [
    "LURE",
    "LURE 吸引力",
    "lure ai",
    "美業行銷",
    "美業數位轉型",
    "廣告代操",
    "社群代操",
    "網站製作",
    "luredash",
    "lurechat",
    "lurebiz",
    "BeautyOS",
    "Meimate",
    "美業課程",
  ],
});

const steps = [
  { t: "盤點門店痛點", d: "透過 LINE 或表單先說清楚你現在最卡關的地方 客源 私訊 預約還是店務" },
  { t: "對症規劃解法", d: "不推銷多餘項目 依實際瓶頸建議代操 AI 工具或團隊訓練的合適做法" },
  { t: "執行與系統導入", d: "確認後由專屬團隊接手執行 工具導入與操作流程陪你一起設定好" },
  { t: "追蹤成效持續調整", d: "定期檢視詢問 預約與執行狀況 讓每一步投入都看得到進展" },
];

function PainNarrative({ chapter, index }: { chapter: PainChapter; index: number }) {
  return (
    <div className="min-w-0" data-reveal>
      <div className="flex items-center gap-3 text-[13px] font-semibold text-muted">
        <span className="font-black tabular-nums text-lure">0{index + 1}</span>
        <span>{chapter.category}</span>
      </div>

      <h2 id={`${chapter.id}-h`} className="t-h2 mt-3.5">
        <span className="block">{chapter.titleLines[0]}</span>
        <span className="block">{chapter.titleLines[1]}</span>
      </h2>

      <dl className="mt-7 divide-y divide-line border-y border-line">
        <div className="py-5">
          <dt className="text-[12px] font-bold text-muted">你遇到的狀況</dt>
          <dd className="mt-2 text-[16px] font-bold leading-relaxed text-ink">{chapter.situation}</dd>
        </div>
        <div className="py-5">
          <dt className="text-[12px] font-bold text-lure">我們怎麼幫</dt>
          <dd className="mt-2 text-[15px] leading-relaxed text-body">{chapter.howWeHelp}</dd>
        </div>
        <div className="py-5">
          <dt className="text-[12px] font-bold text-ink">你會得到什麼</dt>
          <dd className="mt-2 text-[15px] leading-relaxed text-body">{chapter.outcome}</dd>
        </div>
      </dl>

      <div className="mt-7 flex flex-wrap gap-2.5">
        {chapter.solutions.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className="group inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-4 py-2.5 text-[14px] font-semibold text-ink transition-colors duration-250 hover:border-obsidian hover:bg-obsidian hover:text-white"
          >
            <span className="text-[12px] font-medium text-muted group-hover:text-[#bdbdbd]">
              {kindMeta[s.kind].label}
            </span>
            <span>{s.label}</span>
            <Arrow className="h-3.5 w-3.5" />
          </Link>
        ))}
      </div>
    </div>
  );
}

export default async function HomePage() {
  const c = await getContent();
  const byKind = (k: PageKind) => c.pages.filter((p) => p.kind === k);
  const homeFaqs = c.faqs.filter((f) => f.page === "home").map((f) => ({ q: f.question, a: f.answer }));
  const [l0, l1] = c.home.h1Lines;
  const [chAds, chInbox, chSearch, chOps, chSocial, chTeam] = painChapters;

  return (
    <>
      {/* ---------- 首屏：從美業商家的經營困擾開場 ---------- */}
      <section className="relative overflow-hidden bg-white" data-hero>
        <Bubbles variant="hero" />
        <div className="container-x relative z-10 pb-16 pt-28 md:pb-24 md:pt-36">
          <div className="grid items-center gap-12 lg:grid-cols-[1.06fr_0.94fr] lg:gap-14">
            <div className="min-w-0">
              <div
                className="rise flex flex-col gap-1 text-[13px] font-semibold text-muted sm:flex-row sm:items-center sm:gap-4"
                style={{ ["--d" as string]: "0ms" }}
              >
                <span className="text-ink">{c.home.tag}</span>
                <span aria-hidden className="hidden h-3.5 w-[1px] bg-line-strong sm:inline-block" />
                <span>髮廊 美容 美甲 美睫與個人設計師</span>
              </div>

              <Ask className="rise mt-6 md:mt-7">
                技術越做越好 客人卻越來越難找 預約與店務全壓在自己身上
              </Ask>

              <h1 className="t-hero mt-4" aria-label={`${l0} ${l1}${c.home.h1Accent}`}>
                <SplitLine delay={30}>{l0}</SplitLine>
                <SplitLine delay={110}>
                  {l1}
                  <span className="whitespace-nowrap">{c.home.h1Accent}</span>
                </SplitLine>
              </h1>

              <p className="t-lead rise mt-6 max-w-[34em]" style={{ ["--d" as string]: "180ms" }}>
                <Fill text={c.home.lead} />
              </p>

              <div
                className="btn-row rise mt-8 flex flex-wrap items-center gap-3.5 md:mt-10"
                style={{ ["--d" as string]: "260ms" }}
              >
                <a href={c.brand.lineUrl} target="_blank" rel="noopener" className="btn btn-lure" data-magnetic="0.2">
                  聊聊你現在卡在哪
                </a>
                <a href="#pains" className="btn btn-soft">
                  先看美業常見痛點 <Arrow />
                </a>
              </div>

              <p
                className="rise mt-9 border-t border-line pt-6 text-[13px] font-medium text-muted"
                style={{ ["--d" as string]: "340ms" }}
              >
                不硬推套餐 先看門店卡在哪一段 再對症安排代操 AI 工具或團隊實戰訓練
              </p>
            </div>

            <div className="rise min-w-0" style={{ ["--d" as string]: "220ms" }}>
              <HeroMockups />
            </div>
          </div>
        </div>
      </section>

      {/* ---------- 美業商家痛點快選索引 ---------- */}
      <nav aria-label="美業商家常見痛點導覽" className="border-y border-line bg-white">
        <div className="container-x">
          <ol className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 lg:divide-x lg:divide-line">
            {painChapters.map((ch, i) => (
              <li
                key={ch.id}
                className={`border-b border-line last:border-b-0 lg:border-b-0 ${
                  i % 2 === 0 ? "border-r border-line sm:border-r-0" : ""
                }`}
              >
                <a
                  href={`#${ch.id}`}
                  className="group flex h-full flex-col justify-between gap-2 px-4 py-5 transition-colors hover:bg-surface lg:px-5 lg:py-6 lg:first:pl-0"
                >
                  <span className="text-[12px] font-black tabular-nums text-lure">0{i + 1}</span>
                  <span className="text-[14px] font-bold leading-snug text-ink transition-colors group-hover:text-lure">
                    {ch.shortLabel}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </nav>

      {/* ---------- 痛點章節主體 ---------- */}
      <div id="pains">
        {/* 痛點 01：廣告花了沒預約 */}
        <section id={chAds.id} className="bg-white py-20 md:py-28" aria-labelledby={`${chAds.id}-h`}>
          <div className="container-x grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
            <PainNarrative chapter={chAds} index={0} />
            <div className="min-w-0 space-y-5" data-reveal="scale">
              <ServiceArt slug="ads" sizes="(min-width: 1024px) 44vw, 100vw" priority />
              <LuredashMock theme="light" />
            </div>
          </div>
        </section>

        {/* 痛點 02：私訊回不完一忙就漏接 */}
        <section id={chInbox.id} className="border-y border-line bg-surface py-20 md:py-28" aria-labelledby={`${chInbox.id}-h`}>
          <div className="container-x grid items-center gap-12 lg:grid-cols-[0.98fr_1.02fr] lg:gap-16">
            <div className="order-2 min-w-0 space-y-5 lg:order-1" data-reveal="scale">
              <LurechatMock theme="light" />
              <MeimateMock theme="light" />
            </div>
            <div className="order-1 min-w-0 lg:order-2">
              <PainNarrative chapter={chInbox} index={1} />
            </div>
          </div>
        </section>

        {/* 痛點 03：網路上找不到你 */}
        <section id={chSearch.id} className="bg-white py-20 md:py-28" aria-labelledby={`${chSearch.id}-h`}>
          <div className="container-x grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
            <PainNarrative chapter={chSearch} index={2} />
            <div className="min-w-0 space-y-5" data-reveal="scale">
              <ServiceArt slug="web" sizes="(min-width: 1024px) 44vw, 100vw" />
              <LurebizMock theme="light" />
            </div>
          </div>
        </section>

        {/* 痛點 04：店務與抽成靠人工 */}
        <section id={chOps.id} className="border-y border-line bg-surface py-20 md:py-28" aria-labelledby={`${chOps.id}-h`}>
          <div className="container-x grid items-center gap-12 lg:grid-cols-[0.98fr_1.02fr] lg:gap-16">
            <div className="order-2 min-w-0 space-y-5 lg:order-1" data-reveal="scale">
              <BeautyosMock theme="light" />
              <div className="panel p-6">
                <p className="text-[12px] font-bold text-lure">從人工變系統的日常改變</p>
                <ul className="mt-4 divide-y divide-line text-[14px]">
                  <li className="flex items-start justify-between gap-4 py-3 first:pt-0">
                    <span className="text-muted">紙本打單與手寫帳本</span>
                    <span className="text-right font-bold text-ink">結帳收支即時紀錄</span>
                  </li>
                  <li className="flex items-start justify-between gap-4 py-3">
                    <span className="text-muted">月底手動對抽成算薪水</span>
                    <span className="text-right font-bold text-ink">依店內規則自動核算</span>
                  </li>
                  <li className="flex items-start justify-between gap-4 py-3 last:pb-0">
                    <span className="text-muted">庫存靠目測盤點</span>
                    <span className="text-right font-bold text-ink">進銷存與營收報表同步</span>
                  </li>
                </ul>
              </div>
            </div>
            <div className="order-1 min-w-0 lg:order-2">
              <PainNarrative chapter={chOps} index={3} />
            </div>
          </div>
        </section>

        {/* 痛點 05：IG 天天發卻沒人預約 */}
        <section id={chSocial.id} className="bg-white py-20 md:py-28" aria-labelledby={`${chSocial.id}-h`}>
          <div className="container-x grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
            <PainNarrative chapter={chSocial} index={4} />
            <div className="min-w-0" data-reveal="scale">
              <ServiceArt slug="social" sizes="(min-width: 1024px) 46vw, 100vw" />
            </div>
          </div>
        </section>

        {/* 痛點 06：員工不會拍不會發 每次都要等外包 */}
        <section id={chTeam.id} className="border-t border-line bg-white py-20 md:py-28" aria-labelledby={`${chTeam.id}-h`}>
          <div className="container-x">
            <div className="grid items-end gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-16" data-reveal>
              <div className="min-w-0">
                <div className="flex items-center gap-3 text-[13px] font-semibold text-muted">
                  <span className="font-black tabular-nums text-lure">06</span>
                  <span>{chTeam.category}</span>
                </div>
                <Ask className="mt-4">{chTeam.situation}</Ask>
                <h2 id={`${chTeam.id}-h`} className="t-h2 mt-3.5">
                  <span className="block">{chTeam.titleLines[0]}</span>
                  <span className="block">{chTeam.titleLines[1]}</span>
                </h2>
              </div>
              <div className="space-y-3 text-[15px] leading-relaxed text-body">
                <p>
                  <span className="font-bold text-lure">我們怎麼幫</span> {chTeam.howWeHelp}
                </p>
                <p>
                  <span className="font-bold text-ink">你會得到什麼</span> {chTeam.outcome}
                </p>
              </div>
            </div>

            <ul className="mt-12 grid gap-6 md:mt-16 md:grid-cols-2">
              {byKind("course").map((p, i) => (
                <li key={p.slug} className="min-w-0" data-reveal style={{ ["--d" as string]: `${(i % 2) * 80}ms` }}>
                  <Link
                    href={pagePath(p)}
                    className="panel panel-hover group grid h-full gap-6 overflow-hidden p-5 sm:grid-cols-[0.95fr_1.05fr] sm:items-center md:p-6"
                    data-spotlight
                    data-tilt
                  >
                    <CourseArt slug={p.slug} sizes="(min-width: 1024px) 24vw, (min-width: 640px) 44vw, 100vw" />
                    <div className="flex h-full min-w-0 flex-col justify-between">
                      <div>
                        <p className="text-[12px] font-bold text-lure">{p.tagline}</p>
                        <p className="mt-1.5 text-[13px] font-medium text-muted">{painQuestions[p.slug]}</p>
                        <h3 className="mt-2.5 text-[20px] font-bold leading-snug tracking-tight text-ink">
                          {cardHeadline(p)}
                        </h3>
                        <p className="mt-2 text-[14px] leading-relaxed text-muted">{p.summary}</p>
                      </div>
                      <span className="mt-5 flex items-center justify-between border-t border-line pt-4 text-[14px] font-semibold text-ink">
                        看怎麼幫團隊學會
                        <span className="arrow-cue">
                          <Arrow />
                        </span>
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* ---------- 曜石黑互動展演台：實際切換體驗 LURE AI 工具如何分擔瑣事 ---------- */}
      <section className="surface-dark relative overflow-hidden bg-obsidian py-20 text-white md:py-28" aria-labelledby="ai-h">
        <Bubbles variant="dark" />
        <div className="container-x relative z-10">
          <SectionHead
            id="ai-h"
            dark
            ask="每天被廣告後台 私訊 評論 預約與對帳切得零碎"
            title="把重複的事交給 AI 工具 每個卡關點都有對應解法"
            lines={["把重複的事交給 AI 工具", "每個卡關點都有對應解法"]}
            lead="每一套 lure ai 工具都從美業門店真實困擾出發 可以先導入最痛的那一套 也能依門店階段搭配使用"
          />
          <div className="mt-12 md:mt-16" data-reveal>
            <ToolSwitcher tools={byKind("tool")} />
          </div>
        </div>
      </section>

      {/* ---------- 為什麼 LURE 懂美業現場 ---------- */}
      <section className="container-x py-20 md:py-28" aria-labelledby="about-h">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div className="min-w-0" data-reveal>
            <Ask className="mb-3.5">找過一般行銷公司 卻覺得對方不懂美業門店的日常</Ask>
            <h2 id="about-h" className="t-h2">
              <span className="block">懂美業現場的每一步</span>
              <span className="block">LURE 陪你把流量變預約</span>
            </h2>
            <div className="mt-7 space-y-4 text-[16px] leading-relaxed text-body">
              {c.home.brandStory.map((p) => (
                <p key={p.slice(0, 12)}>{p}</p>
              ))}
            </div>
            <div className="mt-8">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-[15px] font-bold text-ink underline decoration-line-strong underline-offset-4 transition-[gap,text-decoration-color] duration-300 hover:gap-3 hover:decoration-ink"
              >
                進一步認識 LURE 吸引力 <Arrow />
              </Link>
            </div>
          </div>

          <div className="min-w-0" data-reveal="scale">
            <BrandStudioArt sizes="(min-width: 1024px) 46vw, 100vw" />
          </div>
        </div>
      </section>

      {/* ---------- 動態字標橫幅 ---------- */}
      <Marquee items={c.pages.map((p) => p.name)} />

      {/* ---------- 服務實績與客戶案例（保留 TODO 佔位） ---------- */}
      <section className="bg-white py-20 md:py-28" aria-labelledby="cases-h">
        <div className="container-x">
          <SectionHead
            id="cases-h"
            ask="說得再好聽 別間美業門店到底做出了什麼改變"
            title="看美業品牌怎麼突破卡關 從痛點到成效的真實紀錄"
            lines={["看美業品牌怎麼突破卡關", "從痛點到成效的真實紀錄"]}
            lead="每個案例都寫清楚合作前卡在哪裡 我們用了哪些做法 實際改變了什麼數字"
          />
          <div className="mt-10 md:mt-14">
            <TrackStats />
          </div>
          <div className="mt-8 md:mt-10">
            <CaseGrid />
          </div>
          <CasesMore />
        </div>
      </section>

      {/* ---------- 合作開始方式 ---------- */}
      <section className="border-y border-line bg-surface py-20 md:py-28" aria-labelledby="flow-h">
        <div className="container-x">
          <SectionHead
            id="flow-h"
            ask="想找人幫忙 又怕被推銷不需要的方案"
            title="先搞懂你卡在哪裡 再對症安排最適合的做法"
            lines={["先搞懂你卡在哪裡", "再對症安排最適合的做法"]}
            lead="流程清楚不繞彎路 從盤點瓶頸到看見成效 每一步都對得上門店真實目標"
          />
          <ol className="mt-12 grid gap-8 md:mt-16 md:grid-cols-4 md:gap-6">
            {steps.map((s, i) => (
              <li
                key={s.t}
                className="border-t border-line-strong pt-6"
                data-reveal
                style={{ ["--d" as string]: `${i * 80}ms` }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[32px] font-black leading-none tracking-tight text-lure tabular-nums">
                    0{i + 1}
                  </span>
                  <DuoIcon icon={stepIcons[i]} size="sm" />
                </div>
                <h3 className="mt-6 text-[20px] font-bold tracking-tight text-ink">{s.t}</h3>
                <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- 常見問題與行動召喚 ---------- */}
      <FaqList faqs={homeFaqs} title="開始前 你可能想問的事" />
      <CtaCard lineUrl={c.brand.lineUrl} />
    </>
  );
}
