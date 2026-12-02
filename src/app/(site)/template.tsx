/**
 * 換頁轉場：template 在每次換頁都會重新掛載，CSS 動畫跟著重播。
 * 只有在 html.navd（engine 在點站內連結時才加）且允許動態時播放，首次載入不播，保護 LCP。
 */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div aria-hidden className="page-wipe" />
      <div className="page-enter">{children}</div>
    </>
  );
}
