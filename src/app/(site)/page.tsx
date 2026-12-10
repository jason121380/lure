import type { Metadata } from "next";
import Link from "next/link";
import { Consult, Faq, PillarRows, SectionHead, Steps } from "@/components/stone";
import { kindMeta } from "@/content/data";
import { pillars } from "@/content/pillars";
import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "LURE 吸引力 台灣美業品牌行銷與 AI 系統｜品牌代操 AI 系統 美業學院",
  description:
    "LURE 吸引力為台灣美業建立清楚的成長結構 以品牌代操 AI 系統與美業學院三個支柱 支撐品牌從被看見到被信任",
  path: "/",
  absoluteTitle: true,
  keywords: [
    "LURE 吸引力",
    "美業行銷",
    "美業廣告代操",
    "美業社群經營",
    "美業網站製作",
    "luredash",
    "lurechat",
    "lurebiz",
    "BeautyOS",
    "Meimate",
    "美業課程",
  ],
});

export default async function HomePage() {
  const c = await getContent();
  const lines = c.home.h1Lines.length ? c.home.h1Lines : ["讓美業品牌", "安靜地", "被記住"];
  const homeFaqs = c.faqs.filter((f) => f.page === "home").map((f) => ({ q: f.question, a: f.answer }));
  const [leadHead, ...leadRest] = c.home.lead.split(" ");

  return (
    <>
      {/* ---------- 首屏：階梯大標＋價值主張＋三欄支柱入口 ---------- */}
      <section className="hero" aria-labelledby="hero-h">
        <div className="g12 hero-body">
          <p className="idx col-span-12 min-[861px]:col-span-2 min-[861px]:self-start min-[861px]:pt-3.5">
            <span className="dot" aria-hidden />
            <span>{c.home.tag.replace(/\s*\d{4}$/, "")}</span>
            {/\d{4}$/.test(c.home.tag) && <span className="num">{c.home.tag.match(/\d{4}$/)![0]}</span>}
          </p>
          <h1 id="hero-h" className="t-display stair col-span-12 min-[861px]:col-span-8 min-[861px]:col-start-2 min-[861px]:row-start-2" aria-label={lines.join(" ")}>
            {lines.map((l, i) => (
              <span key={i}>
                <em>{l}</em>
              </span>
            ))}
          </h1>
          <div className="fade-late col-span-12 self-end min-[861px]:col-span-3 min-[861px]:col-start-10 min-[861px]:row-start-2 min-[861px]:pb-2.5">
            <span className="bronze-rule draw-x" aria-hidden />
            <p className="mt-[18px] text-[13px] font-normal tracking-[0.2em] text-ink">我們做的事</p>
            <p className="mt-3.5 text-[15px] leading-[2] text-stone">
              {leadRest.length >= 3 ? (
                <>
                  <span className="block tracking-[0.3em]">{[leadHead, ...leadRest.slice(0, 2)].join(" ")}</span>
                  <span className="block">{leadRest.slice(2).join(" ")}</span>
                </>
              ) : (
                c.home.lead
              )}
            </p>
          </div>
        </div>

        <nav className="pillars" aria-label="三大支柱">
          <ul>
            {pillars.map((pl) => (
              <li key={pl.kind}>
                <Link href={kindMeta[pl.kind].base} className="pillar">
                  <span className="n">{pl.n}</span>
                  <span className="t">{pl.title}</span>
                  <span className="ar" aria-hidden>
                    →
                  </span>
                  <span className="d">{pl.short}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      {/* ---------- 砂岩底 三大支柱建築表 ---------- */}
      <section className="bg-sand-sec border-t border-line" aria-labelledby="structure-h">
        <SectionHead id="structure-h" lab="結構" lines={["三個支柱", "支撐品牌從被看見到被信任"]} />
        <PillarRows pillars={pillars} pages={c.pages} />
      </section>

      {/* ---------- 建築理念＋合作流程 ---------- */}
      <section aria-labelledby="method-h">
        <div className="g12 gap-y-8 pb-[clamp(48px,8vh,96px)] pt-[clamp(64px,10vh,120px)]">
          <p className="lab rv col-span-12 min-[861px]:col-span-2 min-[861px]:pt-3">方法</p>
          <h2 id="method-h" className="t-h2 rv col-span-12 min-[861px]:col-span-5 min-[861px]:col-start-3">
            <span className="block">先看清結構</span>
            <span className="block">再一層一層往上蓋</span>
          </h2>
          <div className="col-span-12 space-y-5 self-end min-[861px]:col-span-4 min-[861px]:col-start-9">
            {c.home.brandStory.map((p, i) => (
              <p key={i} className="t-body rv" style={{ ["--d" as string]: `${i * 120}ms` }}>
                {p}
              </p>
            ))}
          </div>
        </div>
        <Steps />
        <div className="h-[clamp(64px,10vh,120px)]" aria-hidden />
      </section>

      <Faq faqs={homeFaqs} lines={["開始之前", "常見的幾個問題"]} />
      <Consult lineUrl={c.brand.lineUrl} tone="sand" />
    </>
  );
}
