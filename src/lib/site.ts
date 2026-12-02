import type { Metadata } from "next";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://lure.com.tw").replace(/\/$/, "");
export const SITE_NAME = "LURE 吸引力";
export const OG_IMAGE = "/images/og-image.jpg";

export function absoluteUrl(path = "/") {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** 每頁獨立的 title / description / canonical / OG / Twitter */
export function pageMetadata(opts: {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  noindex?: boolean;
  keywords?: string[];
}): Metadata {
  const url = absoluteUrl(opts.path);
  const fullTitle = opts.absoluteTitle ? opts.title : `${opts.title}｜${SITE_NAME}`;
  return {
    title: opts.absoluteTitle ? { absolute: opts.title } : opts.title,
    description: opts.description,
    keywords: opts.keywords,
    alternates: { canonical: url, languages: { "zh-Hant-TW": url, "x-default": url } },
    openGraph: {
      type: "website",
      locale: "zh_TW",
      url,
      siteName: SITE_NAME,
      title: fullTitle,
      description: opts.description,
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "LURE 吸引力 Meta Business Partner 與 Google Partner" }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: opts.description,
      images: [OG_IMAGE],
    },
    robots: opts.noindex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export const mainNav = [
  { href: "/services", label: "服務" },
  { href: "/services/ai-systems", label: "LURE AI" },
  { href: "/cases", label: "成功案例" },
  { href: "/pricing", label: "方案價格" },
  { href: "/about", label: "關於 LURE" },
];

export function formatPrice(n: number) {
  return n.toLocaleString("zh-TW");
}
