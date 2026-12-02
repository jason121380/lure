import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  trailingSlash: false,
  images: {
    formats: ["image/avif", "image/webp"],
    // 到 4K 寬度都有對應尺寸（高 DPR 螢幕）
    deviceSizes: [390, 640, 828, 1080, 1280, 1600, 1920, 2560, 3840],
    imageSizes: [64, 96, 128, 192, 256, 384],
    qualities: [70, 80, 90],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  async redirects() {
    return [
      // 舊靜態站網址 → 新網址（301 永久轉址，保留 SEO 權重）
      { source: "/index.html", destination: "/", statusCode: 301 },
      { source: "/index.htm", destination: "/", statusCode: 301 },
      { source: "/service-plans.html", destination: "/services", statusCode: 301 },
      { source: "/service-plans", destination: "/services", statusCode: 301 },
      { source: "/directory/index.html", destination: "/ai-tools", statusCode: 301 },
      // v3 架構調整：拿掉的頁面 → 最接近的新頁
      { source: "/pricing", destination: "/services", statusCode: 301 },
      { source: "/cases", destination: "/services", statusCode: 301 },
      { source: "/incubator", destination: "/courses", statusCode: 301 },
      { source: "/directory", destination: "/ai-tools", statusCode: 301 },
      { source: "/services/designer-website", destination: "/services/web", statusCode: 301 },
      { source: "/services/ai-systems", destination: "/ai-tools", statusCode: 301 },
      { source: "/services/consulting", destination: "/services", statusCode: 301 },
      { source: "/services/courses", destination: "/courses", statusCode: 301 },
      // 舊站資產（若被外部引用）
      { source: "/styles.css", destination: "/", statusCode: 301 },
      { source: "/script.js", destination: "/", statusCode: 301 },
      { source: "/announcement.js", destination: "/", statusCode: 301 },
    ];
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      {
        source: "/images/(.*)",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      { source: "/admin/(.*)", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/admin", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
