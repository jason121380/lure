import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { Arrow, Ask, CtaCard, PageHead } from "@/components/ui";
import { BrandStudioArt } from "@/components/visual/CourseArt";
import { DuoIcon, kindIcon } from "@/components/visual/Icons";
import { countLabel, kindMeta, overviews, POSITIONING, type PageKind } from "@/content/data";
import { getContent } from "@/lib/content";
import { ORG_ID } from "@/lib/jsonld";
import { absoluteUrl, pageMetadata } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "關於 LURE 吸引力｜吸引力科技有限公司與 lure ai",
  description: `認識 LURE 吸引力 吸引力科技有限公司 ${POSITIONING} Meta Business Partner 與 Google Partner 提供廣告代操 自研 lure ai 工具並開設行銷課程 位於台北中山區`,
  path: "/about",
});

export default async function AboutPage() {
  const c = await getContent();
  const b = c.brand;
  const kinds: PageKind[] = ["service", "tool", "course"];
  const counts = Object.fromEntries(kinds.map((k) => [k, c.pages.filter((p) => p.kind === k).length])) as Record<
    PageKind,
    number
  >;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          url: absoluteUrl("/about"),
          about: { "@id": ORG_ID },
          inLanguage: "zh-Hant-TW",
        }}
      />
      <PageHead
        tag="LURE 吸引力 關於我們"
        ask="客人有那麼多選擇 憑什麼選你"
        h1="關於 LURE 吸引力｜專心做好 3 件事 讓品牌產生吸引力"
        lead={`LURE 吸引力是${POSITIONING} ${b.description}`}
      >
        <Breadcrumbs items={[{ name: "關於 LURE", path: "/about" }]} />
      </PageHead>

      <section className="container-x py-16 md:py-24">
        <div className="grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:items-start lg:gap-14">
          <div className="space-y-8" data-reveal>
            <BrandStudioArt sizes="(min-width: 1024px) 55vw, 100vw" />
            <div className="space-y-5 text-[17px] leading-relaxed text-body">
              {c.home.brandStory.map((p) => (
                <p key={p.slice(0, 12)}>{p}</p>
              ))}
            </div>
          </div>

          <aside className="panel p-7 md:p-9" data-reveal>
            <Image
              src="/images/badge.webp"
              alt="LURE 吸引力 Meta Business Partner 與 Google Partner 官方認證"
              width={1957}
              height={666}
              sizes="(min-width: 1024px) 380px, 90vw"
              className="w-full rounded-[12px]"
            />
            <dl className="mt-8 divide-y divide-line text-[15px]">
              {[
                ["品牌", "LURE 吸引力 LURE lure ai"],
                ["公司", b.legalName],
                ["統一編號", b.taxId],
                ["地址", b.address.full],
                ["電話", b.phone],
                ["營業時間", b.hours.label],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[5.5rem_1fr] gap-3 py-3.5">
                  <dt className="font-medium text-muted">{k}</dt>
                  <dd className="text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </section>

      <section className="container-x border-t border-line py-16 md:py-24" aria-labelledby="what-h">
        <Ask className="mb-3.5">行銷 工具 教學 難道要找三個團隊</Ask>
        <h2 id="what-h" className="t-h2">
          我們專心做的 {kinds.length} 件事
        </h2>
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {kinds.map((k, i) => (
            <li key={k} className="min-w-0" data-reveal style={{ ["--d" as string]: `${i * 80}ms` }}>
              <Link
                href={kindMeta[k].base}
                className="panel panel-hover group flex h-full flex-col p-7 md:p-8"
                data-spotlight
                data-tilt
              >
                <div className="flex items-center justify-between">
                  <DuoIcon icon={kindIcon[k]} />
                  <span className="text-[12px] font-bold tabular-nums text-lure">0{i + 1}</span>
                </div>
                <h3 className="t-h3 mt-6">{countLabel(k, counts[k])}</h3>
                <p className="mt-3 flex-1 text-[15px] leading-relaxed text-muted">{overviews[k].lead}</p>
                <span className="mt-7 flex items-center justify-between border-t border-line pt-5 text-[14px] font-semibold text-ink">
                  探索{kindMeta[k].label}
                  <span className="arrow-cue">
                    <Arrow />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <CtaCard lineUrl={b.lineUrl} />
    </>
  );
}
