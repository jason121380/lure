import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-x pb-24 pt-36 md:pt-48">
      <p className="text-[6rem] font-black leading-none tracking-tight text-lure tabular-nums md:text-[9rem]">404</p>
      <h1 className="t-h2 mt-6">
        <span className="block">這一頁走丟了</span>
        <span className="block">換個入口看我們怎麼幫美業店家</span>
      </h1>
      <p className="mt-4 max-w-[30em] text-[16px] text-muted">
        網址可能已經更新 可以從首頁痛點導覽或下面入口重新開始
      </p>
      <div className="btn-row mt-10 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-lure">回到首頁</Link>
        <Link href="/services" className="btn btn-soft">代操服務</Link>
        <Link href="/ai-tools" className="btn btn-soft">AI 工具</Link>
        <Link href="/courses" className="btn btn-soft">課程</Link>
      </div>
    </section>
  );
}
