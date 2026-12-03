import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { Arrow, Ask, CtaCard, PageHead } from "@/components/ui";
import { DuoIcon, kindIcon } from "@/components/visual/Icons";
import { countLabel, kindMeta, overviews, POSITIONING, type PageKind } from "@/content/data";
import { getContent } from "@/lib/content";
import { ORG_ID } from "@/lib/jsonld";
import { absoluteUrl, pageMetadata } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "關於 LURE 吸引力｜吸引力科技有限公司與 lure ai",
  description:
    `認識 LURE 吸引力（吸引力科技有限公司），${POSITIONING}：Meta Business Partner 與 Google Partner，提供廣告代操、自研 lure ai 工具並開設行銷課程，位於台北中山區。`,
  path: "/about",
});

export default async function AboutPage() {
  const c = await getContent();
  const b = c.brand;
  const kinds: PageKind[] = ["service", "tool", "course"];
  const counts = Object.fromEntries(kinds.map((k) => [k, c.pages.filter((p) => p.kind === k).length])) as Record<PageKind, number>;
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "AboutPage", url: absoluteUrl("/about"), about: { "@id": ORG_ID }, inLanguage: "zh-Hant-TW" }} />
      <PageHead tag="LURE 吸引力 · 關於我們" ask="客人有那麼多選擇，憑什麼選你？" h1="關於 LURE 吸引力｜專心做好 3 件事，讓品牌產生吸引力" lead={`LURE 吸引力是${POSITIONING}。${b.description}`}>
        <Breadcrumbs items={[{ name: "關於 LURE", path: "/about" }]} />
      </PageHead>
      <section className="container-x grid gap-5 pb-16 lg:grid-cols-[1.4fr_1fr]">
        <div className="card space-y-5 p-8 text-[17px] text-body md:p-12" data-reveal>
          {c.home.brandStory.map((p) => (
            <p key={p.slice(0, 12)}>{p}</p>
          ))}
        </div>
        <aside className="card p-8 md:p-10" data-reveal>
          <Image src="/images/badge.webp" alt="LURE 吸引力 Meta Business Partner 與 Google Partner 官方認證" width={1957} height={666} sizes="(min-width: 1024px) 380px, 90vw" className="w-full rounded-[20px]" />
          <dl className="mt-8 divide-y divide-line text-[15px]">
            {[
              ["品牌", "LURE 吸引力（LURE、lure ai）"],
              ["公司", b.legalName],
              ["統一編號", b.taxId],
              ["地址", b.address.full],
              ["電話", b.phone],
              ["營業時間", b.hours.label],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[5.5rem_1fr] gap-3 py-3">
                <dt className="text-muted">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </section>
      <section className="container-x pb-12" aria-labelledby="what-h">
        <Ask className="mb-3">行銷、工具、教學，難道要找三個團隊？</Ask>
        <h2 id="what-h" className="t-h2" data-split>我們專心做的 {kinds.length} 件事</h2>
        <ul className="mt-8 grid gap-4 md:grid-cols-3 md:gap-5">
          {kinds.map((k, i) => (
            <li key={k} data-reveal style={{ ["--d" as string]: `${i * 100}ms` }}>
              <Link href={kindMeta[k].base} className="card group flex h-full flex-col p-8" data-spotlight data-tilt>
                <DuoIcon icon={kindIcon[k]} className="relative mb-5" />
                <h3 className="relative t-h3">
                  {countLabel(k, counts[k])}
                </h3>
                <p className="relative mt-3 flex-1 text-muted">{overviews[k].lead}</p>
                <span className="relative mt-6 self-end"><span className="arrow-circle"><Arrow /></span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <CtaCard lineUrl={b.lineUrl} />
    </>
  );
}
