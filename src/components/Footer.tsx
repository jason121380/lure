import Link from "next/link";
import { kindMeta, pagePath } from "@/content/data";
import { pillars } from "@/content/pillars";
import type { SiteContent } from "@/lib/content";

/** 建築頁尾：砂岩底 12 欄 細結構線分隔 */
export function Footer({ content }: { content: SiteContent }) {
  const { brand, pages } = content;
  const year = new Date().getFullYear();
  return (
    <footer className="bg-sand-sec border-t border-line">
      <div className="g12 gap-y-12 pb-12 pt-[clamp(56px,9vh,104px)]">
        <div className="col-span-12 lg:col-span-4">
          <Link href="/" className="wordmark inline-flex min-h-11 items-center text-[24px]" aria-label="LURE 吸引力 首頁">
            LURE
          </Link>
          <p className="mt-6 max-w-[22em] text-[14px] leading-[2] tracking-[0.06em] text-stone">
            {brand.name} {brand.slogan}
          </p>
        </div>

        {pillars.map((pl) => (
          <div key={pl.kind} className="col-span-6 md:col-span-4 lg:col-span-2">
            <h2 className="flex items-baseline gap-3 text-[13px] font-normal tracking-[0.14em] text-ink">
              <span className="num text-[15px] text-stone">{pl.n}</span>
              <Link href={kindMeta[pl.kind].base} className="u-link">
                {pl.title}
              </Link>
            </h2>
            <ul className="mt-4 space-y-1 text-[14px] tracking-[0.04em] text-stone">
              {pages
                .filter((p) => p.kind === pl.kind)
                .map((p) => (
                  <li key={p.slug}>
                    <Link href={pagePath(p)} className="inline-flex min-h-9 items-center transition-colors duration-300 hover:text-ink">
                      {p.name}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        ))}

        <div className="col-span-12 md:col-span-12 lg:col-span-2">
          <h2 className="text-[13px] font-normal tracking-[0.14em] text-ink">聯絡</h2>
          <address className="mt-4 space-y-2 text-[14px] not-italic leading-[1.9] tracking-[0.04em] text-stone">
            <p>{brand.address.full}</p>
            <p>
              <a href={`tel:${brand.phone.replace(/-/g, "")}`} className="num text-[16px] text-ink">
                {brand.phone}
              </a>
            </p>
            <p>{brand.hours.label}</p>
            <p className="flex flex-wrap gap-x-5">
              <a href={brand.lineUrl} target="_blank" rel="noopener" className="u-link inline-flex min-h-9 items-center text-ink">
                LINE
              </a>
              <a href={brand.instagram} target="_blank" rel="noopener" className="u-link inline-flex min-h-9 items-center text-ink">
                Instagram
              </a>
            </p>
          </address>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="g12 py-8 text-[12px] tracking-[0.14em] text-stone">
          <p className="col-span-12 md:col-span-7">
            {brand.name} {brand.legalName} 統一編號 <span className="num text-[14px]">{brand.taxId}</span>
          </p>
          <p className="col-span-12 mt-3 flex flex-wrap gap-x-6 md:col-span-5 md:mt-0 md:justify-end">
            <Link href="/cases" className="hover:text-ink">實績</Link>
            <Link href="/about" className="hover:text-ink">關於</Link>
            <Link href="/privacy" className="hover:text-ink">隱私權政策</Link>
            <span className="num text-[14px]">© {year} LURE</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
