import type { Metadata } from "next";
import { CtaBand } from "@/components/CtaBand";
import { Faq } from "@/components/Faq";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { getContent } from "@/lib/content";
import { serviceLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "美業創業孵化器｜開店品牌、行銷、系統與法務一站支援",
  description:
    "LURE 吸引力美業創業孵化器：品牌策略、行銷導客、科技系統、人力資源、商品採購、財務分析、行政法務、教育資源與 AI 數據分析，當美業創業者的幕後團隊。",
  path: "/incubator",
});

export default async function IncubatorPage() {
  const c = await getContent();
  const items = c.incubatorFeatures.map((f) => ({ name: f.title, description: f.description }));
  return (
    <>
      <JsonLd data={serviceLd({ name: "美業創業孵化器", description: "LURE 吸引力為美業創業者提供的九大支援", path: "/incubator", items })} />
      <PageHero
        crumbs={[{ name: "服務", path: "/services" }, { name: "美業創業孵化器", path: "/incubator" }]}
        h1="美業創業孵化器｜創業者的幕後團隊"
        lead="開一間店，要懂的不只是手藝。LURE 吸引力把品牌、行銷、系統、人資、採購、財務與法務整合起來，讓美業創業者把力氣放在服務客人。"
      />
      <section className="shell">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {c.incubatorFeatures.map((f, i) => (
            <li key={f.title} className={`rounded-card border border-hairline bg-paper p-8 shadow-float ${i % 3 === 1 ? "lg:translate-y-10" : ""}`} data-reveal style={{ ["--d" as string]: `${(i % 3) * 70}ms` }}>
              <Icon name={f.icon} className="h-7 w-7 text-lure-ink" />
              <h2 className="mt-6 text-xl font-medium">{f.title}</h2>
              <p className="mt-2 text-stone">{f.description}</p>
            </li>
          ))}
        </ul>
      </section>
      <Faq
        items={[
          { q: "美業創業孵化器適合誰？", a: "準備開店、剛開店，或想從設計師轉型為品牌經營者的美業創業者。" },
          { q: "可以只選其中幾項支援嗎？", a: "可以。顧問會依照你的階段與需求，建議優先處理的項目。" },
        ]}
      />
      <CtaBand lineUrl={c.brand.lineUrl} title="準備開店？先聊聊你的計畫。" />
    </>
  );
}
