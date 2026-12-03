import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { faqLd } from "@/lib/jsonld";
import { plain } from "@/lib/plain";
import { JsonLd } from "./JsonLd";
import { Bubbles } from "./motion/Bubbles";
import { SplitLine } from "./motion/Split";
import { DuoIcon } from "./visual/Icons";

export function Arrow({ className = "" }: { className?: string }) {
  return <ArrowRight aria-hidden className={`h-4 w-4 shrink-0 ${className}`} strokeWidth={1.85} />;
}

/** 文字裡的 {{待填:…}} 佔位以低調建築標記顯示，上線前方便檢索替換 */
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
  return <p className={`ask ${className}`}>{children}</p>;
}

/** 內頁頂部：非對稱編輯架構（左欄痛點與粗體橘色大標，右欄細線條列重點） */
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
  const [main, sub] = h1.split("｜").map((t) => plain(t));

  return (
    <section className="relative overflow-hidden border-b border-line bg-white">
      <Bubbles variant="ambient" />
      <div className="container-x relative z-10 pb-16 pt-28 md:pb-24 md:pt-36">
        {children && <div className="mb-8">{children}</div>}
        <div className={`grid gap-12 ${aside ? "lg:grid-cols-[1.25fr_1fr] lg:items-start lg:gap-16" : ""}`}>
          <div className="min-w-0">
            <div className="rise flex items-center gap-3" style={{ ["--d" as string]: "0ms" }}>
              {icon && <DuoIcon icon={icon} size="sm" />}
              <p className="text-[13px] font-semibold text-muted">{tag}</p>
            </div>
            {ask && <Ask className="rise mt-6">{ask}</Ask>}
            <h1 className={`t-h1 ${ask ? "mt-3.5" : "mt-5"} max-w-[18em]`} aria-label={plain(h1)}>
              <SplitLine delay={40}>{main}</SplitLine>
              {sub && (
                <SplitLine delay={120} className="mt-3 text-[0.58em] font-extrabold leading-[1.28] tracking-[-0.02em]">
                  {sub}
                </SplitLine>
              )}
            </h1>
            <p className="t-lead rise mt-6 max-w-[38em]" style={{ ["--d" as string]: "180ms" }}>
              <Fill text={lead} />
            </p>
          </div>
          {aside && (
            <div
              className="rise relative min-w-0 border-t border-line pt-8 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0"
              style={{ ["--d" as string]: "220ms" }}
            >
              {aside}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function SectionHead({
  title,
  lines,
  lead,
  id,
  ask,
  dark = false,
}: {
  title: string;
  lines?: [string, string];
  lead?: string;
  id?: string;
  ask?: string;
  dark?: boolean;
}) {
  return (
    <div className="grid items-end gap-6 lg:grid-cols-[1.55fr_1fr] lg:gap-14" data-reveal>
      <div className="min-w-0">
        {ask && <Ask className="mb-3.5">{ask}</Ask>}
        <h2 id={id} className="t-h2">
          {lines ? (
            <>
              <span className="block">{lines[0]}</span>
              <span className="block">{lines[1]}</span>
            </>
          ) : (
            title
          )}
        </h2>
      </div>
      {lead && (
        <p className={`max-w-[32em] text-[16px] leading-relaxed lg:justify-self-end ${dark ? "text-[#b0b0b0]" : "text-muted"}`}>
          {lead}
        </p>
      )}
    </div>
  );
}

export function FaqList({
  faqs,
  title,
  ask = "開始之前 還有點猶豫嗎",
}: {
  faqs: { q: string; a: string }[];
  title?: string;
  ask?: string;
}) {
  if (!faqs.length) return null;
  title ??= "開始前 你可能想問的事";
  const faqParts = title.split(/\s+(?=你可能想問|常見問題)/);
  const faqLines: [string, string] | null =
    faqParts.length === 2 ? [faqParts[0], faqParts[1]] : null;

  return (
    <section className="container-x py-20 md:py-28" aria-labelledby="faq-h">
      <JsonLd data={faqLd(faqs)} />
      <div className="grid gap-12 lg:grid-cols-[1.08fr_1.35fr] lg:items-start lg:gap-16">
        <div className="lg:sticky lg:top-28" data-reveal>
          <Ask className="mb-3.5">{ask}</Ask>
          <h2 id="faq-h" className="t-h2">
            {faqLines ? (
              <>
                <span className="block">{faqLines[0]}</span>
                <span className="block">{faqLines[1]}</span>
              </>
            ) : (
              title
            )}
          </h2>
          <p className="mt-5 text-[15px] text-muted">
            還有其他問題{" "}
            <Link href="/contact" className="font-semibold text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-ink">
              留下訊息
            </Link>{" "}
            我們會回覆你
          </p>
        </div>
        <div data-reveal>
          {faqs.map((f) => (
            <details key={f.q} className="faq">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-[17px] font-bold text-ink transition-colors hover:text-lure md:text-[18px]">
                <h3>{f.q}</h3>
                <span
                  aria-hidden
                  className="faq-plus grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-lg leading-none text-ink"
                >
                  +
                </span>
              </summary>
              <p className="pb-7 pr-10 text-[15px] leading-relaxed text-body">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CtaCard({
  lineUrl,
  ask = "想改善現況 卻不確定該先解決哪一塊",
  title = "先聊聊你現在最卡關的事 我們幫你找出第一步",
  lead = "加入 LINE 或留下聯絡方式 顧問會先聽你的門店現況 再給對症建議 諮詢不收費",
}: {
  lineUrl: string;
  ask?: string;
  title?: string;
  lead?: string;
}) {
  const ctaParts = title.split(/\s+(?=我們幫你|聊聊)/);
  const ctaLines: [string, string] | null =
    ctaParts.length === 2 ? [ctaParts[0], ctaParts[1]] : null;

  return (
    <section className="container-x pb-20 pt-6 md:pb-28">
      <div
        className="surface-dark relative overflow-hidden rounded-[24px] bg-obsidian px-7 py-16 text-white md:rounded-[28px] md:px-16 md:py-24"
        data-reveal="scale"
      >
        <Bubbles variant="dark" />
        <div className="relative z-10 grid items-end gap-10 lg:grid-cols-[1.45fr_auto] lg:gap-16">
          <div className="min-w-0">
            <Ask className="mb-4">{ask}</Ask>
            <h2 className="t-h2">
              {ctaLines ? (
                <>
                  <span className="block">{ctaLines[0]}</span>
                  <span className="block">{ctaLines[1]}</span>
                </>
              ) : (
                title
              )}
            </h2>
            <p className="mt-5 max-w-[34em] text-[16px] leading-relaxed text-[#bdbdbd]">{lead}</p>
          </div>
          <div className="btn-row flex flex-wrap gap-3 lg:justify-end">
            <a href={lineUrl} target="_blank" rel="noopener" className="btn btn-lure" data-magnetic="0.2">
              LINE 預約諮詢
            </a>
            <Link href="/contact" className="btn btn-dark-outline">
              填寫諮詢表單
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
