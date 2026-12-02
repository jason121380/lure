import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { getContent } from "@/lib/content";
import { absoluteUrl, pageMetadata } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "美業行銷服務總覽｜廣告投放、社群代操、設計師網站、LURE AI",
  description:
    "LURE 吸引力的美業服務：Meta／Google 廣告投放、社群經營與短影音、設計師一頁式網站與 SEO、LURE AI 系統、美業經營顧問與行銷課程。",
  path: "/services",
});

export default async function ServicesPage() {
  const c = await getContent();
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "LURE 吸引力 美業服務",
          itemListElement: c.servicePages.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(`/services/${p.slug}`), name: p.name })),
        }}
      />
      <PageHero
        crumbs={[{ name: "服務", path: "/services" }]}
        h1="LURE 吸引力的美業服務｜從被看見到再回訪"
        lead="LURE 吸引力只做美業。下列每一項服務都能單獨合作，也能依店型組合成完整方案；不確定從哪裡開始，就先跟顧問聊聊。"
      />
      <section className="shell">
        <ul className="grid gap-5 md:grid-cols-2">
          {c.servicePages.map((p, i) => (
            <li key={p.slug} data-reveal style={{ ["--d" as string]: `${(i % 2) * 90}ms` }} className={i % 2 === 1 ? "md:translate-y-16" : ""}>
              <Link
                href={`/services/${p.slug}`}
                className="relative block h-full rounded-card border border-hairline bg-paper p-7 shadow-float transition-colors duration-500 hover:border-ink md:p-10"
                data-tilt="4"
              >
                <span className="tilt-glare" />
                <h2 className="t-h3">{p.name}</h2>
                <p className="mt-3 text-stone">{p.summary}</p>
                <ul className="mt-7 flex flex-wrap gap-1.5">
                  {p.items.map((it) => (
                    <li key={it.name} className="rounded-chip bg-porcelain px-2.5 py-1 text-[13px] text-stone">
                      {it.name.split("｜")[0]}
                    </li>
                  ))}
                </ul>
                <span className="link-u mt-8 inline-block text-[15px] font-medium">了解{p.name}</span>
              </Link>
            </li>
          ))}
          <li className="md:translate-y-16">
            <Link href="/incubator" className="relative block h-full rounded-card bg-porcelain p-7 md:p-10" data-tilt="4">
              <span className="tilt-glare" />
              <h2 className="t-h3">美業創業孵化器</h2>
              <p className="mt-3 text-stone">開店前後的九大支援：品牌、行銷、系統、人資、採購、財務、法務、教育與 AI 數據。</p>
              <span className="link-u mt-8 inline-block text-[15px] font-medium">了解創業孵化器</span>
            </Link>
          </li>
        </ul>
      </section>
      <div className="h-32" />
      <CtaBand lineUrl={c.brand.lineUrl} />
    </>
  );
}
