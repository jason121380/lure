import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/site";

export const revalidate = 300;

// 舊站此頁為 noindex 的隱藏頁（產品入口），維持不索引；對外介紹改由 /services/ai-systems 承接搜尋
export const metadata: Metadata = pageMetadata({
  title: "產品目錄｜LURE AI 美業 SaaS 產品入口",
  description: "LURE 吸引力自研產品入口：luredash、lurebiz、設計師一頁式網站、lurechat、lurebot、lurefin、luresign、lurespeak。",
  path: "/directory",
  noindex: true,
});

export default async function DirectoryPage() {
  const c = await getContent();
  const groups = c.products.reduce<Record<string, typeof c.products>>((acc, p) => {
    (acc[p.category] ??= []).push(p);
    return acc;
  }, {});
  return (
    <>
      <PageHero
        crumbs={[{ name: "產品目錄", path: "/directory" }]}
        h1="LURE 產品目錄｜lure ai 系統入口"
        lead="LURE 吸引力為美業自行研發的數位工具，涵蓋獲客、溝通、營運到學習。點擊卡片即可前往各系統的正式入口。"
      />
      {Object.entries(groups).map(([cat, items]) => (
        <section key={cat} className="shell pb-16" aria-labelledby={`cat-${cat}`}>
          <h2 id={`cat-${cat}`} className="t-h3 mb-6 text-stone">
            {cat}
          </h2>
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {items.map((p) => (
              <li key={p.name} data-reveal>
                <a href={p.url} target="_blank" rel="noopener" className="relative flex h-full flex-col rounded-card border border-hairline bg-paper p-7 shadow-float transition-colors duration-500 hover:border-ink" data-tilt="4" data-cursor="開啟">
                  <span className="tilt-glare" />
                  <span className="text-[13px] text-ash">{p.tagline}</span>
                  <span className="mt-1 text-2xl font-medium tracking-tight">{p.name}</span>
                  <span className="mt-4 text-[15px] leading-relaxed text-stone">{p.description}</span>
                  <span className="mt-auto pt-6 text-[13px] text-lure-ink">{new URL(p.url).host}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
