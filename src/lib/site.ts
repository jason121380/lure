import type { Metadata } from "next";
import { plain } from "./plain";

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
  // 標題與描述不用標點：「｜」等一律換成空白（Jason 第十二點）
  const title = plain(opts.title);
  const description = plain(opts.description);
  const fullTitle = opts.absoluteTitle ? title : `${title} ${SITE_NAME}`;
  return {
    title: opts.absoluteTitle ? { absolute: title } : title,
    description,
    keywords: opts.keywords,
    alternates: { canonical: url, languages: { "zh-Hant-TW": url, "x-default": url } },
    openGraph: {
      type: "website",
      locale: "zh_TW",
      url,
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "LURE 吸引力 Meta Business Partner 與 Google Partner" }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [OG_IMAGE],
    },
    robots: opts.noindex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export const mainNav = [
  { href: "/services", label: "代操服務" },
  { href: "/ai-tools", label: "AI 工具" },
  { href: "/courses", label: "課程" },
  { href: "/cases", label: "實績" },
  { href: "/about", label: "關於" },
];
