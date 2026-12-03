import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { Bubbles } from "@/components/motion/Bubbles";
import { Arrow, CtaCard, FaqList, PageHead } from "@/components/ui";
import { CourseArt, ServiceArt } from "@/components/visual/CourseArt";
import { DuoIcon, kindIcon, slugIcon } from "@/components/visual/Icons";
import { ToolMock } from "@/components/visual/Mockups";
import {
  cardHeadline,
  kindMeta,
  kindPain,
  overviews,
  pagePainStories,
  pagePath,
  painQuestions,
  type PageData,
  type PageKind,
} from "@/content/data";
import { getContent, getPage, getPages } from "@/lib/content";
import { courseLd, itemListLd, serviceLd, softwareLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/site";

/** 中英文之間補空格（「了解 luredash」「luredash 常見問題」） */
function sp(text: string, before?: string) {
  if (before !== undefined) return /[A-Za-z0-9]$/.test(before) ? ` ${text}` : text;
  return /^[A-Za-z0-9]/.test(text) ? ` ${text}` : text;
}

/* ---------- 總覽頁（/services、/ai-tools、/courses） ---------- */

export function overviewMetadata(kind: PageKind): Metadata {
  const o = overviews[kind];
  return pageMetadata({ title: o.seoTitle, description: o.seoDescription, path: kindMeta[kind].base });
}

export async function OverviewPage({ kind }: { kind: PageKind }) {
  const [{ brand }, pages] = await Promise.all([getContent(), getPages(kind)]);
  const o = overviews[kind];
  const base = kindMeta[kind].base;
  const gridCols =
    kind === "course"
      ? "md:grid-cols-2"
      : kind === "service"
        ? "md:grid-cols-3"
        : "md:grid-cols-2 lg:grid-cols-3";

  return (
    <>
      <JsonLd data={itemListLd(pages.map((p) => ({ name: p.name, path: pagePath(p) })))} />
      <PageHead
        tag={`LURE 吸引力 ${kindMeta[kind].label}`}
        icon={kindIcon[kind]}
        ask={kindPain[kind]}
        h1={o.h1}
        lead={o.lead}
      >
        <Breadcrumbs items={[{ name: kindMeta[kind].label, path: base }]} />
      </PageHead>

      <section className="container-x py-16 md:py-24" aria-label={`${kindMeta[kind].label}列表`}>
        <ul className={`grid gap-6 ${gridCols}`}>
          {pages.map((p, i) => (
            <li key={p.slug} className="min-w-0" data-reveal style={{ ["--d" as string]: `${(i % 3) * 80}ms` }}>
              <PageCard p={p} index={i} as="h2" />
            </li>
          ))}
        </ul>
      </section>

      <FaqList faqs={o.faqs} title={`關於${sp(kindMeta[kind].label)} 常見問題`} />
      <CtaCard lineUrl={brand.lineUrl} />
    </>
  );
}

export function PageCard({
  p,
  compact = false,
  index,
  as: H = "h3",
}: {
  p: PageData;
  compact?: boolean;
  index?: number;
  as?: "h2" | "h3";
}) {
  return (
    <Link
      href={pagePath(p)}
      className="panel panel-hover group flex h-full flex-col overflow-hidden p-6 md:p-7"
      data-spotlight
      data-tilt
    >
      {p.kind === "service" && !compact && <ServiceArt slug={p.slug} className="mb-6" />}
      {p.kind === "course" && <CourseArt slug={p.slug} className="mb-6" />}
      {(p.kind === "tool" || (p.kind === "service" && compact)) && (
        <div className="mb-5 flex items-center justify-between">
          <DuoIcon icon={slugIcon[p.slug] ?? kindIcon[p.kind]} />
          {index !== undefined && (
            <span className="text-[12px] font-bold tabular-nums text-lure">0{index + 1}</span>
          )}
        </div>
      )}

      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-bold text-lure">{p.tagline || p.name}</span>
        {p.kind !== "tool" && index !== undefined && !compact && (
          <span className="text-[12px] font-bold tabular-nums text-muted">{p.name}</span>
        )}
      </div>

      {!compact && painQuestions[p.slug] && (
        <p className="mt-2 text-[13px] font-medium text-muted">{painQuestions[p.slug]}</p>
      )}

      <H
        className={`mt-2.5 text-balance font-bold leading-snug tracking-tight text-ink ${
          compact ? "text-[18px]" : "text-[21px] md:text-[23px]"
        }`}
      >
        {cardHeadline(p)}
      </H>
      <p className="mt-3 flex-1 text-[15px] leading-relaxed text-muted">{p.summary}</p>

      {!compact && (
        <ul className="mt-5 flex flex-wrap gap-1.5">
          {p.items.slice(0, 3).map((it) => (
            <li key={it.name} className="rounded-full bg-surface px-3 py-1 text-[12px] font-medium text-body">
              {it.name}
            </li>
          ))}
        </ul>
      )}

      <span className="mt-7 flex items-center justify-between border-t border-line pt-5 text-[14px] font-semibold text-ink">
        了解{sp(p.name)}{sp("怎麼幫你", p.name)}
        <span className="arrow-cue">
          <Arrow />
        </span>
      </span>
    </Link>
  );
}

/* ---------- 內頁（/services/[slug]、/ai-tools/[slug]、/courses/[slug]） ---------- */

export async function detailParams(kind: PageKind) {
  return (await getPages(kind)).map((p) => ({ slug: p.slug }));
}

export async function detailMetadata(kind: PageKind, slug: string): Promise<Metadata> {
  const p = await getPage(kind, slug);
  if (!p) return {};
  return pageMetadata({ title: p.seoTitle, description: p.seoDescription, path: pagePath(p) });
}

export async function DetailPage({ kind, slug }: { kind: PageKind; slug: string }) {
  const [{ brand }, p, siblings] = await Promise.all([getContent(), getPage(kind, slug), getPages(kind)]);
  if (!p) notFound();
  const path = pagePath(p);
  const meta = kindMeta[kind];
  const others = siblings.filter((s) => s.slug !== p.slug);
  const story = pagePainStories[p.slug];
  const ld =
    kind === "tool"
      ? softwareLd({ name: p.name, description: p.seoDescription, path, url: p.externalUrl })
      : kind === "course"
        ? courseLd({ name: `${p.name}課`, description: p.seoDescription, path })
        : serviceLd({ name: p.name, description: p.seoDescription, path, items: p.items });

  return (
    <>
      <JsonLd data={ld} />
      <PageHead
        tag={`${meta.label} ${p.tagline}`}
        icon={slugIcon[p.slug] ?? kindIcon[kind]}
        ask={painQuestions[p.slug]}
        h1={p.h1}
        lead={p.lead}
        aside={
          <>
            <h2 className="text-[14px] font-bold text-ink">
              <span className="text-lure">我們如何協助</span> 具體執行與重點
            </h2>
            <ol className="mt-6 divide-y divide-line">
              {p.items.map((it, idx) => (
                <li key={it.name} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                  <span className="pt-0.5 text-[12px] font-bold tabular-nums text-lure">0{idx + 1}</span>
                  <div className="min-w-0">
                    <h3 className="text-[16px] font-bold text-ink">
                      {it.href ? (
                        <a
                          href={it.href}
                          target="_blank"
                          rel="noopener"
                          className="inline-flex items-center gap-1 underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-ink"
                        >
                          {it.name} <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                        </a>
                      ) : (
                        it.name
                      )}
                    </h3>
                    <p className="mt-1 text-[14px] leading-relaxed text-muted">{it.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </>
        }
      >
        <Breadcrumbs items={[{ name: meta.label, path: meta.base }, { name: p.name, path }]} />
      </PageHead>

      {/* 主要行動按鈕列 */}
      <div className="container-x pt-10 md:pt-12">
        <div className="btn-row flex flex-wrap gap-3">
          <a href={brand.lineUrl} target="_blank" rel="noopener" className="btn btn-lure" data-magnetic="0.18">
            {kind === "course" ? "聊聊團隊訓練需求" : kind === "tool" ? `詢問 ${p.name} 導入` : "先聊聊門店現況"}
          </a>
          {p.externalUrl && (
            <a href={p.externalUrl} target="_blank" rel="noopener" className="btn btn-soft">
              前往 {p.externalUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
            </a>
          )}
        </div>
      </div>

      {/* 痛點 → 解法 → 結果 三段式結構摘要 */}
      {story && (
        <section className="container-x pt-12 md:pt-16" aria-label="痛點與解決方式說明">
          <dl className="grid divide-y divide-line border-y border-line md:grid-cols-3 md:divide-x md:divide-y-0">
            <div className="py-6 md:pr-8" data-reveal>
              <dt className="text-[12px] font-bold text-muted">01 你遇到的狀況</dt>
              <dd className="mt-2.5 text-[15px] font-semibold leading-relaxed text-ink">{story.situation}</dd>
            </div>
            <div className="py-6 md:px-8" data-reveal style={{ ["--d" as string]: "70ms" }}>
              <dt className="text-[12px] font-bold text-lure">02 我們怎麼幫</dt>
              <dd className="mt-2.5 text-[15px] leading-relaxed text-body">{story.howWeHelp}</dd>
            </div>
            <div className="py-6 md:pl-8" data-reveal style={{ ["--d" as string]: "140ms" }}>
              <dt className="text-[12px] font-bold text-ink">03 你會得到什麼</dt>
              <dd className="mt-2.5 text-[15px] leading-relaxed text-body">{story.outcome}</dd>
            </div>
          </dl>
        </section>
      )}

      {/* 視覺主展區：工具採曜石黑展演台，代操與課程採 4K 極簡建築攝影 */}
      {kind === "tool" && (
        <section className="container-x py-14 md:py-20" aria-label={`${p.name} 介面示意`}>
          <div
            className="surface-dark relative overflow-hidden rounded-[24px] bg-obsidian p-6 sm:p-10 md:p-14"
            data-reveal="scale"
          >
            <Bubbles variant="dark" />
            <div className="relative z-10 mx-auto max-w-[660px]">
              <ToolMock slug={p.slug} theme="dark" />
            </div>
          </div>
        </section>
      )}

      {kind === "service" && (
        <section className="container-x py-14 md:py-20" aria-label={`${p.name} 視覺`}>
          <div className="mx-auto max-w-[920px]" data-reveal="scale">
            <ServiceArt slug={p.slug} sizes="(min-width: 1024px) 920px, 100vw" priority />
          </div>
        </section>
      )}

      {kind === "course" && (
        <section className="container-x py-14 md:py-20" aria-label={`${p.name} 課程視覺`}>
          <div className="mx-auto max-w-[920px]" data-reveal="scale">
            <CourseArt slug={p.slug} sizes="(min-width: 1024px) 920px, 100vw" priority />
          </div>
        </section>
      )}

      {/* 深度說明段落 */}
      {p.sections.length > 0 && (
        <section className="container-x pb-8" aria-label={`${p.name} 說明`}>
          <div className={`grid gap-5 md:gap-6 ${p.sections.length > 1 ? "md:grid-cols-2" : ""}`}>
            {p.sections.map((s, i) => (
              <article
                key={s.heading}
                className="panel p-8 md:p-10"
                data-reveal
                style={{ ["--d" as string]: `${i * 80}ms` }}
              >
                <p className="text-[12px] font-bold tabular-nums text-lure">關鍵說明 0{i + 1}</p>
                <h2 className="t-h3 mt-2.5">{s.heading}</h2>
                <p className="mt-4 text-[15px] leading-relaxed text-body">{s.body}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      <FaqList faqs={p.faqs} title={`${p.name} 常見問題`} />

      {others.length > 0 && (
        <section className="container-x border-t border-line py-16 md:py-20" aria-labelledby="more-h">
          <h2 id="more-h" className="t-h3" data-reveal>
            也看看其他能幫上忙的{sp(meta.label)}
          </h2>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((o, i) => (
              <li key={o.slug} className="min-w-0" data-reveal style={{ ["--d" as string]: `${i * 70}ms` }}>
                <PageCard p={o} compact index={i} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <CtaCard lineUrl={brand.lineUrl} />
    </>
  );
}
