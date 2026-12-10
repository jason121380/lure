import type { Metadata } from "next";
import Link from "next/link";
import { Bubbles } from "@/components/motion/Bubbles";
import { SplitLine } from "@/components/motion/Split";
import { CaseGrid, CasesMore, TrackStats } from "@/components/sections/Cases";
import { PainTheater } from "@/components/sections/PainTheater";
import { Marquee } from "@/components/sections/Showcase";
import { ToolSwitcher } from "@/components/sections/ToolSwitcher";
import { Arrow, Ask, CtaCard, FaqList, Fill, SectionHead } from "@/components/ui";
import { BrandStudioArt } from "@/components/visual/CourseArt";
import { brandPillarIcons, DuoIcon, painTrioIcons, stepIcons } from "@/components/visual/Icons";
import { HeroMockups } from "@/components/visual/Mockups";
import { painChapters, POSITIONING, type PageKind } from "@/content/data";
import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "LURE 吸引力 解決美業商家找客 私訊 預約與店務痛點",
  absoluteTitle: true,
  description: `LURE 吸引力 ${POSITIONING} 幫美業解決廣告沒預約 私訊漏接 搜尋找不到與店務混亂 提供代操 luredash lurechat lurebiz BeautyOS Meimate 與實戰課程`,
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

const brandHighlights = [
  { t: "貼近美業現場", d: "熟門店從曝光到回訪" },
  { t: "對症不硬推", d: "先抓最痛瓶頸再開始" },
  { t: "一站整合支援", d: "代操 AI 工具與訓練" },
];

const steps = [
  { t: "盤點痛點", d: "先說目前最卡哪一段" },
  { t: "對症建議", d: "安排最適合的解法" },
  { t: "執行導入", d: "團隊代操或系統設定" },
  { t: "追蹤優化", d: "定期看成效持續調整" },
];

export default async function HomePage() {
  const c = await getContent();
  const byKind = (k: PageKind) => c.pages.filter((p) => p.kind === k);
  const homeFaqs = c.faqs.filter((f) => f.page === "home").map((f) => ({ q: f.question, a: f.answer }));
  const [l0, l1] = c.home.h1Lines;

  return (
    <>
      {/* ---------- 首屏：精簡短句＋寬字距大標＋浮動產品介面 ---------- */}
      <section className="hero-velvet bg-velvet relative overflow-hidden" data-hero>
        <Bubbles variant="hero" />
        <div className="container-x relative z-10 pb-14 pt-28 md:pb-20 md:pt-36">
          <div className="grid items-center gap-10 lg:grid-cols-[1.06fr_0.94fr] lg:gap-14">
            <div className="min-w-0">
              <div
                className="rise flex flex-col gap-1 text-[13px] font-medium tracking-[0.06em] text-muted sm:flex-row sm:items-center sm:gap-4"
                style={{ ["--d" as string]: "0ms" }}
              >
                <span className="text-ink">{c.home.tag}</span>
                <span aria-hidden className="hidden h-3.5 w-[1px] bg-line-strong sm:inline-block" />
                <span>髮廊 美容 美甲 美睫</span>
              </div>

              <Ask className="rise mt-5 md:mt-6">技術很好 預約與店務卻全壓在自己身上</Ask>

              <h1 className="t-hero mt-4" aria-label={`${l0} ${l1}${c.home.h1Accent}`}>
                <SplitLine delay={30}>{l0}</SplitLine>
                <SplitLine delay={120}>
                  {l1}
                  <span className="whitespace-nowrap">{c.home.h1Accent}</span>
                </SplitLine>
              </h1>

              <p className="t-lead rise mt-5 max-w-[30em]" style={{ ["--d" as string]: "180ms" }}>
                <Fill text={c.home.lead} />
              </p>

              <div
                className="btn-row rise mt-8 flex flex-wrap items-center gap-3.5"
                style={{ ["--d" as string]: "260ms" }}
              >
                <a href={c.brand.lineUrl} target="_blank" rel="noopener" className="btn btn-lure" data-magnetic="0.22">
                  聊聊你現在卡在哪
                </a>
                <a href="#pains" className="btn btn-soft">
                  看美業常見痛點 <Arrow />
                </a>
              </div>
            </div>

            <div className="rise min-w-0" style={{ ["--d" as string]: "220ms" }}>
              <HeroMockups />
            </div>
          </div>
        </div>
      </section>

      {/* ---------- 美業痛點圖示快選索引 ---------- */}
      <nav aria-label="美業商家常見痛點導覽" className="border-y border-line bg-white">
        <div className="container-x">
          <ol className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 lg:divide-x lg:divide-line">
            {painChapters.map((ch, i) => {
              const NavIcon = painTrioIcons[ch.visual].nav;
              return (
                <li
                  key={ch.id}
                  data-reveal="pop"
                  style={{ ["--d" as string]: `${i * 55}ms` }}
                  className={`border-b border-line last:border-b-0 lg:border-b-0 ${
                    i % 2 === 0 ? "border-r border-line sm:border-r-0" : ""
                  }`}
                >
                  <a
                    href={`#${ch.id}`}
                    className="group flex h-full flex-col justify-between gap-3 px-4 py-5 transition-colors hover:bg-surface lg:px-5 lg:py-6 lg:first:pl-0"
                  >
                    <div className="flex items-center justify-between">
                      <DuoIcon icon={NavIcon} size="sm" />
                      <span className="text-[12px] font-medium tabular-nums tracking-[0.06em] text-lure">
                        0{i + 1}
                      </span>
                    </div>
                    <span className="text-[14px] font-medium tracking-[0.06em] text-ink transition-colors group-hover:text-lure">
                      {ch.shortLabel}
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </div>
      </nav>

      {/* ---------- 黏性捲動痛點章節劇院（桌機右側黏性切換，手機錯落進場） ---------- */}
      <PainTheater chapters={painChapters} />

      {/* ---------- 曜石黑互動展演台：AI 工具實機示意切換 ---------- */}
      <section className="surface-dark relative overflow-hidden bg-obsidian py-16 text-white md:py-24" aria-labelledby="ai-h">
        <Bubbles variant="dark" />
        <div className="container-x relative z-10">
          <SectionHead
            id="ai-h"
            dark
            ask="廣告 私訊 評論 預約與對帳切得太零碎"
            title="把重複瑣事交給 AI 每個痛點都有解法"
            lines={["把重複瑣事交給 AI", "每個痛點都有解法"]}
            lead="每套 lure ai 工具都能單獨導入 依門店最痛的環節開始"
          />
          <div className="mt-10 md:mt-14" data-reveal="scale">
            <ToolSwitcher tools={byKind("tool")} />
          </div>
        </div>
      </section>

      {/* ---------- 為什麼 LURE 懂美業（精簡短句＋圖示＋視差空間視覺） ---------- */}
      <section className="container-x py-16 md:py-24" aria-labelledby="about-h">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div className="min-w-0">
            <div data-reveal="left">
              <Ask className="mb-3.5">找過一般行銷公司 卻覺得對方不懂美業</Ask>
            </div>
            <h2 id="about-h" className="t-h2" data-reveal="mask">
              <span className="mask-line">
                <span className="mask-inner">懂美業現場每一步</span>
              </span>
              <span className="mask-line">
                <span className="mask-inner" style={{ ["--ld" as string]: "110ms" }}>
                  陪你把流量變預約
                </span>
              </span>
            </h2>

            <p className="mt-4 text-[15px] text-body" data-reveal>
              {c.home.brandStory[1]}
            </p>

            <ul className="mt-7 grid gap-3 sm:grid-cols-3">
              {brandHighlights.map((h, i) => (
                <li
                  key={h.t}
                  className="panel panel-hover group p-4"
                  data-reveal="pop"
                  data-tilt
                  style={{ ["--d" as string]: `${i * 80}ms` }}
                >
                  <DuoIcon icon={brandPillarIcons[i]} size="sm" tone={i === 1 ? "lure" : "default"} />
                  <h3 className="mt-3 text-[15px] font-normal tracking-[0.06em] text-ink">{h.t}</h3>
                  <p className="mt-1 text-[13px] text-muted">{h.d}</p>
                </li>
              ))}
            </ul>

            <div className="mt-7" data-reveal>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-[14px] font-medium tracking-[0.05em] text-ink underline decoration-line-strong underline-offset-4 transition-[gap,text-decoration-color] duration-300 hover:gap-3 hover:decoration-ink"
              >
                認識 LURE 吸引力 <Arrow />
              </Link>
            </div>
          </div>

          <div className="min-w-0" data-reveal="scale" data-parallax="-0.06">
            <BrandStudioArt sizes="(min-width: 1024px) 46vw, 100vw" />
          </div>
        </div>
      </section>

      {/* ---------- 動態字標橫幅 ---------- */}
      <Marquee items={c.pages.map((p) => p.name)} />

      {/* ---------- 服務實績與客戶案例（保留 TODO 佔位） ---------- */}
      <section className="bg-white py-16 md:py-24" aria-labelledby="cases-h">
        <div className="container-x">
          <SectionHead
            id="cases-h"
            ask="別間美業門店到底做出了什麼改變"
            title="看美業品牌突破卡關 從痛點到真實成效"
            lines={["看美業品牌突破卡關", "從痛點到真實成效"]}
            lead="清楚紀錄合作前痛點 執行做法與前後數字變化"
          />
          <div className="mt-8 md:mt-12">
            <TrackStats />
          </div>
          <div className="mt-8">
            <CaseGrid />
          </div>
          <CasesMore />
        </div>
      </section>

      {/* ---------- 合作開始方式（圖示＋單行重點） ---------- */}
      <section className="border-y border-line bg-surface py-16 md:py-24" aria-labelledby="flow-h">
        <div className="container-x">
          <SectionHead
            id="flow-h"
            ask="想找人幫忙 又怕被推銷不需要的方案"
            title="先搞懂你卡在哪裡 再安排對症做法"
            lines={["先搞懂你卡在哪裡", "再安排對症做法"]}
            lead="流程俐落 每一步都對準門店目標"
          />
          <ol className="mt-10 grid gap-6 sm:grid-cols-2 md:mt-14 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li
                key={s.t}
                className="panel panel-hover group p-6"
                data-reveal="scale"
                data-tilt
                data-spotlight
                style={{ ["--d" as string]: `${i * 80}ms` }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[28px] font-light leading-none tabular-nums tracking-[0.06em] text-lure">
                    0{i + 1}
                  </span>
                  <DuoIcon icon={stepIcons[i]} size="sm" tone={i === 0 ? "lure" : "default"} />
                </div>
                <h3 className="mt-5 text-[18px] font-normal tracking-[0.07em] text-ink">{s.t}</h3>
                <p className="mt-2 text-[14px] text-muted">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- 精簡常見問題與行動召喚 ---------- */}
      <FaqList faqs={homeFaqs} title="開始前 常見問題" />
      <CtaCard lineUrl={c.brand.lineUrl} />
    </>
  );
}
