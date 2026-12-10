import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { JsonLd } from "@/components/JsonLd";
import { Idx, PageHero } from "@/components/stone";
import { getContent } from "@/lib/content";
import { ORG_ID } from "@/lib/jsonld";
import { absoluteUrl, pageMetadata } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "預約諮詢｜LURE 吸引力",
  description:
    "預約 LURE 吸引力諮詢 透過 LINE 或表單說明門店現況 台北市中山區南京東路二段53號2樓 電話 02-2522-3061",
  path: "/contact",
});

export default async function ContactPage() {
  const { brand } = await getContent();
  const info: [string, React.ReactNode][] = [
    [
      "LINE",
      <a key="line" href={brand.lineUrl} target="_blank" rel="noopener" className="line-link">
        加入官方帳號
        <i aria-hidden />
      </a>,
    ],
    [
      "電話",
      <a key="tel" href={`tel:${brand.phone.replace(/-/g, "")}`} className="num u-link text-[18px]">
        {brand.phone}
      </a>,
    ],
    ["地址", brand.address.full],
    ["時間", brand.hours.label],
  ];

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ContactPage", url: absoluteUrl("/contact"), about: { "@id": ORG_ID } }} />
      <PageHero
        idx={<Idx>Contact</Idx>}
        title="預約諮詢｜從一次安靜的對話開始"
        lead="透過 LINE 最快得到回覆 也可以填寫下方表單 顧問會先協助整理門店現況"
        leadLabel="如何開始"
        crumbs={[{ name: "預約諮詢", path: "/contact" }]}
      />

      <section aria-labelledby="form-h">
        <div className="g12 gap-y-14 py-[clamp(64px,10vh,120px)]">
          <div className="col-span-12 min-[861px]:col-span-7">
            <p className="lab">表單</p>
            <h2 id="form-h" className="t-h2 mt-5 mb-10">
              填寫諮詢表單
            </h2>
            <ContactForm />
          </div>
          <aside className="col-span-12 min-[861px]:col-span-4 min-[861px]:col-start-9" aria-label="聯絡資訊">
            <p className="lab">直接聯絡</p>
            <dl className="mt-8 border-t border-line">
              {info.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[72px_minmax(0,1fr)] items-baseline gap-4 border-b border-line py-5 text-[15px] tracking-[0.04em]">
                  <dt className="text-[13px] tracking-[0.14em] text-stone">{k}</dt>
                  <dd className="text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </section>
    </>
  );
}
