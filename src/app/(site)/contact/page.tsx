import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContactForm } from "@/components/ContactForm";
import { JsonLd } from "@/components/JsonLd";
import { PageHead } from "@/components/ui";
import { getContent } from "@/lib/content";
import { ORG_ID } from "@/lib/jsonld";
import { absoluteUrl, pageMetadata } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "聯絡 LURE 吸引力｜免費諮詢",
  description: "聯絡 LURE 吸引力：加 LINE 或填寫諮詢表單，顧問依你的品牌與目標提供代操、AI 工具與課程建議。地址台北市中山區南京東路二段53號2樓，電話 02-2522-3061。",
  path: "/contact",
});

export default async function ContactPage() {
  const { brand } = await getContent();
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ContactPage", url: absoluteUrl("/contact"), about: { "@id": ORG_ID } }} />
      <PageHead
        tag="LURE 吸引力 · 免費諮詢"
        ask="想改變，卻不確定該從哪一步開始？"
        h1="聯絡 LURE 吸引力｜2 種方式，先聊聊你的品牌"
        lead="最快的方式是加 LINE，上班時間通常很快回覆。也可以填寫下方表單，顧問會主動與你聯繫。"
      >
        <Breadcrumbs items={[{ name: "聯絡我們", path: "/contact" }]} />
      </PageHead>
      <section className="container-x grid gap-5 pb-24 lg:grid-cols-[1.6fr_1fr]">
        <div className="card p-7 md:p-10">
          <h2 className="t-h3 mb-8"><span className="text-lure">01</span> 填寫諮詢表單</h2>
          <ContactForm />
        </div>
        <aside className="space-y-5">
          <div className="card relative overflow-hidden p-8">
            <h2 className="t-h3 relative"><span className="text-lure">02</span> 加入 LINE 官方帳號</h2>
            <p className="relative mt-3 text-muted">直接傳訊息，顧問一對一回覆。</p>
            <a href={brand.lineUrl} target="_blank" rel="noopener" className="btn btn-lure relative mt-7" data-magnetic>
              加 LINE 免費諮詢
            </a>
          </div>
          <address className="card space-y-4 p-8 text-[15px] not-italic">
            <p><span className="block text-[13px] text-muted">地址</span>{brand.address.full}</p>
            <p>
              <span className="block text-[13px] text-muted">電話</span>
              <a href={`tel:${brand.phone.replace(/-/g, "")}`} className="underline decoration-line-strong underline-offset-4">{brand.phone}</a>
            </p>
            <p><span className="block text-[13px] text-muted">營業時間</span>{brand.hours.label}</p>
          </address>
        </aside>
      </section>
    </>
  );
}
