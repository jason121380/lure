import Link from "next/link";
import type { ProductData, ServicePageData } from "@/content/data";

/** LURE AI 產品帶：深色框＋玻璃卡片（3D 傾斜） */
export function AiBand({ page, products }: { page: ServicePageData; products: ProductData[] }) {
  const urlFor = (name: string) => products.find((p) => name.toLowerCase().startsWith(p.name.toLowerCase()))?.url;
  return (
    <section className="shell" aria-labelledby="ai-title">
      <div className="mesh-dark grain relative isolate overflow-hidden rounded-panel px-6 py-16 text-paper md:px-14 md:py-24">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="text-sm text-gold">lure ai 自研產品線</p>
            <h2 id="ai-title" className="t-h2 mt-4" data-reveal="mask">
              LURE AI，把重複的事交給系統
            </h2>
          </div>
          <p className="t-lead text-paper/70 md:col-span-6 md:col-start-7 md:pt-10" data-reveal>
            {page.lead}
          </p>
        </div>
        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {page.items.slice(0, 6).map((it, i) => {
            const [name, tag] = it.name.split("｜");
            const href = urlFor(name);
            const body = (
              <>
                <span className="tilt-glare" />
                <span className="block text-[13px] text-paper/55">{tag ?? "LURE AI"}</span>
                <span className="mt-2 block text-2xl font-medium tracking-tight">{name}</span>
                <span className="mt-4 block text-[14px] leading-relaxed text-paper/70">{it.description}</span>
              </>
            );
            const cls = `relative block h-full rounded-card border border-paper/10 bg-paper/[0.04] p-6 backdrop-blur-sm transition-colors duration-500 hover:border-lure/50 md:p-7`;
            return (
              <li key={it.name} data-reveal style={{ ["--d" as string]: `${(i % 3) * 80}ms` }}>
                {href ? (
                  <a href={href} target="_blank" rel="noopener" className={cls} data-tilt="5" data-cursor="開啟">
                    {body}
                  </a>
                ) : (
                  <div className={cls} data-tilt="5">
                    {body}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        <div className="mt-12 flex flex-wrap gap-3">
          <Link href="/services/ai-systems" className="btn btn-primary" data-magnetic>
            了解 LURE AI 系統
          </Link>
        </div>
      </div>
    </section>
  );
}
