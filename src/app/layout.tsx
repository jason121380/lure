import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Noto_Sans_TC, Noto_Serif_TC } from "next/font/google";
import Script from "next/script";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

/**
 * 方向 A 清水模暖石灰的字體配對：
 * - Noto Serif TC：建築展示大標（實際使用 400 500）
 * - Noto Sans TC：內文與導覽（實際使用 300 400 500）
 * - Cormorant Garamond：等高數字 01 02 03 與 LURE 字標（實際使用 400 500，搭配 lnum）
 * 三者皆載入可變字重，一份字檔涵蓋上述所有字重，不會退回合成粗體。
 */
const serif = Noto_Serif_TC({
  weight: "variable",
  display: "swap",
  preload: false,
  variable: "--font-serif-tc",
});

const sans = Noto_Sans_TC({
  weight: "variable",
  display: "swap",
  preload: false,
  variable: "--font-sans-tc",
});

const num = Cormorant_Garamond({
  weight: "variable",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-num",
});

export const revalidate = 300;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "LURE 吸引力",
  title: { default: "LURE 吸引力 廣告代操 lure ai 工具與行銷課程", template: "%s LURE 吸引力" },
  authors: [{ name: "吸引力科技有限公司" }],
  creator: "LURE 吸引力",
  publisher: "吸引力科技有限公司",
  formatDetection: { telephone: true, address: false, email: false },
  icons: {
    icon: [
      { url: "/favicon/favicon.ico", sizes: "any" },
      { url: "/favicon/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon/favicon-96x96.png", sizes: "96x96", type: "image/png" },
    ],
    apple: "/favicon/apple-touch-icon.png",
  },
  manifest: "/favicon/site.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#f4f1ec",
  width: "device-width",
  initialScale: 1,
};

// 在第一次繪製前決定是否啟用動態（尊重 prefers-reduced-motion）
const motionFlag = `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID ?? "G-E85LBBXENY";

  return (
    <html lang="zh-Hant-TW" className={`${serif.variable} ${sans.variable} ${num.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionFlag }} />
      </head>
      <body>
        {children}
        {gaId && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
            <Script id="ga" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
