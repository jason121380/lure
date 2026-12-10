import type { Metadata } from "next";
import Link from "next/link";
import { Building2, Clock, MapPin, Phone } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { Arrow, Ask, CtaCard, PageHead } from "@/components/ui";
import { BrandStudioArt } from "@/components/visual/CourseArt";
import { brandPillarIcons, DuoIcon, kindIcon } from "@/components/visual/Icons";
import { kindMeta, kindPain, overviews, POSITIONING, type PageKind } from "@/content/data";
import { getContent } from "@/lib/content";
import { ORG_ID } from "@/lib/jsonld";
import { absoluteUrl, pageMetadata } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "關於 LURE 吸引力｜吸引力科技有限公司與美業數位轉型團隊",
  description: `認識 LURE 吸引力 ${POSITIONING} 幫美髮 美容 美甲 美睫解決找客 私訊 預約與店務痛點`,
  path: "/about",
});

const values = [
  { t: "貼近美業現場", d: "懂門店從曝光到回訪每一步" },
  { t: "對症不硬推", d: "先抓出卡關點再安排解法" },
  { t: "一站整合支援", d: "代操 AI 工具與訓練接成一線" },
];

export default async function AboutPage() {
  const c = await getContent();
  const b = c.brand;
  const kinds: PageKind[] = ["service", "tool", "course"];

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
        ask="找過行銷公司 卻覺得對方不懂美業日常"
        h1="關於 LURE 吸引力｜懂美業痛點 陪你穩定接預約"
        lead={`LURE 吸引力是${POSITIONING} 幫美業解決客源 私訊 預約與店務難題`}
      >
        <Breadcrumbs items={[{ name: "關於 LURE", path: "/about" }]} />
      </PageHead>

      <section className="container-x py-14 md:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-start lg:gap-14">
          <div className="space-y-6" data-reveal="scale">
            <BrandStudioArt sizes="(min-width: 1024px) 55vw, 100vw" />
            <ul className="grid gap-3 sm:grid-cols-3">
              {values.map((v, i) => (
                <li
                  key={v.t}
                  className="panel panel-hover group p-5"
                  data-reveal="pop"
                  data-tilt
                  style={{ ["--d" as string]: `${i * 80}ms` }}
                >
                  <DuoIcon icon={brandPillarIcons[i]} size="sm" tone={i === 1 ? "lure" : "default"} />
                  <h2 className="mt-3 text-[15px] font-medium tracking-[0.06em] text-ink">{v.t}</h2>
                  <p className="mt-1 text-[13px] text-muted">{v.d}</p>
                </li>
              ))}
            </ul>
          </div>

          <aside className="panel p-7 md:p-8" data-reveal>
            <div className="flex items-center gap-3">
              <DuoIcon icon={Building2} size="sm" tone="ink" />
              <div>
                <p className="text-[11px] font-medium tracking-[0.06em] text-lure">公司資訊</p>
                <h2 className="t-h3">{b.legalName}</h2>
              </div>
            </div>
            <dl className="mt-6 divide-y divide-line border-t border-line text-[14px]">
              <div className="flex items-center gap-3 py-3.5">
                <span className="w-16 shrink-0 font-medium text-muted">品牌</span>
                <dd className="font-medium text-ink">LURE 吸引力 lure ai</dd>
              </div>
              <div className="flex items-center gap-3 py-3.5">
                <span className="w-16 shrink-0 font-medium text-muted">統編</span>
                <dd className="tabular-nums text-ink">{b.taxId}</dd>
              </div>
              <div className="flex items-start gap-3 py-3.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-lure" strokeWidth={1.8} />
                <dd className="text-ink">{b.address.full}</dd>
              </div>
              <div className="flex items-center gap-3 py-3.5">
                <Phone className="h-4 w-4 shrink-0 text-lure" strokeWidth={1.8} />
                <dd className="tabular-nums text-ink">{b.phone}</dd>
              </div>
              <div className="flex items-center gap-3 py-3.5">
                <Clock className="h-4 w-4 shrink-0 text-lure" strokeWidth={1.8} />
                <dd className="text-ink">{b.hours.label}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>

      <section className="container-x border-t border-line py-14 md:py-20" aria-labelledby="what-h">
        <div data-reveal="left">
          <Ask className="mb-3.5">行銷 工具 訓練 難道要分頭找廠商磨合</Ask>
        </div>
        <h2 id="what-h" className="t-h2" data-reveal="mask">
          <span className="mask-line">
            <span className="mask-inner">依你最卡關的環節 對症提供協助</span>
          </span>
        </h2>
        <ul className="mt-9 grid gap-6 md:grid-cols-3">
          {kinds.map((k, i) => (
            <li key={k} className="min-w-0" data-reveal="scale" style={{ ["--d" as string]: `${i * 80}ms` }}>
              <Link
                href={kindMeta[k].base}
                className="panel panel-hover group flex h-full flex-col p-7"
                data-spotlight
                data-tilt
              >
                <div className="flex items-center justify-between">
                  <DuoIcon icon={kindIcon[k]} />
                  <span className="text-[12px] font-medium tabular-nums tracking-[0.06em] text-lure">0{i + 1}</span>
                </div>
                <p className="mt-4 text-[13px] font-medium text-muted">{kindPain[k]}</p>
                <h3 className="t-h3 mt-2">{kindMeta[k].label}</h3>
                <p className="mt-2 flex-1 text-[14px] text-muted">{overviews[k].lead}</p>
                <span className="mt-6 flex items-center justify-between border-t border-line pt-4 text-[13px] font-medium tracking-[0.05em] text-ink">
                  看{/^[A-Za-z]/.test(kindMeta[k].label) ? ` ${kindMeta[k].label}` : kindMeta[k].label}怎麼幫你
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
