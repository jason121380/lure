import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { Consult, Idx, PageHero, PillarRows, SectionHead, Steps } from "@/components/stone";
import { pillars } from "@/content/pillars";
import { getContent } from "@/lib/content";
import { ORG_ID } from "@/lib/jsonld";
import { absoluteUrl, pageMetadata } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "關於 LURE 吸引力｜吸引力科技有限公司",
  description:
    "認識 LURE 吸引力 吸引力科技有限公司 以品牌代操 AI 系統與美業學院三個支柱 為台灣美業建立清楚的成長結構",
  path: "/about",
});

export default async function AboutPage() {
  const c = await getContent();
  const b = c.brand;
  const facts: [string, React.ReactNode][] = [
    ["品牌", b.name],
    ["公司", b.legalName],
    ["統一編號", <span key="tax" className="num text-[17px]">{b.taxId}</span>],
    ["地址", b.address.full],
    [
      "電話",
      <a key="tel" href={`tel:${b.phone.replace(/-/g, "")}`} className="num u-link text-[17px]">
        {b.phone}
      </a>,
    ],
    ["時間", b.hours.label],
  ];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          url: absoluteUrl("/about"),
          about: { "@id": ORG_ID },
        }}
      />
      <PageHero
        idx={<Idx>About</Idx>}
        title="關於 LURE｜為台灣美業建立清楚的成長結構"
        lead={b.description}
        leadLabel="我們是誰"
        crumbs={[{ name: "關於", path: "/about" }]}
      />

      <section aria-labelledby="story-h">
        <SectionHead id="story-h" lab="理念" lines={["好的品牌不需要很大聲", "它需要清楚的結構"]} />
        <div className="g12 gap-y-6 pb-[clamp(64px,10vh,120px)]">
          {c.home.brandStory.map((p, i) => (
            <p
              key={i}
              className={`t-body rv col-span-12 min-[861px]:col-span-4 ${i === 0 ? "min-[861px]:col-start-3" : "min-[861px]:col-start-8"}`}
              style={{ ["--d" as string]: `${i * 120}ms` }}
            >
              {p}
            </p>
          ))}
        </div>
      </section>

      <section className="bg-sand-sec border-t border-line" aria-labelledby="pillars-h">
        <SectionHead id="pillars-h" lab="結構" lines={["三個支柱", "支撐品牌從被看見到被信任"]} />
        <PillarRows pillars={pillars} pages={c.pages} />
      </section>

      <section aria-labelledby="method-h">
        <SectionHead id="method-h" lab="方法" lines={["合作的四個步驟"]} />
        <Steps />
        <div className="h-[clamp(64px,10vh,120px)]" aria-hidden />
      </section>

      <section className="border-t border-line" aria-labelledby="company-h">
        <div className="g12 gap-y-8 py-[clamp(64px,10vh,120px)]">
          <div className="col-span-12 min-[861px]:col-span-5">
            <p className="lab rv">公司</p>
            <h2 id="company-h" className="t-h2 rv mt-5">
              公司資訊
            </h2>
          </div>
          <dl className="rv col-span-12 border-t border-line min-[861px]:col-span-6 min-[861px]:col-start-7">
            {facts.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[88px_minmax(0,1fr)] gap-4 border-b border-line py-4 text-[15px] tracking-[0.04em]">
                <dt className="text-[13px] tracking-[0.14em] text-stone">{k}</dt>
                <dd className="text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Consult lineUrl={b.lineUrl} tone="sand" />
    </>
  );
}
