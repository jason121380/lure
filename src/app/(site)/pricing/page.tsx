import type { Metadata } from "next";
import { CtaBand } from "@/components/CtaBand";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import type { PlanData } from "@/content/data";
import { getContent } from "@/lib/content";
import { ORG_ID } from "@/lib/jsonld";
import { absoluteUrl, formatPrice, pageMetadata } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "美業行銷方案價格｜設計師方案與數位行銷方案",
  description:
    "LURE 吸引力服務方案與價格：美髮設計師專屬方案每月 6,000 元起；數位行銷方案（潛力新星、進階 Plus、全方位達人）每月 12,000 至 20,000 元，含社群、口碑、短影音與廣告代操。",
  path: "/pricing",
});

function PlanCard({ p }: { p: PlanData }) {
  return (
    <article
      className={`relative flex h-full flex-col rounded-card p-7 md:p-9 ${
        p.highlight ? "mesh-dark grain text-paper shadow-drama" : "border border-hairline bg-paper shadow-float"
      }`}
      data-tilt="3"
    >
      <span className="tilt-glare" />
      {p.highlight && <span className="absolute right-6 top-6 rounded-chip bg-lure px-2.5 py-1 text-[12px] text-ink">最多店家選擇</span>}
      <h3 className="text-2xl font-medium tracking-tight">{p.name}</h3>
      <p className={`mt-2 text-[15px] ${p.highlight ? "text-paper/70" : "text-stone"}`}>{p.summary}</p>
      <p className="mt-8 flex items-baseline gap-2">
        <span className="text-sm">NT$</span>
        <span className="t-num text-[3.6rem]">{formatPrice(p.price)}</span>
        <span className="text-sm">／{p.unit}</span>
      </p>
      {p.originalPrice && (
        <p className={`text-[13px] ${p.highlight ? "text-paper/55" : "text-ash"}`}>
          原價 <s>NT${formatPrice(p.originalPrice)}</s>／{p.unit}
          {p.note ? `，${p.note}` : ""}
        </p>
      )}
      <ul className={`mt-8 space-y-3 border-t pt-7 text-[15px] ${p.highlight ? "border-paper/15" : "border-hairline"}`}>
        {p.features.map((f) => (
          <li key={f.text} className="flex gap-3">
            <span aria-hidden className={`mt-[0.7em] h-1 w-3 shrink-0 ${f.bonus ? "bg-lure" : p.highlight ? "bg-paper/40" : "bg-silver"}`} />
            <span>
              {f.bonus && <span className="sr-only">加贈：</span>}
              {f.text}
              {f.bonus && <span className={`ml-2 text-[12px] ${p.highlight ? "text-gold" : "text-lure-ink"}`}>加贈</span>}
            </span>
          </li>
        ))}
      </ul>
      <a href={p.ctaUrl} target="_blank" rel="noopener" className={`btn mt-auto w-full justify-center ${p.highlight ? "btn-primary" : "btn-ghost"} !mt-10`} data-magnetic="0.15">
        用 LINE 洽詢{p.name}
      </a>
    </article>
  );
}

export default async function PricingPage() {
  const c = await getContent();
  const groups = c.plans.reduce<Record<string, { name: string; plans: PlanData[] }>>((acc, p) => {
    (acc[p.groupSlug] ??= { name: p.groupName, plans: [] }).plans.push(p);
    return acc;
  }, {});
  const faqs = [
    { q: "LURE 吸引力的方案可以月繳嗎？", a: "方案以月計價，實際合約期間與付款方式請透過 LINE 與顧問確認。" },
    { q: "臉書廣告代操費 20% 是怎麼算？", a: "方案中的臉書廣告代操費以 20% 計，廣告預算另計；顧問會依你的預算與目標說明細節。" },
    { q: "可以只做其中幾項嗎？", a: "可以。方案是常見組合，LURE 吸引力也能依店況調整內容與報價。" },
  ];
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "OfferCatalog",
          name: "LURE 吸引力 服務方案",
          url: absoluteUrl("/pricing"),
          provider: { "@id": ORG_ID },
          itemListElement: c.plans.map((p) => ({
            "@type": "Offer",
            name: `${p.groupName}｜${p.name}`,
            description: p.summary,
            price: p.price,
            priceCurrency: "TWD",
            priceSpecification: { "@type": "UnitPriceSpecification", price: p.price, priceCurrency: "TWD", unitText: "MONTH" },
            seller: { "@id": ORG_ID },
          })),
        }}
      />
      <PageHero
        crumbs={[{ name: "方案價格", path: "/pricing" }]}
        h1="LURE 方案價格｜每一筆都看得見內容"
        lead="從個人設計師到成長中的店家，LURE 吸引力把常見需求整理成固定方案，價格與內容公開列出。需要調整，再跟顧問討論。"
      />
      {Object.entries(groups).map(([slug, g]) => (
        <section key={slug} id={slug} className="shell scroll-mt-28 pb-20" aria-labelledby={`g-${slug}`}>
          <h2 id={`g-${slug}`} className="t-h3 mb-8 text-stone">
            {g.name}
          </h2>
          <div className={`grid gap-5 ${g.plans.length === 1 ? "md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3"}`}>
            {g.plans.map((p) => (
              <div key={p.name} data-reveal>
                <PlanCard p={p} />
              </div>
            ))}
            {g.plans.length === 1 && (
              <div className="self-start rounded-card bg-porcelain p-8 md:mt-24 md:p-10">
                <p className="t-lead text-stone">一個人經營也能有系統。這個方案由顧問一對一陪你把帳號、私訊與在地曝光做好，週期性臨店輔導。</p>
              </div>
            )}
          </div>
        </section>
      ))}
      {/* 舊網址錨點相容：/service-plans.html#ai-system、#consulting、#course */}
      <section id="ai-system" className="shell scroll-mt-28 pb-6">
        <div id="consulting" />
        <div id="course" />
        <p className="text-stone">
          LURE AI 系統、美業顧問與行銷課程依店況報價，請見
          <a href="/services/ai-systems" className="link-u mx-1 text-ink">LURE AI 系統</a>、
          <a href="/services/consulting" className="link-u mx-1 text-ink">美業經營顧問</a>與
          <a href="/services/courses" className="link-u mx-1 text-ink">行銷課程</a>。
        </p>
      </section>
      <Faq items={faqs} title="方案常見問題" />
      <CtaBand lineUrl={c.brand.linePlansUrl} title="不確定哪個方案適合？" body="把店型、預算與目標告訴我們，LURE 吸引力的顧問會幫你挑。" />
    </>
  );
}
