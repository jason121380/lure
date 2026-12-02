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
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-50 transition-[background-color,box-shadow] duration-500 ${
        scrolled || open ? "bg-paper/85 shadow-[0_1px_0_var(--color-hairline)] backdrop-blur-xl" : "bg-paper"
      }`}
    >
      <div className="shell flex h-[var(--header-h)] items-center justify-between gap-6">
        <Link href="/" className="relative z-10 shrink-0" aria-label="LURE 吸引力 首頁">
          <Logo className="h-7 w-auto md:h-8" />
        </Link>
        <nav aria-label="主選單" className="hidden items-center gap-8 lg:flex">
          {mainNav.map((n) => {
            const active = n.href === "/" ? pathname === "/" : pathname?.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`link-u text-[15px] ${active ? "text-ink" : "text-stone hover:text-ink"}`}
                aria-current={active ? "page" : undefined}
              >
                {n.label}
              </Link>
            );
          })}
          <a href="https://landing.lure.com.tw/" className="link-u text-[15px] text-stone hover:text-ink" rel="noopener">
            設計師官網
          </a>
        </nav>
        <div className="flex items-center gap-2">
          <a href={lineUrl} target="_blank" rel="noopener" className="btn btn-primary hidden !min-h-10 !px-5 text-sm sm:inline-flex" data-magnetic>
            LINE 免費諮詢
          </a>
          <button
            type="button"
            className="relative z-10 grid h-11 w-11 place-items-center rounded-full border border-hairline lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "關閉選單" : "開啟選單"}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative block h-3 w-5">
              <span className={`absolute left-0 h-px w-5 bg-ink transition-transform duration-500 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-px w-5 bg-ink transition-transform duration-500 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
            </span>
          </button>
        </div>
      </div>
      <div
        id="mobile-nav"
        className={`fixed inset-x-0 bottom-0 top-[var(--header-h)] bg-paper transition-[opacity,visibility] duration-500 lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <nav aria-label="行動版選單" className="shell flex h-full flex-col justify-between pb-10 pt-6">
          <ul className="space-y-1">
            {[...mainNav, { href: "/contact", label: "聯絡我們" }].map((n, i) => (
              <li key={n.href} style={{ transitionDelay: open ? `${80 + i * 50}ms` : "0ms" }} className={`transition-[transform,opacity] duration-700 ${open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}>
                <Link href={n.href} className="block py-3 text-3xl font-medium tracking-tight">
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <a href="https://landing.lure.com.tw/" rel="noopener" className="block py-3 text-3xl font-medium tracking-tight">
                設計師官網
              </a>
            </li>
          </ul>
          <a href={lineUrl} target="_blank" rel="noopener" className="btn btn-primary w-full justify-center">
            LINE 免費諮詢
          </a>
        </nav>
      </div>
    </header>
  );
}
