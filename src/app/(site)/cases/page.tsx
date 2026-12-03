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
  description: `LURE 吸引力 ${POSITIONING} 看美業品牌合作前卡在哪裡 我們怎麼幫他們解決 實際改變了哪些數字`,
  path: "/cases",
  // 實績與案例還是 {{待填}} 佔位時不讓搜尋引擎收錄，填好真實資料後自動開放
  noindex: casesHaveTodo,
});

export default async function CasesPage() {
  const { brand } = await getContent();
  return (
    <>
      <PageHead
        tag="LURE 吸引力 服務實績"
        icon={Trophy}
        ask="說得再好聽 別間美業門店到底做出了什麼改變"
        h1="服務實績｜看美業品牌怎麼突破卡關"
        lead="每個案例都寫清楚合作前卡在哪裡 我們用了哪些做法 實際改變了哪些數字"
      >
        <Breadcrumbs items={[{ name: "服務實績", path: "/cases" }]} />
      </PageHead>

      <section className="container-x py-14 md:py-20" aria-label="服務實績">
        <div className="mb-8 flex items-center gap-3" data-reveal>
          <DuoIcon icon={Trophy} size="sm" />
          <h2 className="t-h3">合作至今</h2>
        </div>
        <TrackStats />
      </section>

      <section className="container-x pb-16" aria-label="客戶案例">
        <CaseGrid />
      </section>

      <CtaCard lineUrl={brand.lineUrl} ask="也想幫門店突破目前的卡關" />
    </>
  );
}
