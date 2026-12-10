import type { Metadata } from "next";
import { Idx, PageHero } from "@/components/stone";
import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: "隱私權政策",
  description: "LURE 吸引力 吸引力科技有限公司 網站隱私權政策 個人資料蒐集用途與保護說明",
  path: "/privacy",
});

export default async function PrivacyPage() {
  const { brand } = await getContent();
  const sections = [
    { h: "蒐集的資料", p: "僅蒐集你於表單主動填寫的聯絡資訊與留言 另以 Google Analytics 統計匿名瀏覽數據" },
    { h: "使用目的", p: "僅用於回覆諮詢與提供服務建議 不會出售或提供給無關的第三方" },
    { h: "保存與安全", p: "資料存放於受存取控制的資料庫 僅負責的顧問與管理人員可以查閱" },
    { h: "你的權利", p: `可隨時來電 ${brand.phone} 或透過 LINE 要求查詢 更正或刪除個人資料` },
    { h: "政策更新", p: "本政策如有調整 將即時公告於本頁" },
  ];

  return (
    <>
      <PageHero
        idx={<Idx>Privacy</Idx>}
        title="隱私權政策｜說明資料如何蒐集與保護"
        lead={`${brand.legalName} ${brand.name} 重視你的個人資料安全`}
        leadLabel="適用範圍"
        crumbs={[{ name: "隱私權政策", path: "/privacy" }]}
      />
      <section className="py-[clamp(64px,10vh,120px)]">
        <ol className="g12">
          {sections.map((s, i) => (
            <li key={s.h} className="rv col-span-12 grid grid-cols-12 gap-x-[var(--gap)] gap-y-3 border-t border-line py-8 last:border-b">
              <span className="num col-span-12 text-[clamp(24px,2.2vw,32px)] leading-none min-[861px]:col-span-2">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h2 className="t-h4 col-span-12 min-[861px]:col-span-3">{s.h}</h2>
              <p className="t-body col-span-12 min-[861px]:col-span-6 min-[861px]:col-start-7">{s.p}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
