/**
 * 換頁轉場：僅站內換頁觸發（html.navd），首次載入不播放以保護 LCP。
 */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
