import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { Bubbles } from "@/components/motion/Bubbles";
import { Arrow, CtaCard, FaqList, PageHead } from "@/components/ui";
import { CourseArt, ServiceArt } from "@/components/visual/CourseArt";
import { DuoIcon, itemIconsByKind, kindIcon, slugIcon, trioDefaultIcons } from "@/components/visual/Icons";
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

      <section className="container-x py-14 md:py-20" aria-label={`${kindMeta[kind].label}列表`}>
        <ul className={`grid gap-6 ${gridCols}`}>
          {pages.map((p, i) => (
            <li key={p.slug} className="min-w-0" data-reveal="scale" style={{ ["--d" as string]: `${(i % 3) * 80}ms` }}>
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
      className="panel panel-hover group flex h-full flex-col overflow-hidden p-6"
      data-spotlight
      data-tilt
    >
      {p.kind === "service" && !compact && <ServiceArt slug={p.slug} className="mb-5" />}
      {p.kind === "course" && <CourseArt slug={p.slug} className="mb-5" />}
      {(p.kind === "tool" || (p.kind === "service" && compact)) && (
        <div className="mb-4 flex items-center justify-between">
          <DuoIcon icon={slugIcon[p.slug] ?? kindIcon[p.kind]} />
          {index !== undefined && (
            <span className="text-[12px] font-medium tabular-nums tracking-[0.06em] text-lure">0{index + 1}</span>
          )}
        </div>
      )}

      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-medium tracking-[0.05em] text-lure">{p.tagline || p.name}</span>
        {p.kind !== "tool" && index !== undefined && !compact && (
          <span className="text-[12px] font-medium tracking-[0.04em] text-muted">{p.name}</span>
        )}
      </div>

      <H
        className={`mt-2.5 text-balance font-medium leading-snug tracking-[0.07em] text-ink ${
          compact ? "text-[17px]" : "text-[20px] md:text-[21px]"
        }`}
      >
        {cardHeadline(p)}
      </H>
      <p className="mt-2.5 flex-1 text-[14px] leading-relaxed text-muted">{p.summary}</p>

      {!compact && (
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {p.items.slice(0, 3).map((it) => (
            <li key={it.name} className="rounded-full bg-surface px-3 py-1 text-[12px] font-medium text-body">
              {it.name}
            </li>
          ))}
        </ul>
      )}

      <span className="mt-6 flex items-center justify-between border-t border-line pt-4 text-[13px] font-medium tracking-[0.05em] text-ink">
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
  const itemIcons = itemIconsByKind[kind];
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
            <h2 className="text-[13px] font-medium tracking-[0.06em] text-ink">
              <span className="text-lure">具體協助</span> 執行重點
            </h2>
            <ol className="mt-5 divide-y divide-line">
              {p.items.map((it, idx) => {
                const ItemIcon = itemIcons[idx % itemIcons.length];
                return (
                  <li key={it.name} className="group flex items-start gap-3.5 py-3.5 first:pt-0 last:pb-0">
                    <DuoIcon icon={ItemIcon} size="sm" />
                    <div className="min-w-0">
                      <h3 className="text-[15px] font-normal tracking-[0.06em] text-ink">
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
                      <p className="mt-0.5 text-[13px] text-muted">{it.description}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </>
        }
      >
        <Breadcrumbs items={[{ name: meta.label, path: meta.base }, { name: p.name, path }]} />
      </PageHead>

      {/* 主要行動按鈕列 */}
      <div className="container-x pt-8 md:pt-10">
        <div className="btn-row flex flex-wrap gap-3">
          <a href={brand.lineUrl} target="_blank" rel="noopener" className="btn btn-lure" data-magnetic="0.2">
            {kind === "course" ? "詢問團隊訓練" : kind === "tool" ? `詢問 ${p.name} 導入` : "先聊聊門店現況"}
          </a>
          {p.externalUrl && (
            <a href={p.externalUrl} target="_blank" rel="noopener" className="btn btn-soft">
              前往 {p.externalUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
            </a>
          )}
        </div>
      </div>

      {/* 痛點 → 解法 → 結果 三個 ≤12 字圖示短標籤 */}
      {story && (
        <section className="container-x pt-10 md:pt-12" aria-label="痛點與解決方式">
          <ul className="grid gap-4 md:grid-cols-3">
            <li className="trio-row group" data-reveal="scale" style={{ ["--d" as string]: "0ms" }}>
              <DuoIcon icon={trioDefaultIcons.situation} size="sm" />
              <div className="min-w-0">
                <span className="block text-[11px] font-medium tracking-[0.06em] text-muted">你遇到的狀況</span>
                <span className="block text-[16px] font-normal tracking-[0.05em] text-ink">{story.situation}</span>
              </div>
            </li>
            <li className="trio-row group" data-reveal="scale" style={{ ["--d" as string]: "80ms" }}>
              <DuoIcon icon={trioDefaultIcons.howWeHelp} size="sm" tone="lure" />
              <div className="min-w-0">
                <span className="block text-[11px] font-medium tracking-[0.06em] text-lure">我們怎麼幫</span>
                <span className="block text-[16px] font-normal tracking-[0.05em] text-ink">{story.howWeHelp}</span>
              </div>
            </li>
            <li className="trio-row group" data-reveal="scale" style={{ ["--d" as string]: "160ms" }}>
              <DuoIcon icon={trioDefaultIcons.outcome} size="sm" tone="ink" />
              <div className="min-w-0">
                <span className="block text-[11px] font-medium tracking-[0.06em] text-ink">你會得到什麼</span>
                <span className="block text-[16px] font-normal tracking-[0.05em] text-ink">{story.outcome}</span>
              </div>
            </li>
          </ul>
        </section>
      )}

      {/* 視覺主展區 */}
      {kind === "tool" && (
        <section className="container-x py-12 md:py-16" aria-label={`${p.name} 介面示意`}>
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
        <section className="container-x py-12 md:py-16" aria-label={`${p.name} 視覺`}>
          <div className="mx-auto max-w-[880px]" data-reveal="scale">
            <ServiceArt slug={p.slug} sizes="(min-width: 1024px) 880px, 100vw" priority />
          </div>
        </section>
      )}

      {kind === "course" && (
        <section className="container-x py-12 md:py-16" aria-label={`${p.name} 課程視覺`}>
          <div className="mx-auto max-w-[880px]" data-reveal="scale">
            <CourseArt slug={p.slug} sizes="(min-width: 1024px) 880px, 100vw" priority />
          </div>
        </section>
      )}

      {/* 關鍵重點（單行短句＋圖示） */}
      {p.sections.length > 0 && (
        <section className="container-x pb-6" aria-label={`${p.name} 說明`}>
          <div className={`grid gap-5 ${p.sections.length > 1 ? "md:grid-cols-2" : ""}`}>
            {p.sections.map((s, i) => (
              <article
                key={s.heading}
                className="panel panel-hover group flex items-start gap-4 p-7"
                data-reveal="scale"
                data-tilt
                style={{ ["--d" as string]: `${i * 80}ms` }}
              >
                <DuoIcon icon={Sparkles} size="sm" tone={i === 0 ? "lure" : "default"} />
                <div className="min-w-0">
                  <h2 className="t-h3">{s.heading}</h2>
                  <p className="mt-2 text-[15px] text-body">{s.body}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <FaqList faqs={p.faqs} title={`${p.name} 常見問題`} />

      {others.length > 0 && (
        <section className="container-x border-t border-line py-14 md:py-18" aria-labelledby="more-h">
          <h2 id="more-h" className="t-h3" data-reveal>
            也看看其他能幫上忙的{sp(meta.label)}
          </h2>
          <ul className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((o, i) => (
              <li key={o.slug} className="min-w-0" data-reveal="scale" style={{ ["--d" as string]: `${i * 70}ms` }}>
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
