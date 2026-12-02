import type { Metadata } from "next";
import Image from "next/image";
import { CaseCard } from "@/components/CaseCard";
import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "美業行銷成功案例｜美髮、美容 SPA、美睫、頭皮護理",
  description:
    "LURE 吸引力美業行銷案例：SWEESKIN 月預約提升 837%、多加頭皮預約率提升 780%、EG ROOM 討論度提升 500% 等，以及合作的美業品牌。",
  path: "/cases",
});

export default async function CasesPage() {
  const c = await getContent();
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "LURE 吸引力 美業成功案例",
          itemListElement: c.cases.map((x, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: `${x.name}：${x.metricLabel} ${x.metricValue}`,
            description: x.description,
          })),
        }}
      />
      <PageHero
        crumbs={[{ name: "成功案例", path: "/cases" }]}
        h1="美業行銷成功案例｜成效寫在預約表上"
        lead="以下是 LURE 吸引力的美業合作案例。每個案例的做法不同，但目標一致：讓預約、詢問與討論度真的往上走。"
      />
      <section className="shell">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {c.cases.map((x, i) => (
            <li key={x.slug} id={x.slug} data-reveal style={{ ["--d" as string]: `${(i % 3) * 80}ms` }} className={i % 3 === 1 ? "lg:translate-y-12" : ""}>
              <CaseCard c={x} as="h2" priority={i === 0} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw" />
            </li>
          ))}
        </ul>
      </section>
      <section className="shell py-28" aria-labelledby="brands-title">
        <h2 id="brands-title" className="t-h2" data-reveal="mask">
          合作品牌
        </h2>
        <ul className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-card bg-hairline sm:grid-cols-3 lg:grid-cols-6">
          {c.clients.map((cl) => (
            <li key={cl.name} className="bg-paper">
              <Image src={encodeURI(cl.logo)} alt={`${cl.name} 品牌標誌`} width={768} height={432} sizes="(min-width: 1024px) 16vw, 45vw" className="h-auto w-full opacity-70 grayscale transition duration-500 hover:opacity-100 hover:grayscale-0" />
            </li>
          ))}
        </ul>
      </section>
      <CtaBand lineUrl={c.brand.lineUrl} title="下一個案例，可以是你的店。" />
    </>
  );
}
