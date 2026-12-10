import type { Metadata } from "next";
import Link from "next/link";
import { Consult, Idx, PageHero } from "@/components/stone";
import { caseStudies, casesHaveTodo, kindMeta } from "@/content/data";
import { pillars } from "@/content/pillars";
import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/site";

export const revalidate = 300;

/** 只公開經品牌同意且可查證的案例；整理完成前此頁不進索引 */
const ready = caseStudies.length > 0 && !casesHaveTodo;

export const metadata: Metadata = pageMetadata({
  title: "實績｜LURE 吸引力合作案例",
  description: "LURE 吸引力的合作案例 只公開經品牌同意且可以查證的內容 目前案例正在整理中",
  path: "/cases",
  noindex: !ready,
});

export default async function CasesPage() {
  const { brand } = await getContent();
  return (
    <>
      <PageHero
        idx={<Idx>Works</Idx>}
        title="實績｜案例整理中"
        lead="我們只公開經過品牌同意 而且可以被查證的合作內容 整理完成之後會陸續放在這裡"
        leadLabel="關於這一頁"
        crumbs={[{ name: "實績", path: "/cases" }]}
      />

      <section aria-labelledby="cases-h">
        <div className="g12 gap-y-8 py-[clamp(64px,10vh,120px)]">
          <div className="col-span-12 min-[861px]:col-span-5">
            <p className="lab rv">在那之前</p>
            <h2 id="cases-h" className="t-h2 rv mt-5">
              <span className="block">當面說明</span>
              <span className="block">比數字更清楚</span>
            </h2>
            <p className="t-body rv mt-6 max-w-[28em]">
              想了解相近業態的合作方式 歡迎預約諮詢 顧問會依你的門店情況 說明我們會怎麼規劃與執行
            </p>
          </div>
          <ul className="link-rows rv col-span-12 min-[861px]:col-span-6 min-[861px]:col-start-7">
            {pillars.map((pl) => (
              <li key={pl.kind}>
                <Link href={kindMeta[pl.kind].base} className="link-row">
                  <span className="num text-[16px] text-stone">{pl.n}</span>
                  <span>
                    <span className="f-serif text-[20px] tracking-[0.08em]">{pl.title}</span>
                    <span className="ml-3 text-[13px] tracking-[0.06em] text-stone">{pl.short}</span>
                  </span>
                  <span className="ar" aria-hidden>
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Consult lineUrl={brand.lineUrl} tone="sand" />
    </>
  );
}
