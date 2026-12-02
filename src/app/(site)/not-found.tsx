import Link from "next/link";

export default function NotFound() {
  return (
    <section className="shell py-32">
      <p className="t-num text-[8rem] text-silver">404</p>
      <h1 className="t-h2 mt-4">找不到這個頁面</h1>
      <p className="mt-4 text-stone">網址可能已經更新。可以從首頁或服務總覽重新開始。</p>
      <div className="mt-10 flex gap-3">
        <Link href="/" className="btn btn-primary">回到首頁</Link>
        <Link href="/services" className="btn btn-ghost">看服務總覽</Link>
      </div>
    </section>
  );
}
