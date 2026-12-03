import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageHead } from "@/components/ui";
import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: "隱私權政策",
  description: "LURE 吸引力 吸引力科技有限公司 網站隱私權政策 諮詢表單蒐集的個人資料範圍 用途與查詢刪除方式",
  path: "/privacy",
});

export default async function PrivacyPage() {
  const { brand } = await getContent();
  const sections = [
    [
      "蒐集的資料",
      "當你填寫網站上的諮詢表單時 我們會蒐集你主動提供的姓名 電話 Email LINE ID 店名 類型 想了解的服務與留言內容 網站另使用 Google Analytics 統計匿名瀏覽數據",
    ],
    ["使用目的", "上述資料僅用於回覆你的諮詢 提供服務建議與後續聯繫 不會出售或提供給無關的第三方"],
    ["保存與安全", "資料儲存在受存取控制的資料庫中 僅有負責顧問與管理人員可以查看"],
    ["你的權利", `你可以隨時來電 ${brand.phone} 或透過 LINE 官方帳號 要求查詢 更正或刪除你的個人資料`],
    ["政策更新", "本政策如有調整 將公告於本頁"],
  ];

  return (
    <>
      <PageHead
        tag="LURE 吸引力 隱私權"
        ask="填資料之前 想先知道會被怎麼使用"
        h1={`LURE 吸引力隱私權政策｜${sections.length} 個重點 說清楚資料怎麼用`}
        lead={`${brand.legalName} LURE 吸引力 重視你的個人資料 本頁說明網站蒐集哪些資料 如何使用與如何保護`}
      >
        <Breadcrumbs items={[{ name: "隱私權政策", path: "/privacy" }]} />
      </PageHead>

      <section className="container-x py-16 md:py-24">
        <ol className="max-w-3xl divide-y divide-line border-y border-line">
          {sections.map(([h, p], i) => (
            <li key={h} className="grid gap-3 py-8 sm:grid-cols-[4rem_1fr]">
              <span className="text-[14px] font-black tabular-nums text-lure">0{i + 1}</span>
              <div>
                <h2 className="t-h3">{h}</h2>
                <p className="mt-3 text-[15px] leading-relaxed text-body">{p}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
