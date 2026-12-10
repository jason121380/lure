import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { kindMeta, pagePath, type PageKind } from "@/content/data";
import type { SiteContent } from "@/lib/content";
import { Logo } from "./Logo";

export function Footer({ content }: { content: SiteContent }) {
  const { brand, pages } = content;
  const kinds: PageKind[] = ["service", "tool", "course"];

  return (
    <footer className="surface-dark bg-obsidian text-white">
      <div className="container-x pb-10 pt-16 md:pb-12 md:pt-24">
        <div className="grid gap-14 lg:grid-cols-[1.25fr_2fr] lg:gap-20">
          <div className="flex flex-col justify-between">
            <div>
              <Link href="/" aria-label="LURE 吸引力 首頁" className="inline-block">
                <Logo light className="h-7 w-auto" />
              </Link>
              <p className="mt-5 max-w-sm text-[14px] leading-relaxed text-on-dark-faint">
                LURE 吸引力 吸引力科技有限公司 專為美業解決客源 私訊 預約與店務痛點
              </p>
              {brand.partners.length > 0 && (
                <ul className="mt-6 flex flex-wrap gap-2" aria-label="合作夥伴">
                  {brand.partners.map((p) => (
                    <li
                      key={p}
                      className="rounded-full border border-obsidian-line bg-obsidian-soft px-3.5 py-1.5 text-[12px] font-medium text-on-dark-soft"
                    >
                      {p}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4">
            {kinds.map((k) => (
              <nav key={k} aria-label={kindMeta[k].label}>
                <h2 className="text-[13px] font-medium text-white">
                  <Link href={kindMeta[k].base} className="transition-colors hover:text-lure">
                    {kindMeta[k].label}
                  </Link>
                </h2>
                <ul className="mt-4 space-y-2.5 text-[14px] text-on-dark-faint">
                  {pages
                    .filter((p) => p.kind === k)
                    .map((p) => (
                      <li key={p.slug}>
                        <Link href={pagePath(p)} className="transition-colors hover:text-white">
                          {p.name}
                        </Link>
                      </li>
                    ))}
                </ul>
              </nav>
            ))}

            <div>
              <h2 className="text-[13px] font-medium text-white">聯絡資訊</h2>
              <address className="mt-4 space-y-2.5 text-[14px] not-italic text-on-dark-faint">
                <p className="leading-relaxed">{brand.address.full}</p>
                <p>
                  <a href={`tel:${brand.phone.replace(/-/g, "")}`} className="transition-colors hover:text-white">
                    {brand.phone}
                  </a>
                </p>
                <p>{brand.hours.label}</p>
                <p className="flex flex-wrap gap-4 pt-1">
                  <a
                    href={brand.lineUrl}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex items-center gap-1 text-white transition-colors hover:text-lure"
                  >
                    LINE <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                  </a>
                  <a
                    href={brand.instagram}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex items-center gap-1 text-white transition-colors hover:text-lure"
                  >
                    Instagram <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                  </a>
                </p>
              </address>
            </div>
          </div>
        </div>

        <div className="mt-16 border-t border-obsidian-line pt-8">
          <div className="flex flex-col gap-4 text-[13px] text-on-dark-faint sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} {brand.legalName} 統一編號 {brand.taxId}</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              <li>
                <Link href="/cases" className="transition-colors hover:text-white">服務實績</Link>
              </li>
              <li>
                <Link href="/about" className="transition-colors hover:text-white">關於 LURE</Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-white">聯絡我們</Link>
              </li>
              <li>
                <Link href="/privacy" className="transition-colors hover:text-white">隱私權政策</Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
