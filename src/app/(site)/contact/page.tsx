import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { getContent } from "@/lib/content";
import { ORG_ID } from "@/lib/jsonld";
import { absoluteUrl, pageMetadata } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "聯絡 LURE 吸引力｜美業行銷免費諮詢",
  description: "聯絡 LURE 吸引力：加 LINE 或填寫諮詢表單，美業顧問依店型與目標給你具體建議。地址台北市中山區南京東路二段53號2樓，電話 02-2522-3061。",
  path: "/contact",
});

export default async function ContactPage() {
  const { brand } = await getContent();
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ContactPage", url: absoluteUrl("/contact"), about: { "@id": ORG_ID } }} />
      <PageHero
        crumbs={[{ name: "聯絡我們", path: "/contact" }]}
        h1="聯絡 LURE 吸引力｜先聊聊你的店"
        lead="最快的方式是加 LINE，上班時間內通常很快回覆。也可以填寫下方表單，顧問會主動與你聯繫。"
      />
      <section className="shell grid gap-14 pb-24 md:grid-cols-12">
        <div className="md:col-span-7">
          <ContactForm />
        </div>
        <aside className="md:col-span-4 md:col-start-9">
          <div className="mesh-dark grain relative overflow-hidden rounded-card p-8 text-paper">
            <p className="t-h3">LINE 官方帳號</p>
            <p className="mt-3 text-paper/70">直接傳訊息，顧問一對一回覆。</p>
            <a href={brand.lineUrl} target="_blank" rel="noopener" className="btn btn-primary mt-8" data-magnetic>
              加 LINE 免費諮詢
            </a>
          </div>
          <address className="mt-8 space-y-4 text-[15px] not-italic">
            <p>
              <span className="block text-[13px] text-ash">地址</span>
              {brand.address.full}
            </p>
            <p>
              <span className="block text-[13px] text-ash">電話</span>
              <a href={`tel:${brand.phone.replace(/-/g, "")}`} className="link-u">{brand.phone}</a>
            </p>
            <p>
              <span className="block text-[13px] text-ash">營業時間</span>
              {brand.hours.label}
            </p>
          </address>
        </aside>
      </section>
    </>
  );
}
