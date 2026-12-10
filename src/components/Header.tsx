"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { mainNav } from "@/lib/site";

/**
 * 建築頁首：左 LURE 字標 中導覽 右「預約諮詢」細線連結。
 * 手機改為「選單」按鈕＋全螢幕石灰紙面板，每列至少 64px 高，好點好讀。
 */
export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="site-header">
      <div className="g12">
        <Link href="/" className="wordmark col-span-6 inline-flex min-h-11 items-center text-[21px] md:col-span-3 md:text-[24px]" aria-label="LURE 吸引力 首頁">
          LURE
        </Link>

        <nav aria-label="主要導覽" className="col-span-6 hidden items-center gap-[clamp(20px,2.6vw,44px)] min-[861px]:col-start-5 min-[861px]:flex min-[861px]:col-span-6">
          {mainNav.map((n) => (
            <Link key={n.href} href={n.href} className="nav-link" aria-current={isActive(n.href) ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="col-span-6 flex items-center justify-end gap-6 min-[861px]:col-span-2">
          <Link href="/contact" className="line-link hidden min-[861px]:inline-flex" aria-current={isActive("/contact") ? "page" : undefined}>
            預約諮詢
            <i aria-hidden />
          </Link>
          <button
            type="button"
            className="menu-btn min-[861px]:hidden"
            aria-expanded={open}
            aria-controls="menu-panel"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "關閉" : "選單"}
            <span className="bars" aria-hidden />
          </button>
        </div>
      </div>

      <div id="menu-panel" className="menu-panel min-[861px]:hidden" data-open={open ? "" : undefined} aria-hidden={!open} inert={!open}>
        <nav aria-label="手機導覽">
          {mainNav.map((n, i) => (
            <Link key={n.href} href={n.href} className="menu-item hover-ar" aria-current={isActive(n.href) ? "page" : undefined}>
              <span className="num text-[15px] text-stone">0{i + 1}</span>
              <span className="f-serif text-[24px] tracking-[0.1em]">{n.label}</span>
              <span className="ar" aria-hidden>
                →
              </span>
            </Link>
          ))}
          <Link href="/contact" className="menu-item hover-ar">
            <span className="num text-[15px] text-stone">0{mainNav.length + 1}</span>
            <span className="f-serif text-[24px] tracking-[0.1em]">預約諮詢</span>
            <span className="ar" aria-hidden>
              →
            </span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
