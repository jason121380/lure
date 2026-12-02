import Link from "next/link";
import type { SiteContent } from "@/lib/content";
import { Logo } from "./Logo";

export function Footer({ content }: { content: SiteContent }) {
  const { brand, servicePages } = content;
  return (
    <footer className="relative mt-24 bg-graphite text-paper/80">
      <div className="h-px w-full bg-paper/10" />
      <div className="shell grid gap-14 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-5">
          <Logo light className="h-9 w-auto" />
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-paper/70">
            LURE 吸引力是吸引力科技有限公司的品牌，專注美業 AI 數位行銷：Meta／Google 廣告投放、社群經營、設計師一頁式網站與 lure ai 自研系統。
          </p>
          <p className="mt-6 flex flex-wrap gap-2 text-xs text-paper/60">
            {brand.partners.map((p) => (
              <span key={p} className="rounded-chip border border-paper/15 px-2.5 py-1">
                {p}
              </span>
            ))}
          </p>
        </div>
        <nav aria-label="服務" className="md:col-span-3">
          <h2 className="text-sm text-paper/50">服務</h2>
          <ul className="mt-4 space-y-2.5 text-[15px]">
            {servicePages.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`} className="link-u hover:text-paper">
                  {s.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/incubator" className="link-u hover:text-paper">
                美業創業孵化器
              </Link>
            </li>
            <li>
              <a href="https://landing.lure.com.tw/" rel="noopener" className="link-u hover:text-paper">
                設計師一頁式網站方案
              </a>
            </li>
          </ul>
        </nav>
        <div className="md:col-span-4">
          <h2 className="text-sm text-paper/50">聯絡 LURE 吸引力</h2>
          <address className="mt-4 space-y-2.5 text-[15px] not-italic">
            <p>{brand.address.full}</p>
            <p>
              <a href={`tel:${brand.phone.replace(/-/g, "")}`} className="link-u hover:text-paper">
                {brand.phone}
              </a>
            </p>
            <p>{brand.hours.label}</p>
            <p>統一編號 {brand.taxId}</p>
          </address>
          <div className="mt-6 flex gap-3">
            <a href={brand.lineUrl} target="_blank" rel="noopener" className="btn btn-primary !min-h-11 text-sm">
              LINE 諮詢
            </a>
            <a href={brand.instagram} target="_blank" rel="noopener" className="btn btn-ghost !min-h-11 text-sm text-paper/90">
              Instagram
            </a>
          </div>
        </div>
      </div>
      <div className="shell flex flex-col gap-3 border-t border-paper/10 py-6 text-xs text-paper/50 sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} {brand.legalName} LURE 吸引力</p>
        <ul className="flex gap-5">
          <li>
            <Link href="/about" className="hover:text-paper">關於我們</Link>
          </li>
          <li>
            <Link href="/contact" className="hover:text-paper">聯絡我們</Link>
          </li>
          <li>
            <Link href="/privacy" className="hover:text-paper">隱私權政策</Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
