import type { Metadata } from "next";
import SiteLayout from "./(site)/layout";
import SiteNotFound from "./(site)/not-found";

/**
 * 不存在的網址：用網站自己的 404（含導覽列與頁尾），
 * 不顯示 Next.js 預設的英文「404: This page could not be found.」
 */
export const metadata: Metadata = { title: "找不到這一頁", robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <SiteLayout>
      <SiteNotFound />
    </SiteLayout>
  );
}
