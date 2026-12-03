import type { Metadata } from "next";
import { Trophy } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CaseGrid, TrackStats } from "@/components/sections/Cases";
import { CtaCard, PageHead } from "@/components/ui";
import { DuoIcon } from "@/components/visual/Icons";
import { casesHaveTodo, POSITIONING } from "@/content/data";
import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "服務實績與客戶案例｜美業品牌數位轉型紀錄",
  description: `LURE 吸引力 ${POSITIONING} 看美業品牌突破卡關的痛點 解法與真實數字`,
  path: "/cases",
  noindex: casesHaveTodo,
});

export default async function CasesPage() {
  const { brand } = await getContent();
  return (
    <>
      <PageHead
        tag="LURE 吸引力 服務實績"
        icon={Trophy}
        ask="別間美業門店到底做出了什麼改變"
        h1="服務實績｜看美業品牌突破卡關"
        lead="清楚紀錄合作前痛點 執行做法與前後數字變化"
      >
        <Breadcrumbs items={[{ name: "服務實績", path: "/cases" }]} />
      </PageHead>

      <section className="container-x py-12 md:py-16" aria-label="服務實績">
        <div className="mb-6 flex items-center gap-3" data-reveal>
          <DuoIcon icon={Trophy} size="sm" tone="lure" />
          <h2 className="t-h3">合作至今</h2>
        </div>
        <TrackStats />
      </section>

      <section className="container-x pb-14" aria-label="客戶案例">
        <CaseGrid />
      </section>

      <CtaCard lineUrl={brand.lineUrl} ask="也想幫門店突破目前的卡關" />
    </>
  );
}
