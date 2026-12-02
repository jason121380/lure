import type { Metadata } from "next";
import Link from "next/link";
import { LightBand } from "@/components/motion/LightBand";
import { Split, splitLength } from "@/components/motion/Split";
import { Marquee, Stats } from "@/components/sections/Showcase";
import { ToolSwitcher } from "@/components/sections/ToolSwitcher";
import { Arrow, CtaCard, FaqList, SectionHead } from "@/components/ui";
import { kindMeta, pagePath, type PageKind } from "@/content/data";
import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "LURE 吸引力｜廣告代操、lure ai 工具與行銷課程",
  absoluteTitle: true,
  description:
    "LURE 吸引力（lure ai）是 Meta 與 Google 官方認證夥伴：廣告投放、社群經營、網站製作代操，自研 luredash、lurechat、lurebiz、BeautyOS、Meimate AI 工具，並開設行銷、IG、攝影與 AI 應用課程。",
  path: "/",
  keywords: ["LURE", "LURE 吸引力", "lure ai", "吸引力科技", "廣告代操", "社群代操", "網站製作", "luredash", "lurechat", "lurebiz", "BeautyOS", "Meimate", "行銷課程"],
});

const lines: { kind: PageKind; title: string; body: string }[] = [
  { kind: "service", title: "代操", body: "廣告投放、社群經營、網站製作，交給熟悉門店生意的團隊。" },
  { kind: "tool", title: "AI 工具", body: "lure ai 自研工具，把廣告、客服、商家與店務交給 AI 分擔。" },
  { kind: "course", title: "課程", body: "把代操現場的做法教給你，團隊自己也做得出好內容。" },
];

const steps = [
  { t: "聊聊現況", d: "透過 LINE 或表單告訴我們品牌、客群與目標。" },
  { t: "提出建議", d: "顧問依需求建議代操、工具或課程的組合與報價。" },
  { t: "開始執行", d: "確認後由專屬團隊執行，工具導入一起設定。" },
  { t: "定期回報", d: "用數字檢視成效，持續調整下一步。" },
];

export default async function HomePage() {
  const c = await getContent();
  const byKind = (k: PageKind) => c.pages.filter((p) => p.kind === k);
  const homeFaqs = c.faqs.filter((f) => f.page === "home").map((f) => ({ q: f.question, a: f.answer }));
  const [l0, l1] = c.home.h1Lines;
  const n0 = splitLength(l0);
  const n1 = n0 + splitLength(l1);
  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden" data-hero>
        <LightBand className="inset-x-0 bottom-0 top-[38%] md:top-[34%]" parallax={0.25} />
        {/* 浮動光球：跟著滑鼠（手機：陀螺儀）有景深視差 */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <i className="orb left-[8%] top-[22%] hidden h-64 w-64 md:block" data-depth="-36" />
          <i className="orb orb-soft right-[6%] top-[14%] h-28 w-28 md:h-44 md:w-44" data-depth="28" />
          <i className="orb orb-deep bottom-[26%] right-[18%] h-16 w-16 md:h-24 md:w-24" data-depth="-60" />
        </div>
        <div className="container-x relative pb-24 pt-36 text-center md:pb-36 md:pt-52">
          <h1 aria-label={`${c.home.tag} ${l0}${l1}${c.home.h1Accent}。`}>
            <span className="tag rise" aria-hidden data-depth="6">{c.home.tag}</span>
            <span className="t-hero split-in mt-7 block" aria-hidden data-depth="12">
              <Split text={l0} />
              <br />
              <Split text={l1} from={n0} />
              <em className="text-flow ch not-italic" style={{ ["--i" as string]: n1 }}>{c.home.h1Accent}</em>
              <Split text="。" from={n1 + 1} />
            </span>
          </h1>
          <p className="t-lead rise mx-auto mt-7 max-w-[26em] text-balance !text-body" style={{ ["--d" as string]: "200ms" }} data-depth="5">
            {c.home.lead}
          </p>
          <div className="rise mt-10 flex flex-wrap justify-center gap-3" style={{ ["--d" as string]: "350ms" }}>
            <a href={c.brand.lineUrl} target="_blank" rel="noopener" className="btn btn-lure" data-magnetic>
              預約免費諮詢
            </a>
            <Link href="/ai-tools" className="btn btn-soft">
              看 AI 工具 <Arrow />
            </Link>
          </div>
          <ul className="rise mt-12 flex flex-wrap justify-center gap-2" style={{ ["--d" as string]: "500ms" }} aria-label="官方認證">
            {c.brand.partners.map((p) => (
              <li key={p} className="chip !bg-white/80">{p} 官方認證</li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- 跑馬燈＋數字 ---------- */}
      <Marquee items={[...c.pages.map((p) => p.name), ...c.brand.partners.map((p) => `${p} 官方認證`)]} />
      <Stats
        items={[
          { n: byKind("service").length, unit: "項", label: "代操服務" },
          { n: byKind("tool").length, unit: "套", label: "自研 AI 工具" },
          { n: byKind("course").length, unit: "門", label: "實戰課程" },
          { n: c.brand.partners.length, unit: "家", label: "官方認證夥伴" },
        ]}
      />

      {/* ---------- 三條線 ---------- */}
      <section className="container-x pb-20 md:pb-32" aria-labelledby="lines-h">
        <h2 id="lines-h" className="sr-only">LURE 吸引力的三項服務</h2>
        <div className="grid gap-4 md:grid-cols-3 md:gap-5">
          {lines.map((l, i) => (
            <article key={l.kind} className="card group relative flex flex-col p-7 md:p-9" data-reveal="scale" data-spotlight data-tilt style={{ ["--d" as string]: `${i * 110}ms` }}>
              <p className="relative text-[13px] text-lure-ink">0{i + 1}</p>
              <h3 className="relative mt-3 text-[26px] font-bold tracking-tight">
                <Link href={kindMeta[l.kind].base} className="after:absolute after:inset-0 after:content-['']">{l.title}</Link>
              </h3>
              <p className="relative mt-3 flex-1 text-muted">{l.body}</p>
              <ul className="relative z-10 mt-6 flex flex-wrap gap-2">
                {byKind(l.kind).map((p) => (
                  <li key={p.slug}>
                    <Link href={pagePath(p)} className="chip">{p.name}</Link>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* ---------- 品牌 ---------- */}
      <section className="container-x pb-20 md:pb-32" aria-labelledby="about-h">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
          <h2 id="about-h" className="t-h2 text-balance" data-split data-parallax="-0.08">
            LURE 的意思，
            <br />
            就是吸引。
          </h2>
          <div className="space-y-5 text-[17px] text-body" data-reveal>
            {c.home.brandStory.map((p) => (
              <p key={p.slice(0, 12)}>{p}</p>
            ))}
            <Link href="/about" className="inline-flex items-center gap-2 pt-2 font-medium text-lure-ink hover:gap-3 transition-[gap] duration-500">
              認識 LURE 吸引力 <Arrow />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- 代操 ---------- */}
      <section className="container-x pb-20 md:pb-32" aria-labelledby="svc-h">
        <SectionHead id="svc-h" title="代操服務：廣告、社群、網站" lead="廣告帶來流量，社群建立信任，網站把人留下來。三件事接成一條線。" />
        <ul className="mt-10 grid gap-4 md:mt-14 md:grid-cols-3 md:gap-5">
          {byKind("service").map((p, i) => (
            <li key={p.slug} data-reveal style={{ ["--d" as string]: `${i * 100}ms` }}>
              <Link href={pagePath(p)} className="card group flex h-full flex-col p-7 md:p-8" data-spotlight data-tilt>
                <span className="relative text-[13px] text-lure-ink">{p.tagline}</span>
                <h3 className="relative mt-2 text-2xl font-bold tracking-tight">{p.name}</h3>
                <p className="relative mt-3 flex-1 text-[15px] text-muted">{p.summary}</p>
                <span className="relative mt-7 flex items-center justify-between text-[15px] font-medium">
                  了解{p.name}
                  <span className="arrow-circle"><Arrow /></span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- AI 工具 ---------- */}
      <section className="container-x pb-20 md:pb-32" aria-labelledby="ai-h">
        <SectionHead id="ai-h" title="lure ai：自己開發的 AI 工具" lead="從廣告數據、私訊客服、Google 商家，到店務與預約，每一套都從門店真實的問題出發。" />
        <div className="mt-10 md:mt-14" data-reveal>
          <ToolSwitcher tools={byKind("tool")} />
        </div>
      </section>

      {/* ---------- 課程 ---------- */}
      <section className="container-x pb-20 md:pb-32" aria-labelledby="course-h">
        <SectionHead id="course-h" title="實戰課程：讓團隊自己做得到" lead="行銷觀念、IG 經營、拍攝攝影與 AI 應用，把代操現場的做法整理成課。" />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 md:mt-14 lg:grid-cols-4 md:gap-5">
          {byKind("course").map((p, i) => (
            <li key={p.slug} data-reveal style={{ ["--d" as string]: `${i * 90}ms` }}>
              <Link href={pagePath(p)} className="card group flex h-full flex-col p-7" data-spotlight data-tilt>
                <span className="relative text-[13px] text-lure-ink">{p.tagline}</span>
                <h3 className="relative mt-2 text-xl font-bold tracking-tight">{p.name}</h3>
                <p className="relative mt-3 flex-1 text-[15px] text-muted">{p.summary}</p>
                <span className="relative mt-6 self-end"><span className="arrow-circle"><Arrow /></span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- 合作流程 ---------- */}
      <section className="container-x pb-12" aria-labelledby="flow-h">
        <div className="card overflow-hidden p-7 md:p-12" data-reveal>
          <h2 id="flow-h" className="t-h2" data-split>合作流程</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-4 md:gap-6">
            {steps.map((s, i) => (
              <li key={s.t} className="relative">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-chip text-[15px] font-bold text-lure-ink ring-1 ring-line">{i + 1}</span>
                {i < steps.length - 1 && <span aria-hidden className="dash-x absolute left-14 right-2 top-5 hidden md:block" />}
                <h3 className="mt-5 text-lg font-bold">{s.t}</h3>
                <p className="mt-2 text-[15px] text-muted">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <FaqList faqs={homeFaqs} title="關於 LURE 吸引力的常見問題" />
      <CtaCard lineUrl={c.brand.lineUrl} />
    </>
  );
}
