import Link from "next/link";
import { faqLd } from "@/lib/jsonld";
import { JsonLd } from "./JsonLd";
import { Split } from "./motion/Split";
import { AskIcon, DuoIcon } from "./visual/Icons";
import { plain } from "@/lib/plain";
import type { LucideIcon } from "lucide-react";

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden className={`h-4 w-4 ${className}`}>
      <path d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** 文字裡的 {{待填:…}} 佔位以淺灰底標出，上線前一眼就找得到 */
export function Fill({ text }: { text: string }) {
  const parts = text.split(/(\{\{待填:[^}]*\}\})/);
  return (
    <>
      {parts.map((t, i) =>
        t.startsWith("{{待填:") ? (
          <span key={i} className="todo">
            {t}
          </span>
        ) : (
          t
        ),
      )}
    </>
  );
}

/** 反問痛點：每段開場的一句白話提問 */
export function Ask({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`ask ${className}`}>
      <AskIcon aria-hidden strokeWidth={2} />
      <span>{children}</span>
    </p>
  );
}

/** 內頁頂部：膠囊標籤＋反問＋H1＋導言（Mainline 左文右點列的版型） */
export function PageHead({
  tag,
  ask,
  icon,
  h1,
  lead,
  children,
  aside,
}: {
  tag: string;
  ask?: string;
  icon?: LucideIcon;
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
          <div className="rise mt-6 flex items-center gap-3" style={{ ["--d" as string]: "0ms" }}>
            {icon && <DuoIcon icon={icon} />}
            <p className="tag">{tag}</p>
          </div>
          {ask && <Ask className="rise mt-6">{ask}</Ask>}
          <h1 className={`t-h1 split-in ${ask ? "mt-3" : "mt-6"} max-w-[16em] text-balance`} aria-label={plain(h1)}>
            {(() => {
              // 「｜」只當主標與副標的切點，畫面上用換行與字級區隔，不顯示符號
              const [main, sub] = h1.split("｜").map((t) => plain(t));
              return (
                <span aria-hidden>
                  <span className="block"><Split text={main} /></span>
                  {sub && (
                    <span className="mt-3 block text-[0.56em] leading-[1.3] tracking-[-0.02em]">
                      <Split text={sub} from={[...main.replace(/\s+/g, "")].length} />
                    </span>
                  )}
                </span>
              );
            })()}
          </h1>
          <p className="t-lead rise mt-6 max-w-[34em]" style={{ ["--d" as string]: "150ms" }}><Fill text={lead} /></p>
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

export function SectionHead({ title, lead, id, ask }: { title: string; lead?: string; id?: string; ask?: string }) {
  return (
    <div className="grid items-end gap-4 lg:grid-cols-[1.5fr_1fr] lg:gap-12" data-reveal>
      <div>
        {ask && <Ask className="mb-3">{ask}</Ask>}
        <h2 id={id} className="t-h2 text-balance" data-split>{title}</h2>
      </div>
      {lead && <p className="max-w-[30em] text-muted lg:justify-self-end">{lead}</p>}
    </div>
  );
}

export function FaqList({ faqs, title, ask = "還有點猶豫 想先問清楚" }: { faqs: { q: string; a: string }[]; title?: string; ask?: string }) {
  if (!faqs.length) return null;
  title ??= `你可能想問的 ${faqs.length} 件事`;
  return (
    <section className="container-x py-16 md:py-24" aria-labelledby="faq-h">
      <JsonLd data={faqLd(faqs)} />
      <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <div data-reveal>
          <Ask className="mb-3">{ask}</Ask>
          <h2 id="faq-h" className="t-h2" data-split>{title}</h2>
          <p className="mt-4 text-muted">
            還有其他問題 <Link href="/contact" className="text-ink underline underline-offset-4">留下訊息</Link> 我們會回覆你 
          </p>
        </div>
        <div className="space-y-3" data-reveal>
          {faqs.map((f) => (
            <details key={f.q} className="faq card !rounded-[24px] px-6 py-1 md:px-7">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[17px] font-medium">
                <h3>{f.q}</h3>
                <span aria-hidden className="faq-plus grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line text-lg leading-none">+</span>
              </summary>
              <p className="pb-6 pr-10 text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CtaCard({
  lineUrl,
  ask = "想改變 卻不知道從哪一步開始",
  title = "2 種方式找到我們 聊聊品牌的下一步",
  lead = "加入 LINE 或留下聯絡方式 顧問會在上班時間回覆你 諮詢不收費",
}: {
  lineUrl: string;
  ask?: string;
  title?: string;
  lead?: string;
}) {
  return (
    <section className="container-x pb-20 pt-8 md:pb-28">
      <div className="card relative overflow-hidden px-6 py-14 text-center md:px-16 md:py-20" data-reveal>
        <Ask className="relative mb-3">{ask}</Ask>
        <h2 className="t-h2 relative mx-auto max-w-[16em]" data-split>{title}</h2>
        <p className="relative mx-auto mt-4 max-w-[32em] text-muted">{lead}</p>
        <div className="btn-row relative mt-8 flex flex-wrap justify-center gap-3">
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
