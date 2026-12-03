import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { Arrow, CtaCard, FaqList, PageHead } from "@/components/ui";
import { cardHeadline, countLabel, kindCount, kindMeta, kindPain, overviews, pagePath, painQuestions, type PageData, type PageKind } from "@/content/data";
import { CourseArt } from "@/components/visual/CourseArt";
import { DuoIcon, kindIcon, slugIcon } from "@/components/visual/Icons";
import { ToolMock } from "@/components/visual/Mockups";
import { getContent, getPage, getPages } from "@/lib/content";
import { serviceLd, itemListLd, softwareLd, courseLd } from "@/lib/jsonld";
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
  return (
    <>
      <JsonLd data={itemListLd(pages.map((p) => ({ name: p.name, path: pagePath(p) })))} />
      <PageHead tag={`LURE 吸引力 · ${kindMeta[kind].label}`} icon={kindIcon[kind]} ask={kindPain[kind]} h1={o.h1.replace("{n}", String(pages.length))} lead={o.lead}>
        <Breadcrumbs items={[{ name: kindMeta[kind].label, path: base }]} />
      </PageHead>
      <section className="container-x pb-8" aria-label={`${kindMeta[kind].label}列表`}>
        <ul className={`grid gap-4 md:gap-5 ${pages.length > 3 ? "md:grid-cols-2 lg:grid-cols-3" : "md:grid-cols-3"}`}>
          {pages.map((p, i) => (
            <li key={p.slug} data-reveal style={{ ["--d" as string]: `${(i % 3) * 90}ms` }}>
              <PageCard p={p} as="h2" />
            </li>
          ))}
        </ul>
      </section>
      <FaqList faqs={o.faqs} title={`關於${sp(kindMeta[kind].label)}，你可能想問的 ${o.faqs.length} 件事`} />
      <CtaCard lineUrl={brand.lineUrl} />
    </>
  );
}

export function PageCard({ p, compact = false, as: H = "h3" }: { p: PageData; compact?: boolean; as?: "h2" | "h3" }) {
  return (
    <Link href={pagePath(p)} className="card group flex h-full flex-col overflow-hidden p-7 md:p-8" data-spotlight data-tilt>
      {p.kind === "course" ? (
        <CourseArt slug={p.slug} className="relative mb-5" />
      ) : (
        <DuoIcon icon={slugIcon[p.slug] ?? kindIcon[p.kind]} className="relative mb-5" />
      )}
      <span className="relative text-[13px] font-medium text-muted">{p.name}</span>
      <H className={`relative mt-2 font-bold tracking-tight ${compact ? "text-xl" : "text-2xl md:text-[28px]"}`}>{cardHeadline(p)}</H>
      <p className="relative mt-3 flex-1 text-[15px] text-muted">{p.summary}</p>
      {!compact && (
        <ul className="relative mt-6 flex flex-wrap gap-2">
          {p.items.slice(0, 3).map((it) => (
            <li key={it.name} className="chip">{it.name}</li>
          ))}
        </ul>
      )}
      <span className="relative mt-7 flex items-center justify-between text-[15px] font-medium">
        了解{sp(p.name)}
        <span className="arrow-circle"><Arrow /></span>
      </span>
    </Link>
  );
}

/* ---------- 內頁（/services/[slug] 等） ---------- */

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
        tag={`${meta.label} · ${p.tagline}`}
        icon={slugIcon[p.slug] ?? kindIcon[kind]}
        ask={painQuestions[p.slug]}
        h1={p.h1}
        lead={p.lead}
        aside={
          <>
          <h2 className="text-[15px] font-bold text-ink">
            <span className="text-lure">{p.items.length}</span> 個{kindCount[kind].item}
          </h2>
          <ul className="mt-6 space-y-6">
            {p.items.map((it) => (
              <li key={it.name} className="flex gap-4">
                <span aria-hidden className="mt-2 h-2 w-2 shrink-0 rounded-full bg-ink" />
                <div>
                  <h3 className="font-medium text-ink">
                    {it.href ? (
                      <a href={it.href} rel="noopener" className="underline decoration-line-strong underline-offset-4 hover:text-lure-ink">{it.name}</a>
                    ) : (
                      it.name
                    )}
                  </h3>
                  <p className="mt-1 text-[15px] text-muted">{it.description}</p>
                </div>
              </li>
            ))}
          </ul>
          </>
        }
      >
        <Breadcrumbs items={[{ name: meta.label, path: meta.base }, { name: p.name, path }]} />
      </PageHead>

      <div className="btn-row container-x -mt-6 flex flex-wrap gap-3 pb-16 md:-mt-12 md:pb-24">
        <a href={brand.lineUrl} target="_blank" rel="noopener" className="btn btn-lure" data-magnetic>
          {kind === "course" ? "詢問開課資訊" : kind === "tool" ? `詢問 ${p.name} 導入` : "LINE 預約諮詢"}
        </a>
        {p.externalUrl && (
          <a href={p.externalUrl} target="_blank" rel="noopener" className="btn btn-soft">
            前往 {p.externalUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}
            <Arrow />
          </a>
        )}
      </div>

      {kind === "tool" && (
        <section className="container-x pb-16 md:pb-24" aria-label={`${p.name}介面示意`}>
          <div className="mx-auto max-w-[640px]" data-reveal="scale">
            <ToolMock slug={p.slug} />
          </div>
        </section>
      )}
      {kind === "course" && (
        <section className="container-x pb-16 md:pb-24" aria-label={`${p.name}課程插圖`}>
          <CourseArt slug={p.slug} className="mx-auto max-w-[520px]" />
        </section>
      )}

      {p.sections.length > 0 && (
        <section className="container-x pb-8" aria-label={`${p.name}說明`}>
          <div className={`grid gap-4 md:gap-5 ${p.sections.length > 1 ? "md:grid-cols-2" : ""}`}>
            {p.sections.map((s, i) => (
              <article key={s.heading} className="card p-8 md:p-10" data-reveal style={{ ["--d" as string]: `${i * 100}ms` }}>
                <h2 className="t-h3">{s.heading}</h2>
                <p className="mt-4 text-body">{s.body}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      <FaqList faqs={p.faqs} title={`${p.name}，你可能想問的 ${p.faqs.length} 件事`} />

      {others.length > 0 && (
        <section className="container-x pb-12" aria-labelledby="more-h">
          <h2 id="more-h" className="t-h3" data-reveal>再看看其他 {countLabel(kind, others.length)}</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((o) => (
              <li key={o.slug} data-reveal>
                <PageCard p={o} compact />
              </li>
            ))}
          </ul>
        </section>
      )}
      <CtaCard lineUrl={brand.lineUrl} />
    </>
  );
}
