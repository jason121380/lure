import type { Metadata } from "next";
import { CtaBand } from "@/components/CtaBand";
import { Faq } from "@/components/Faq";
import { AiBand } from "@/components/home/AiBand";
import { BrandIntro } from "@/components/home/BrandIntro";
import { CasesShowcase } from "@/components/home/CasesShowcase";
import { ClientMarquee } from "@/components/home/ClientMarquee";
import { DesignerCallout } from "@/components/home/DesignerCallout";
import { Hero } from "@/components/home/Hero";
import { IncubatorTeaser } from "@/components/home/IncubatorTeaser";
import { ServiceSwitcher } from "@/components/home/ServiceSwitcher";
import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "LURE 吸引力｜美業 AI 數位行銷、廣告投放與 lure ai 系統",
  absoluteTitle: true,
  description:
    "LURE 吸引力（lure ai）是 Meta 與 Google 雙認證的美業 AI 數位行銷公司：美髮、美容、美睫廣告投放、社群代操、設計師一頁式網站與 LURE AI 客服、店務、預約系統。",
  path: "/",
  keywords: ["LURE", "LURE 吸引力", "lure ai", "吸引力科技", "美業行銷", "美業廣告代操", "設計師一頁式網站", "美業系統"],
});

export default async function HomePage() {
  const c = await getContent();
  const ai = c.servicePages.find((p) => p.slug === "ai-systems");
  const services = c.servicePages.filter((p) => p.slug !== "ai-systems");
  return (
    <>
      <Hero home={c.home} stats={c.stats} brand={c.brand} />
      <BrandIntro home={c.home} />
      <section className="shell pb-24 md:pb-36" aria-labelledby="services-title">
        <div className="mb-12 grid gap-6 md:mb-16 md:grid-cols-12">
          <h2 id="services-title" className="t-h2 md:col-span-6" data-reveal="mask">
            LURE 吸引力的美業服務
          </h2>
          <p className="text-stone md:col-span-5 md:col-start-8 md:pt-3">
            被看見、被預約、再回訪：每一項服務都對準其中一段，也能組合成完整方案。
          </p>
        </div>
        <ServiceSwitcher pages={services} />
      </section>
      {ai && <AiBand page={ai} products={c.products} />}
      <div className="h-24 md:h-36" />
      <CasesShowcase cases={c.cases} />
      <DesignerCallout copy={c.home.designerPitch} />
      <ClientMarquee clients={c.clients} />
      <IncubatorTeaser features={c.incubatorFeatures} />
      <Faq items={c.faqs.filter((f) => f.page === "home").map((f) => ({ q: f.question, a: f.answer }))} title="關於 LURE 吸引力的常見問題" />
      <CtaBand lineUrl={c.brand.lineUrl} />
    </>
  );
}
