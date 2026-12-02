"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { mainNav } from "@/lib/site";
import { Logo } from "./Logo";

export function Header({ lineUrl }: { lineUrl: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:pt-5">
      <div
        className={`pill-nav mx-auto flex h-[60px] max-w-[880px] items-center justify-between gap-4 rounded-full pl-5 pr-2 transition-[box-shadow,transform] duration-700 ${
          scrolled ? "shadow-[0_10px_30px_rgb(255_107_44/0.10)]" : ""
        }`}
      >
        <Link href="/" className="shrink-0" aria-label="LURE 吸引力 首頁">
          <Logo className="h-7 w-auto" />
        </Link>
        <nav aria-label="主選單" className="hidden items-center gap-1 md:flex">
          {mainNav.map((n) => {
            const active = pathname?.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-[15px] transition-colors duration-500 ${
                  active ? "bg-chip text-ink" : "text-body hover:bg-chip hover:text-ink"
                }`}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <a href={lineUrl} target="_blank" rel="noopener" className="btn btn-ink !min-h-11 !px-5 text-sm" data-magnetic="0.15">
            免費諮詢
          </a>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full border border-line bg-white md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "關閉選單" : "開啟選單"}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative block h-3 w-[18px]">
              <span className={`absolute left-0 h-[1.5px] w-full rounded bg-ink transition-transform duration-500 ${open ? "top-[5px] rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-[1.5px] w-full rounded bg-ink transition-transform duration-500 ${open ? "top-[5px] -rotate-45" : "top-[10px]"}`} />
            </span>
          </button>
        </div>
      </div>
      <div
        id="mobile-nav"
        className={`card mx-auto mt-2 max-w-[880px] overflow-hidden !rounded-[28px] transition-[opacity,transform,visibility] duration-500 md:hidden ${
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"
        }`}
      >
        <nav aria-label="行動版選單" className="p-3">
          <ul>
            {[...mainNav, { href: "/contact", label: "聯絡我們" }].map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="flex items-center justify-between rounded-[20px] px-4 py-3.5 text-lg font-medium active:bg-chip">
                  {n.label}
                  <span aria-hidden className="text-muted">›</span>
                </Link>
              </li>
            ))}
          </ul>
          <a href={lineUrl} target="_blank" rel="noopener" className="btn btn-lure mt-2 w-full">
            LINE 預約免費諮詢
          </a>
        </nav>
      </div>
    </header>
  );
}
