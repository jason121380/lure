import Link from "next/link";

export function CtaBand({ lineUrl, title = "想知道你的店適合哪一種做法？", body = "告訴我們店型、人力與目前的狀況，LURE 吸引力的顧問會給你一份具體建議。" }: { lineUrl: string; title?: string; body?: string }) {
  return (
    <section className="shell">
      <div className="mesh-dark grain relative isolate overflow-hidden rounded-panel px-6 py-16 text-paper shadow-drama md:px-16 md:py-24">
        <div className="grid items-end gap-10 md:grid-cols-12">
          <div className="md:col-span-8">
            <h2 className="t-h2" data-reveal="mask">{title}</h2>
            <p className="t-lead mt-5 max-w-xl text-paper/75">{body}</p>
          </div>
          <div className="flex flex-wrap gap-3 md:col-span-4 md:justify-end">
            <a href={lineUrl} target="_blank" rel="noopener" className="btn btn-primary" data-magnetic>
              加 LINE 免費諮詢
            </a>
            <Link href="/contact" className="btn btn-ghost text-paper">
              填寫諮詢表單
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
