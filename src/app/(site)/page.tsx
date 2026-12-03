import type { Metadata } from "next";
import Link from "next/link";
import { Bubbles } from "@/components/motion/Bubbles";
import { SplitLine } from "@/components/motion/Split";
import { CaseGrid, CasesMore, TrackStats } from "@/components/sections/Cases";
import { Marquee, Stats } from "@/components/sections/Showcase";
import { ToolSwitcher } from "@/components/sections/ToolSwitcher";
import { Arrow, Ask, CtaCard, FaqList, Fill, SectionHead } from "@/components/ui";
import { BrandStudioArt, CourseArt, ServiceArt } from "@/components/visual/CourseArt";
import { DuoIcon, kindIcon, stepIcons } from "@/components/visual/Icons";
import { HeroMockups } from "@/components/visual/Mockups";
import {
  cardHeadline,
  caseStudies,
  countLabel,
  kindMeta,
  kindPain,
  pagePath,
  POSITIONING,
  type PageKind,
} from "@/content/data";
import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "LURE 吸引力 廣告代操 lure ai 工具與行銷課程",
  absoluteTitle: true,
  description: `LURE 吸引力 ${POSITIONING} Meta 與 Google 官方認證夥伴 廣告投放 社群經營 網站製作代操 自研 luredash lurechat lurebiz BeautyOS Meimate AI 工具 並開設行銷 IG 攝影與 AI 應用課程`,
  path: "/",
  keywords: [
    "LURE",
    "LURE 吸引力",
    "lure ai",
    "吸引力科技",
    "廣告代操",
    "社群代操",
    "網站製作",
    "luredash",
    "lurechat",
    "lurebiz",
    "BeautyOS",
    "Meimate",
    "行銷課程",
  ],
});

const lines: { kind: PageKind; body: string }[] = [
  { kind: "service", body: "廣告投放 社群經營 網站製作 交給熟悉門店生意的團隊" },
  { kind: "tool", body: "lure ai 自研工具 把廣告 客服 商家與店務交給 AI 分擔" },
  { kind: "course", body: "把代操現場的做法教給你 團隊自己也做得出好內容" },
];

const steps = [
  { t: "聊聊現況", d: "透過 LINE 或表單告訴我們品牌 客群與目標" },
  { t: "提出建議", d: "顧問依需求建議代操 工具或課程的組合與報價" },
  { t: "開始執行", d: "確認後由專屬團隊執行 工具導入一起設定" },
  { t: "定期回報", d: "用數字檢視成效 持續調整下一步" },
];

export default async function HomePage() {
  const c = await getContent();
  const byKind = (k: PageKind) => c.pages.filter((p) => p.kind === k);
  const homeFaqs = c.faqs.filter((f) => f.page === "home").map((f) => ({ q: f.question, a: f.answer }));
  const [l0, l1] = c.home.h1Lines;

  return (
    <>
      {/* ---------- 01 首屏：非對稱編輯主舞台＋大柔光暈 ---------- */}
      <section className="relative overflow-hidden bg-white" data-hero>
        <Bubbles variant="hero" />
        <div className="container-x relative z-10 pb-16 pt-28 md:pb-24 md:pt-36 lg:pb-24 lg:pt-36">
          <div className="grid items-center gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
            <div className="min-w-0">
              <div className="rise flex flex-col gap-1 text-[13px] font-semibold text-muted sm:flex-row sm:items-center sm:gap-4" style={{ ["--d" as string]: "0ms" }}>
                <span className="text-ink">{c.home.tag}</span>
                <span aria-hidden className="hidden h-3.5 w-[1px] bg-line-strong sm:inline-block" />
                <span>Meta 與 Google 官方認證夥伴</span>
              </div>

              <Ask className="rise mt-6 md:mt-7">廣告 社群 預約 每件事都要自己扛</Ask>

              <h1 className="t-hero mt-4" aria-label={`${l0} ${l1}${c.home.h1Accent}`}>
                <SplitLine delay={30}>{l0}</SplitLine>
                <SplitLine delay={110}>
                  {l1}
                  <span className="whitespace-nowrap">{c.home.h1Accent}</span>
                </SplitLine>
              </h1>

              <p className="t-lead rise mt-6 max-w-[32em]" style={{ ["--d" as string]: "180ms" }}>
                <Fill text={c.home.lead} />
              </p>

              <div className="btn-row rise mt-8 flex flex-wrap items-center gap-3.5 md:mt-10" style={{ ["--d" as string]: "260ms" }}>
                <a href={c.brand.lineUrl} target="_blank" rel="noopener" className="btn btn-lure" data-magnetic="0.2">
                  預約免費諮詢
                </a>
                <Link href="/ai-tools" className="btn btn-soft">
                  探索 AI 工具 <Arrow />
                </Link>
              </div>

              <ul
                className="rise mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line pt-6 text-[13px] font-medium text-muted"
                style={{ ["--d" as string]: "340ms" }}
                aria-label="官方認證夥伴"
              >
                {c.brand.partners.map((p) => (
                  <li key={p} className="flex items-center gap-2 text-ink">
                    <span aria-hidden className="h-1.5 w-1.5 bg-lure" />
                    {p} 官方認證
                  </li>
                ))}
              </ul>
            </div>

            <div className="rise min-w-0" style={{ ["--d" as string]: "220ms" }}>
              <HeroMockups />
            </div>
          </div>
        </div>
      </section>

      {/* ---------- 02 精簡建築數字列 ---------- */}
      <Stats
        items={[
          { n: byKind("service").length, unit: "項", label: "代操服務" },
          { n: byKind("tool").length, unit: "套", label: "自研 AI 工具" },
          { n: byKind("course").length, unit: "門", label: "實戰課程" },
          { n: c.brand.partners.length, unit: "家", label: "官方認證夥伴" },
        ]}
      />

      {/* ---------- 03 品牌定位＋三條服務線（非對稱雙欄編輯架構） ---------- */}
      <section className="container-x py-20 md:py-28" aria-labelledby="about-h">
        <div className="grid gap-14 lg:grid-cols-[1.02fr_1fr] lg:items-start lg:gap-20">
          <div className="min-w-0" data-reveal>
            <Ask className="mb-3.5">做了很多行銷 客人還是記不住你</Ask>
            <h2 id="about-h" className="t-h2">
              LURE 就是吸引
              <br />
              專心做好 3 件事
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
                認識 LURE 吸引力 <Arrow />
              </Link>
            </div>

            <div className="mt-10" data-reveal="scale">
              <BrandStudioArt sizes="(min-width: 1024px) 46vw, 100vw" />
            </div>
          </div>

          <div className="min-w-0">
            <p className="mb-4 text-[13px] font-semibold text-muted">LURE 吸引力 3 條核心服務線</p>
            <ol className="divide-y divide-line border-y border-line">
              {lines.map((l, i) => (
                <li
                  key={l.kind}
                  className="group py-8 first:pt-7 last:pb-7"
                  data-reveal
                  style={{ ["--d" as string]: `${i * 80}ms` }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <DuoIcon icon={kindIcon[l.kind]} size="sm" />
                      <span className="text-[13px] font-bold tabular-nums text-lure">0{i + 1}</span>
                    </div>
                    <Link
                      href={kindMeta[l.kind].base}
                      aria-label={`前往${kindMeta[l.kind].label}`}
                      className="arrow-cue"
                    >
                      <Arrow />
                    </Link>
                  </div>

                  <p className="mt-5 text-[15px] font-bold text-ink">{kindPain[l.kind]}</p>
                  <h3 className="mt-1.5 text-[28px] font-black leading-tight tracking-tight text-ink">
                    <Link href={kindMeta[l.kind].base} className="transition-colors hover:text-lure">
                      {countLabel(l.kind, byKind(l.kind).length)}
                    </Link>
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{l.body}</p>

                  <ul className="mt-5 flex flex-wrap gap-2">
                    {byKind(l.kind).map((p) => (
                      <li key={p.slug}>
                        <Link href={pagePath(p)} className="chip">
                          {p.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ---------- 04 代操服務：極簡建築攝影畫廊 ---------- */}
      <section className="border-t border-line bg-white py-20 md:py-28" aria-labelledby="svc-h">
        <div className="container-x">
          <SectionHead
            id="svc-h"
            ask="貼文天天發 廣告天天投 詢問還是沒變多"
            title={`${byKind("service").length} 種代操服務 幫你把流量變成業績`}
            lines={[`${byKind("service").length} 種代操服務`, "幫你把流量變成業績"]}
            lead="廣告帶來流量 社群建立信任 網站把人留下來 三件事接成一條線"
          />

          <ul className="mt-12 grid gap-6 md:mt-16 md:grid-cols-3">
            {byKind("service").map((p, i) => (
              <li key={p.slug} className="min-w-0" data-reveal style={{ ["--d" as string]: `${i * 90}ms` }}>
                <Link
                  href={pagePath(p)}
                  className="panel panel-hover group flex h-full flex-col overflow-hidden p-5 md:p-6"
                  data-spotlight
                  data-tilt
                >
                  <ServiceArt slug={p.slug} />
                  <div className="mt-6 flex items-center justify-between text-[13px]">
                    <span className="font-semibold text-muted">{p.name}</span>
                    <span className="font-bold tabular-nums text-lure">0{i + 1}</span>
                  </div>
                  <h3 className="mt-2 text-balance text-[21px] font-bold leading-snug tracking-tight text-ink md:text-[23px]">
                    {cardHeadline(p)}
                  </h3>
                  <p className="mt-3 flex-1 text-[15px] leading-relaxed text-muted">{p.summary}</p>
                  <span className="mt-7 flex items-center justify-between border-t border-line pt-5 text-[14px] font-semibold text-ink">
                    了解{p.name}
                    <span className="arrow-cue">
                      <Arrow />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- 05 AI 工具：曜石黑沉浸互動展演台 ---------- */}
      <section className="surface-dark relative overflow-hidden bg-obsidian py-20 text-white md:py-28" aria-labelledby="ai-h">
        <Bubbles variant="dark" />
        <div className="container-x relative z-10">
          <SectionHead
            id="ai-h"
            dark
            ask="私訊回不完 預約一直漏接"
            title={`${byKind("tool").length} 個自研 AI 工具 把重複的事交給 AI`}
            lines={[`${byKind("tool").length} 個自研 AI 工具`, "把重複的事交給 AI"]}
            lead="從廣告數據 私訊客服 Google 商家 到店務與預約 每一套都從門店真實的問題出發"
          />
          <div className="mt-12 md:mt-16" data-reveal>
            <ToolSwitcher tools={byKind("tool")} />
          </div>
        </div>
      </section>

      {/* ---------- 06 實戰課程：2×2 雜誌編輯視覺格線 ---------- */}
      <section className="bg-white py-20 md:py-28" aria-labelledby="course-h">
        <div className="container-x">
          <SectionHead
            id="course-h"
            ask="每次都要等外包 內容才出得來"
            title={`${byKind("course").length} 堂實戰課 團隊自己也能做出好內容`}
            lines={[`${byKind("course").length} 堂實戰課`, "團隊自己也能做出好內容"]}
            lead="行銷觀念 IG 經營 拍攝攝影與 AI 應用 把代操現場的做法整理成課"
          />

          <ul className="mt-12 grid gap-6 md:mt-16 md:grid-cols-2">
            {byKind("course").map((p, i) => (
              <li key={p.slug} className="min-w-0" data-reveal style={{ ["--d" as string]: `${(i % 2) * 90}ms` }}>
                <Link
                  href={pagePath(p)}
                  className="panel panel-hover group grid h-full gap-6 overflow-hidden p-5 sm:grid-cols-[0.95fr_1.05fr] sm:items-center md:p-6"
                  data-spotlight
                  data-tilt
                >
                  <CourseArt slug={p.slug} sizes="(min-width: 1024px) 24vw, (min-width: 640px) 44vw, 100vw" />
                  <div className="flex h-full min-w-0 flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="font-semibold text-muted">{p.name}</span>
                        <span className="font-bold tabular-nums text-lure">0{i + 1}</span>
                      </div>
                      <h3 className="mt-2 text-[21px] font-bold leading-snug tracking-tight text-ink">
                        {cardHeadline(p)}
                      </h3>
                      <p className="mt-2.5 text-[14px] leading-relaxed text-muted">{p.summary}</p>
                    </div>
                    <span className="mt-5 flex items-center justify-between border-t border-line pt-4 text-[14px] font-semibold text-ink">
                      看課程大綱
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

      {/* ---------- 07 動態字標橫幅 ---------- */}
      <Marquee items={[...c.pages.map((p) => p.name), ...c.brand.partners.map((p) => `${p} 官方認證`)]} />

      {/* ---------- 08 服務實績與客戶案例（保留 TODO 佔位） ---------- */}
      <section className="bg-white py-20 md:py-28" aria-labelledby="cases-h">
        <div className="container-x">
          <SectionHead
            id="cases-h"
            ask="說得再好聽 別人到底做出了什麼成績"
            title={`${caseStudies.length} 個美業品牌的改變 看看他們怎麼做到`}
            lines={[`${caseStudies.length} 個美業品牌的改變`, "看看他們怎麼做到"]}
            lead="每個案例都寫清楚 合作前卡在哪裡 我們做了什麼 改變了哪些數字"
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

      {/* ---------- 09 合作流程：極簡淺灰建築時間軸 ---------- */}
      <section className="border-y border-line bg-surface py-20 md:py-28" aria-labelledby="flow-h">
        <div className="container-x">
          <SectionHead
            id="flow-h"
            ask="想找人幫忙 又怕溝通很麻煩"
            title={`${steps.length} 個步驟 從聊聊到看見成效`}
            lines={[`${steps.length} 個步驟`, "從聊聊到看見成效"]}
            lead="流程清楚 不繞彎路 每一步都對得上品牌真實目標"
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

      {/* ---------- 10 常見問題與行動召喚 ---------- */}
      <FaqList faqs={homeFaqs} title={`關於 LURE 吸引力 你可能想問的 ${homeFaqs.length} 件事`} />
      <CtaCard lineUrl={c.brand.lineUrl} />
    </>
  );
}
