import type { Metadata, Viewport } from "next";
import { Noto_Sans_TC, Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

// Latin 與數字用幾何現代字型，中文使用 Noto Sans TC（思源黑體）可變字重
// 兩者都明確載入可變字重（Noto 100–900、Jakarta 200–800），全站實際用到 300 400 500，不會退回合成粗體
const latin = Plus_Jakarta_Sans({
  weight: "variable",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-latin",
});

const noto = Noto_Sans_TC({
  weight: "variable",
  display: "swap",
  preload: false,
  variable: "--font-noto",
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
  themeColor: "#fff3e6",
  width: "device-width",
  initialScale: 1,
};

// 在第一次繪製前決定是否啟用動態（尊重 prefers-reduced-motion）
const motionFlag = `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID ?? "G-E85LBBXENY";

  return (
    <html lang="zh-Hant-TW" className={`${latin.variable} ${noto.variable}`} suppressHydrationWarning>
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
