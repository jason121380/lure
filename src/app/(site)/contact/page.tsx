import type { Metadata } from "next";
import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContactForm } from "@/components/ContactForm";
import { JsonLd } from "@/components/JsonLd";
import { Bubbles } from "@/components/motion/Bubbles";
import { PageHead } from "@/components/ui";
import { DuoIcon } from "@/components/visual/Icons";
import { getContent } from "@/lib/content";
import { ORG_ID } from "@/lib/jsonld";
import { absoluteUrl, pageMetadata } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "聯絡 LURE 吸引力｜免費門店診斷與諮詢",
  description:
    "聯絡 LURE 吸引力 加 LINE 或填寫表單 聊聊你的美業門店痛點 台北市中山區南京東路二段53號2樓 電話 02-2522-3061",
  path: "/contact",
});

export default async function ContactPage() {
  const { brand } = await getContent();
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ContactPage", url: absoluteUrl("/contact"), about: { "@id": ORG_ID } }} />
      <PageHead
        tag="LURE 吸引力 免費諮詢"
        icon={MessageCircle}
        ask="想改善客源 私訊或店務 不知先改哪一塊"
        h1="聯絡 LURE 吸引力｜先聊聊你最卡關的事"
        lead="加 LINE 最快回覆 也可填寫下方表單 顧問免費幫你盤點現況"
      >
        <Breadcrumbs items={[{ name: "聯絡我們", path: "/contact" }]} />
      </PageHead>

      <section className="container-x py-14 md:py-20">
        <div className="grid gap-8 lg:grid-cols-[1.55fr_1fr] lg:items-start">
          <div className="panel p-7 md:p-10" data-reveal>
            <h2 className="t-h3 mb-7 flex items-baseline gap-2.5">
              <span className="text-[14px] font-medium tabular-nums text-lure">01</span>
              填寫諮詢表單
            </h2>
            <ContactForm />
          </div>

          <aside className="space-y-6">
            <div className="surface-dark relative overflow-hidden rounded-[20px] bg-obsidian p-8 text-white" data-reveal="scale">
              <Bubbles variant="dark" />
              <div className="relative z-10">
                <DuoIcon icon={MessageCircle} size="sm" tone="lure" />
                <h2 className="t-h3 mt-4">加入 LINE 官方帳號</h2>
                <p className="mt-2 text-[14px] text-on-dark-muted">直接傳訊息 顧問一對一免費回覆</p>
                <a href={brand.lineUrl} target="_blank" rel="noopener" className="btn btn-lure mt-6" data-magnetic="0.2">
                  加 LINE 免費諮詢
                </a>
              </div>
            </div>

            <address className="panel divide-y divide-line p-7 text-[14px] not-italic" data-reveal>
              <div className="flex items-start gap-3 pb-4">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-lure" strokeWidth={1.8} />
                <div>
                  <span className="block text-[11px] font-medium tracking-[0.06em] text-muted">地址</span>
                  <p className="mt-1 text-ink">{brand.address.full}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 py-4">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-lure" strokeWidth={1.8} />
                <div>
                  <span className="block text-[11px] font-medium tracking-[0.06em] text-muted">電話</span>
                  <a
                    href={`tel:${brand.phone.replace(/-/g, "")}`}
                    className="mt-1 inline-block font-medium tabular-nums text-ink underline decoration-line-strong underline-offset-4"
                  >
                    {brand.phone}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3 pt-4">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-lure" strokeWidth={1.8} />
                <div>
                  <span className="block text-[11px] font-medium tracking-[0.06em] text-muted">營業時間</span>
                  <p className="mt-1 text-ink">{brand.hours.label}</p>
                </div>
              </div>
            </address>
          </aside>
        </div>
      </section>
    </>
  );
}
