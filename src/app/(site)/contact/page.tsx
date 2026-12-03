import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContactForm } from "@/components/ContactForm";
import { JsonLd } from "@/components/JsonLd";
import { Bubbles } from "@/components/motion/Bubbles";
import { PageHead } from "@/components/ui";
import { getContent } from "@/lib/content";
import { ORG_ID } from "@/lib/jsonld";
import { absoluteUrl, pageMetadata } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "聯絡 LURE 吸引力｜免費門店診斷與諮詢",
  description:
    "聯絡 LURE 吸引力 加 LINE 或填寫諮詢表單 告訴我們你的美業門店目前卡在找客 私訊 預約還是店務 地址台北市中山區南京東路二段53號2樓 電話 02-2522-3061",
  path: "/contact",
});

export default async function ContactPage() {
  const { brand } = await getContent();
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ContactPage", url: absoluteUrl("/contact"), about: { "@id": ORG_ID } }} />
      <PageHead
        tag="LURE 吸引力 免費諮詢"
        ask="想改善客源 私訊或店務 卻不確定該先改哪一塊"
        h1="聯絡 LURE 吸引力｜先聊聊你現在最卡關的事"
        lead="最快的方式是加 LINE 直接傳訊息 也可以填寫下方表單 顧問會在上班時間先了解你的門店現況再給對症建議"
      >
        <Breadcrumbs items={[{ name: "聯絡我們", path: "/contact" }]} />
      </PageHead>

      <section className="container-x py-16 md:py-24">
        <div className="grid gap-8 lg:grid-cols-[1.55fr_1fr] lg:items-start">
          <div className="panel p-7 md:p-10">
            <h2 className="t-h3 mb-8 flex items-baseline gap-2.5">
              <span className="text-[14px] font-black tabular-nums text-lure">01</span>
              填寫諮詢表單
            </h2>
            <ContactForm />
          </div>

          <aside className="space-y-6">
            <div className="surface-dark relative overflow-hidden rounded-[20px] bg-obsidian p-8 text-white">
              <Bubbles variant="dark" />
              <div className="relative z-10">
                <h2 className="t-h3 flex items-baseline gap-2.5">
                  <span className="text-[14px] font-black tabular-nums text-lure">02</span>
                  加入 LINE 官方帳號
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#bdbdbd]">
                  直接傳訊息說說門店現況 顧問一對一回覆 諮詢不收費
                </p>
                <a href={brand.lineUrl} target="_blank" rel="noopener" className="btn btn-lure mt-7" data-magnetic="0.18">
                  加 LINE 免費諮詢
                </a>
              </div>
            </div>

            <address className="panel space-y-5 p-8 text-[15px] not-italic">
              <div>
                <span className="block text-[12px] font-semibold text-muted">地址</span>
                <p className="mt-1 text-ink">{brand.address.full}</p>
              </div>
              <div className="border-t border-line pt-5">
                <span className="block text-[12px] font-semibold text-muted">電話</span>
                <a
                  href={`tel:${brand.phone.replace(/-/g, "")}`}
                  className="mt-1 inline-block font-semibold text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-ink"
                >
                  {brand.phone}
                </a>
              </div>
              <div className="border-t border-line pt-5">
                <span className="block text-[12px] font-semibold text-muted">營業時間</span>
                <p className="mt-1 text-ink">{brand.hours.label}</p>
              </div>
            </address>
          </aside>
        </div>
      </section>
    </>
  );
}
