"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { mainNav } from "@/lib/site";
import { Logo } from "./Logo";

export function Header({ lineUrl }: { lineUrl: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="site-header" data-scrolled={scrolled || open ? "" : undefined}>
      <div className="container-x flex h-[72px] items-center justify-between gap-6 md:h-[80px]">
        <Link href="/" className="shrink-0 py-2" aria-label="LURE 吸引力 首頁">
          <Logo className="h-[22px] w-auto md:h-[25px]" />
        </Link>

        <nav aria-label="主選單" className="hidden items-center gap-1 md:flex">
          {mainNav.map((n) => {
            const active = pathname === n.href || pathname?.startsWith(`${n.href}/`);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={`relative px-4 py-2 text-[15px] font-medium transition-colors duration-250 ${
                  active ? "text-ink" : "text-muted hover:text-ink"
                }`}
              >
                {n.label}
                {active && (
                  <span aria-hidden className="absolute inset-x-4 bottom-0.5 h-[2px] bg-lure" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <a
            href={lineUrl}
            target="_blank"
            rel="noopener"
            className="btn btn-lure btn-sm"
            data-magnetic="0.16"
          >
            預約免費諮詢
          </a>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full border border-line bg-white text-ink md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "關閉選單" : "開啟選單"}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative block h-3 w-[18px]">
              <span
                className={`absolute left-0 h-[1.5px] w-full bg-ink transition-transform duration-300 ${
                  open ? "top-[5px] rotate-45" : "top-0"
                }`}
              />
              <span
                className={`absolute left-0 h-[1.5px] w-full bg-ink transition-transform duration-300 ${
                  open ? "top-[5px] -rotate-45" : "top-[10px]"
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {/* 行動版全寬選單抽屜 */}
      <div
        id="mobile-nav"
        className={`border-b border-line bg-white transition-[opacity,transform,visibility] duration-300 md:hidden ${
          open ? "visible translate-y-0 opacity-100" : "pointer-events-none invisible -translate-y-2 opacity-0"
        }`}
        style={{ display: open ? "block" : "none" }}
      >
        <nav aria-label="行動版選單" className="container-x pb-8 pt-2">
          <ul className="divide-y divide-line">
            {[...mainNav, { href: "/contact", label: "聯絡我們" }].map((n, idx) => {
              const active = pathname === n.href || pathname?.startsWith(`${n.href}/`);
              return (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    className={`flex items-center justify-between py-4 text-[18px] font-bold ${
                      active ? "text-lure" : "text-ink"
                    }`}
                  >
                    <span className="flex items-baseline gap-3">
                      <span className="text-[12px] font-semibold tabular-nums text-muted">0{idx + 1}</span>
                      {n.label}
                    </span>
                    <ArrowUpRight aria-hidden className="h-4 w-4 text-muted" strokeWidth={1.8} />
                  </Link>
                </li>
              );
            })}
          </ul>
          <a href={lineUrl} target="_blank" rel="noopener" className="btn btn-lure mt-6 w-full">
            LINE 預約免費諮詢
          </a>
        </nav>
      </div>
    </header>
  );
}
