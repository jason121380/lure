import Link from "next/link";
import { kindMeta, pagePath, type PageKind } from "@/content/data";
import type { SiteContent } from "@/lib/content";
import { Logo } from "./Logo";

export function Footer({ content }: { content: SiteContent }) {
  const { brand, pages } = content;
  const kinds: PageKind[] = ["service", "tool", "course"];
  return (
    <footer className="px-3 pb-3 md:px-5 md:pb-5">
      <div className="card mx-auto max-w-[1240px] !bg-white/95 px-6 py-12 md:px-12 md:py-14">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_2fr]">
          <div>
            <Logo className="h-8 w-auto" />
            <p className="mt-5 max-w-sm text-[15px] text-muted">
              LURE 吸引力（吸引力科技有限公司）：廣告代操、lure ai 自研工具與實戰課程。
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {brand.partners.map((p) => (
                <li key={p} className="chip">{p}</li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {kinds.map((k) => (
              <nav key={k} aria-label={kindMeta[k].label}>
                <h2 className="text-sm font-medium text-ink">
                  <Link href={kindMeta[k].base} className="hover:text-lure-ink">{kindMeta[k].label}</Link>
                </h2>
                <ul className="mt-3 space-y-2 text-[14px] text-muted">
                  {pages
                    .filter((p) => p.kind === k)
                    .map((p) => (
                      <li key={p.slug}>
                        <Link href={pagePath(p)} className="hover:text-ink">{p.name}</Link>
                      </li>
                    ))}
                </ul>
              </nav>
            ))}
            <div>
              <h2 className="text-sm font-medium text-ink">聯絡</h2>
              <address className="mt-3 space-y-2 text-[14px] not-italic text-muted">
                <p>{brand.address.full}</p>
                <p>
                  <a href={`tel:${brand.phone.replace(/-/g, "")}`} className="hover:text-ink">{brand.phone}</a>
                </p>
                <p>{brand.hours.label}</p>
                <p className="flex gap-3">
                  <a href={brand.lineUrl} target="_blank" rel="noopener" className="hover:text-ink">LINE</a>
                  <a href={brand.instagram} target="_blank" rel="noopener" className="hover:text-ink">Instagram</a>
                </p>
              </address>
            </div>
          </div>
        </div>
        <div className="dash-x dash-fade-x mt-12" />
        <div className="mt-6 flex flex-col gap-3 text-[13px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {brand.legalName}｜統一編號 {brand.taxId}</p>
          <ul className="flex gap-5">
            <li><Link href="/cases" className="hover:text-ink">服務實績</Link></li>
            <li><Link href="/about" className="hover:text-ink">關於 LURE</Link></li>
            <li><Link href="/contact" className="hover:text-ink">聯絡我們</Link></li>
            <li><Link href="/privacy" className="hover:text-ink">隱私權政策</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
