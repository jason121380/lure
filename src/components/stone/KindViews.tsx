import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { Consult, Faq, Idx, ItemRows, LinkRows, PageHero, PageRows, Principles, SectionHead } from "@/components/stone";
import { kindMeta, overviews, pagePath, pages as staticPages, type PageKind } from "@/content/data";
import { pillarOf } from "@/content/pillars";
import { getContent, getPage, getPages } from "@/lib/content";
import { courseLd, itemListLd, serviceLd, softwareLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/site";

/* ---------- 總覽（/services /ai-tools /courses） ---------- */

export function overviewMetadata(kind: PageKind): Metadata {
  const o = overviews[kind];
  return pageMetadata({ title: o.seoTitle, description: o.seoDescription, path: kindMeta[kind].base });
}

export async function OverviewView({ kind }: { kind: PageKind }) {
  const [{ brand }, list] = await Promise.all([getContent(), getPages(kind)]);
  const o = overviews[kind];
  const pl = pillarOf(kind);
  const base = kindMeta[kind].base;

  return (
    <>
      <JsonLd data={itemListLd(list.map((p) => ({ name: p.name, path: pagePath(p) })))} />
      <PageHero
        idx={<Idx n={pl.n}>{pl.en}</Idx>}
        title={o.h1}
        lead={o.lead}
        leadLabel={pl.short}
        crumbs={[{ name: pl.title, path: base }]}
      />
      <section className="bg-sand-sec" aria-label={`${pl.title} 項目`}>
        <SectionHead lab="項目" lines={[pl.thesis]} />
        <PageRows pages={list} />
      </section>
      <Faq faqs={o.faqs} lines={[`關於${pl.title}`]} />
      <Consult lineUrl={brand.lineUrl} />
    </>
  );
}

/* ---------- 詳細頁 ---------- */

export function detailParams(kind: PageKind) {
  return staticPages.filter((p) => p.kind === kind).map((p) => ({ slug: p.slug }));
}

export async function detailMetadata(kind: PageKind, slug: string): Promise<Metadata> {
  const p = await getPage(kind, slug);
  if (!p) return { title: "找不到這一頁", robots: { index: false, follow: true } };
  return pageMetadata({ title: p.seoTitle, description: p.seoDescription, path: pagePath(p) });
}

export async function DetailView({ kind, slug }: { kind: PageKind; slug: string }) {
  const [{ brand }, p, siblings] = await Promise.all([getContent(), getPage(kind, slug), getPages(kind)]);
  if (!p) notFound();
  const pl = pillarOf(kind);
  const base = kindMeta[kind].base;
  const path = pagePath(p);
  const others = siblings.filter((o) => o.slug !== p.slug);
  const external = p.externalUrl?.replace(/^https?:\/\//, "").replace(/\/$/, "");

  const ld =
    kind === "tool"
      ? softwareLd({ name: p.name, description: p.summary, path, url: p.externalUrl })
      : kind === "course"
        ? courseLd({ name: p.name, description: p.summary, path })
        : serviceLd({ name: p.name, description: p.summary, path, items: p.items });

  return (
    <>
      <JsonLd data={ld} />
      <PageHero
        idx={<Idx n={pl.n}>{pl.title}</Idx>}
        title={p.h1}
        lead={p.lead}
        leadLabel={p.tagline}
        crumbs={[
          { name: pl.title, path: base },
          { name: p.name, path },
        ]}
      >
        {p.externalUrl && external && (
          <a href={p.externalUrl} target="_blank" rel="noopener" className="line-link mt-5">
            {external}
            <i aria-hidden />
          </a>
        )}
      </PageHero>

      <section className="bg-sand-sec" aria-labelledby="items-h">
        <SectionHead id="items-h" lab="內容" lines={[p.summary]} />
        <ItemRows items={p.items} />
      </section>

      {p.sections.length > 0 && (
        <section aria-label={`${p.name} 理念`} className="py-[clamp(64px,10vh,120px)]">
          <div className="g12 pb-10">
            <p className="lab rv col-span-12 min-[861px]:col-span-2">理念</p>
          </div>
          <Principles items={p.sections} />
        </section>
      )}

      <Faq faqs={p.faqs} lines={[`關於${/^[A-Za-z0-9]/.test(p.name) ? " " : ""}${p.name}`]} />
      <LinkRows pages={others} lab={pl.title} title={`${pl.title}的其他項目`} id="more-h" />
      <Consult lineUrl={brand.lineUrl} tone="sand" />
    </>
  );
}
