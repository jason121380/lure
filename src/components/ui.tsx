import Link from "next/link";
import { faqLd } from "@/lib/jsonld";
import { JsonLd } from "./JsonLd";
import { Split } from "./motion/Split";

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden className={`h-4 w-4 ${className}`}>
      <path d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** 內頁頂部：膠囊標籤＋H1＋導言（Mainline 左文右點列的版型） */
export function PageHead({
  tag,
  h1,
  lead,
  children,
  aside,
}: {
  tag: string;
  h1: string;
  lead: string;
  children?: React.ReactNode;
  aside?: React.ReactNode;
}) {
  return (
    <section className="container-x pb-16 pt-32 md:pb-24 md:pt-44">
      <div className={`grid gap-12 ${aside ? "lg:grid-cols-[1.25fr_1fr] lg:gap-16" : ""}`}>
        <div>
          {children}
          <p className="tag rise mt-6" style={{ ["--d" as string]: "0ms" }}>{tag}</p>
          <h1 className="t-h1 split-in mt-6 max-w-[16em] text-balance" aria-label={h1}>
            <span aria-hidden><Split text={h1} /></span>
          </h1>
          <p className="t-lead rise mt-6 max-w-[34em]" style={{ ["--d" as string]: "150ms" }}>{lead}</p>
        </div>
        {aside && (
          <div className="rise relative lg:pl-12" style={{ ["--d" as string]: "250ms" }}>
            <div className="dash-y dash-fade-y absolute inset-y-0 left-0 hidden lg:block" />
            {aside}
          </div>
        )}
      </div>
    </section>
  );
}

export function SectionHead({ title, lead, id }: { title: string; lead?: string; id?: string }) {
  return (
    <div className="grid items-end gap-4 lg:grid-cols-[1.5fr_1fr] lg:gap-12" data-reveal>
      <h2 id={id} className="t-h2 text-balance" data-split>{title}</h2>
      {lead && <p className="max-w-[30em] text-muted lg:justify-self-end">{lead}</p>}
    </div>
  );
}

export function FaqList({ faqs, title = "常見問題" }: { faqs: { q: string; a: string }[]; title?: string }) {
  if (!faqs.length) return null;
  return (
    <section className="container-x py-16 md:py-24" aria-labelledby="faq-h">
      <JsonLd data={faqLd(faqs)} />
      <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <div data-reveal>
          <h2 id="faq-h" className="t-h2" data-split>{title}</h2>
          <p className="mt-4 text-muted">
            還有其他問題？<Link href="/contact" className="text-lure-ink underline underline-offset-4">留下訊息</Link>，我們會回覆你。
          </p>
        </div>
        <div className="space-y-3" data-reveal>
          {faqs.map((f) => (
            <details key={f.q} className="faq card !rounded-[24px] px-6 py-1 md:px-7">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[17px] font-medium">
                <h3>{f.q}</h3>
                <span aria-hidden className="faq-plus grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line-strong text-lg leading-none">+</span>
              </summary>
              <p className="pb-6 pr-10 text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CtaCard({ lineUrl, title = "聊聊你的品牌，找出下一步", lead = "加入 LINE 或留下聯絡方式，顧問會在上班時間回覆你。諮詢不收費。" }: { lineUrl: string; title?: string; lead?: string }) {
  return (
    <section className="container-x pb-20 pt-8 md:pb-28">
      <div className="card beam relative overflow-hidden px-6 py-14 text-center md:px-16 md:py-20" data-reveal>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 -bottom-1/2 h-full [background:radial-gradient(50%_60%_at_50%_100%,#ffb27a88,transparent_70%)]" data-parallax="-0.2" />
        <h2 className="t-h2 relative mx-auto max-w-[16em]" data-split>{title}</h2>
        <p className="relative mx-auto mt-4 max-w-[32em] text-muted">{lead}</p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-3">
          <a href={lineUrl} target="_blank" rel="noopener" className="btn btn-lure" data-magnetic>
            LINE 預約諮詢
          </a>
          <Link href="/contact" className="btn btn-soft">
            填寫諮詢表單
          </Link>
        </div>
      </div>
    </section>
  );
}
