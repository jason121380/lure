import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { getContent } from "@/lib/content";
import { ORG_ID } from "@/lib/jsonld";
import { absoluteUrl, pageMetadata } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "關於 LURE 吸引力｜吸引力科技有限公司與 lure ai",
  description:
    "認識 LURE 吸引力（吸引力科技有限公司）：專注美業的 AI 數位行銷公司，Meta Business Partner 與 Google Partner，自研 lure ai 系統，總部位於台北中山區。",
  path: "/about",
});

export default async function AboutPage() {
  const c = await getContent();
  const b = c.brand;
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "AboutPage", url: absoluteUrl("/about"), about: { "@id": ORG_ID }, inLanguage: "zh-Hant-TW" }} />
      <PageHero crumbs={[{ name: "關於 LURE", path: "/about" }]} h1="關於 LURE 吸引力｜美業的行銷與科技夥伴" lead={b.description} />
      <section className="shell grid gap-14 pb-24 md:grid-cols-12">
        <div className="prose-zh t-lead text-stone md:col-span-7">
          {c.home.brandStory.map((p, i) => (
            <p key={i} data-reveal>
              {p}
            </p>
          ))}
        </div>
        <aside className="md:col-span-4 md:col-start-9">
          <Image src="/images/badge.webp" alt="LURE 吸引力 Meta Business Partner 與 Google Partner 官方認證" width={1957} height={666} sizes="(min-width: 768px) 30vw, 90vw" className="w-full rounded-card border border-hairline shadow-float" />
          <dl className="mt-10 divide-y divide-hairline border-y border-hairline text-[15px]">
            {[
              ["品牌", "LURE 吸引力（LURE、lure ai）"],
              ["公司", b.legalName],
              ["統一編號", b.taxId],
              ["地址", b.address.full],
              ["電話", b.phone],
              ["營業時間", b.hours.label],
              ["官方認證", b.partners.join("、")],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[6rem_1fr] gap-4 py-3.5">
                <dt className="text-ash">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </section>
      <section className="bg-porcelain py-24">
        <div className="shell grid gap-10 md:grid-cols-3">
          {[
            ["行銷", "Meta、Google 廣告投放，社群代操、短影音與口碑經營。", "/services/ads"],
            ["網站", "設計師一頁式網站、品牌官網、電商與 SEO。", "/services/designer-website"],
            ["科技", "lure ai 自研系統：廣告智能、AI 客服、Line 自動化、店務與預約。", "/services/ai-systems"],
          ].map(([t, d, href], i) => (
            <Link key={t} href={href} className={`relative block rounded-card bg-paper p-8 shadow-float ${i === 1 ? "md:translate-y-10" : ""}`} data-reveal data-tilt="4">
              <span className="tilt-glare" />
              <h2 className="t-h3">{t}</h2>
              <p className="mt-3 text-stone">{d}</p>
            </Link>
          ))}
        </div>
      </section>
      <div className="h-24" />
      <CtaBand lineUrl={b.lineUrl} />
    </>
  );
}
