import type { Metadata } from "next";
import { Database, Lock, RefreshCw, ShieldCheck, UserCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageHead } from "@/components/ui";
import { DuoIcon } from "@/components/visual/Icons";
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
    {
      icon: Database,
      h: "蒐集的資料",
      p: "僅蒐集你於表單主動填寫的聯絡資訊與留言 另以 Google Analytics 統計匿名瀏覽數據",
    },
    {
      icon: ShieldCheck,
      h: "使用目的",
      p: "僅用於回覆諮詢與提供服務建議 絕不出售或提供無關第三方",
    },
    {
      icon: Lock,
      h: "保存與安全",
      p: "資料存於受存取控制的資料庫 僅負責顧問與管理人員可查閱",
    },
    {
      icon: UserCheck,
      h: "你的權利",
      p: `可隨時來電 ${brand.phone} 或透過 LINE 要求查詢 更正或刪除個人資料`,
    },
    {
      icon: RefreshCw,
      h: "政策更新",
      p: "本政策如有調整將即時公告於本頁",
    },
  ];

  return (
    <>
      <PageHead
        tag="LURE 吸引力 隱私權"
        icon={ShieldCheck}
        ask="填資料之前 想先確認怎麼保護"
        h1="隱私權政策｜說清楚資料怎麼蒐集與保護"
        lead={`${brand.legalName} LURE 吸引力 重視你的個人資料安全`}
      >
        <Breadcrumbs items={[{ name: "隱私權政策", path: "/privacy" }]} />
      </PageHead>

      <section className="container-x py-14 md:py-20">
        <ol className="max-w-3xl divide-y divide-line border-y border-line">
          {sections.map((s, i) => (
            <li
              key={s.h}
              className="group flex items-start gap-4 py-6"
              data-reveal
              style={{ ["--d" as string]: `${i * 60}ms` }}
            >
              <DuoIcon icon={s.icon} size="sm" />
              <div className="min-w-0">
                <h2 className="t-h3">{s.h}</h2>
                <p className="mt-1.5 text-[15px] text-body">{s.p}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
