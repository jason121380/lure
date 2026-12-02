import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Noto_Sans_TC } from "next/font/google";
import Script from "next/script";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

// Google Fonts 已把 CJK 依 unicode-range 切成小片，next/font 自架後瀏覽器只下載用到的字
const noto = Noto_Sans_TC({
  // 可變字重：一組 unicode-range 切片涵蓋全部字重，CSS 與下載量都較小
  display: "swap",
  preload: false,
  variable: "--font-noto",
});
const instrument = Instrument_Serif({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-instrument",
});

export const revalidate = 300;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "LURE 吸引力",
  title: { default: "LURE 吸引力｜美業 AI 數位行銷、廣告投放與 lure ai 系統", template: "%s｜LURE 吸引力" },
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
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

// 在第一次繪製前決定是否啟用動態（尊重 prefers-reduced-motion）
const motionFlag = `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID ?? "G-E85LBBXENY";

  return (
    <html lang="zh-Hant-TW" className={`${noto.variable} ${instrument.variable}`} suppressHydrationWarning>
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
