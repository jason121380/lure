import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand } from "@/components/CtaBand";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { servicePages as staticPages } from "@/content/data";
import { getContent, getServicePage } from "@/lib/content";
import { serviceLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/site";

export const revalidate = 300;
export const dynamicParams = true;

export function generateStaticParams() {
  return staticPages.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getServicePage(slug);
  if (!page) return {};
  return pageMetadata({ title: page.seoTitle, description: page.seoDescription, path: `/services/${page.slug}` });
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const page = await getServicePage(slug);
  if (!page) notFound();
  const c = await getContent();
  const others = c.servicePages.filter((p) => p.slug !== page.slug);
  const path = `/services/${page.slug}`;
  return (
    <>
      <JsonLd data={serviceLd({ name: page.name, description: page.seoDescription, path, items: page.items })} />
      <PageHero crumbs={[{ name: "服務", path: "/services" }, { name: page.name, path }]} h1={page.h1} lead={page.lead} />

      <section className="shell" aria-labelledby="items-title">
        <h2 id="items-title" className="sr-only">
          {page.name}服務項目
        </h2>
        <ul className="grid gap-px overflow-hidden rounded-card border border-hairline bg-hairline sm:grid-cols-2 lg:grid-cols-3">
          {page.items.map((it, i) => (
            <li key={it.name} className="bg-paper p-7 md:p-9" data-reveal style={{ ["--d" as string]: `${(i % 3) * 70}ms` }}>
              <h3 className="text-lg font-medium">{it.name}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-stone">{it.description}</p>
              {it.href && (
                <a href={it.href} rel="noopener" className="link-u mt-5 inline-block text-[15px] font-medium text-lure-ink">
                  前往 {new URL(it.href).host}
                </a>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="shell grid gap-16 py-24 md:grid-cols-12 md:py-32">
        {page.sections.map((s, i) => (
          <article key={s.heading} className={`md:col-span-6 ${i % 2 === 1 ? "md:col-start-7 md:pt-24" : ""}`} data-reveal>
            <h2 className="t-h3">{s.heading}</h2>
            <p className="prose-zh mt-5 text-[17px] leading-[1.9] text-stone">{s.body}</p>
          </article>
        ))}
      </section>

      {page.slug === "designer-website" && (
        <section className="shell pb-20">
          <a href="https://landing.lure.com.tw/" rel="noopener" className="mesh-dark grain relative block overflow-hidden rounded-panel p-10 text-paper md:p-16" data-tilt="3" data-cursor="前往">
            <span className="tilt-glare" />
            <span className="t-h2 block">landing.lure.com.tw</span>
            <span className="t-lead mt-4 block max-w-xl text-paper/75">設計師一頁式網站的方案與範例都在這裡，三分鐘看完就知道適不適合你。</span>
          </a>
        </section>
      )}

      <Faq items={page.faqs} title={`${page.name}常見問題`} />

      <section className="shell pb-24" aria-labelledby="more-title">
        <h2 id="more-title" className="text-sm text-ash">其他 LURE 服務</h2>
        <ul className="mt-5 flex flex-wrap gap-2">
          {others.map((o) => (
            <li key={o.slug}>
              <Link href={`/services/${o.slug}`} className="btn btn-ghost !min-h-10 text-[14px] text-stone hover:text-ink">
                {o.name}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/pricing" className="btn btn-ghost !min-h-10 text-[14px] text-stone hover:text-ink">方案價格</Link>
          </li>
        </ul>
      </section>
      <CtaBand lineUrl={c.brand.lineUrl} />
    </>
  );
}
