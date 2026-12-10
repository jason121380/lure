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

/** 文字裡的 {{待填:…}} 佔位以低調建築標記顯示 */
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

/** 內頁頂部：非對稱精簡編輯架構＋寬字距粗體橘色大標 */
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
    <section className="hero-velvet hero-velvet-soft bg-velvet relative overflow-hidden border-b border-line">
      <Bubbles variant="ambient" />
      <div className="container-x relative z-10 pb-14 pt-28 md:pb-20 md:pt-36">
        {children && <div className="mb-7">{children}</div>}
        <div className={`grid gap-10 ${aside ? "lg:grid-cols-[1.2fr_1fr] lg:items-start lg:gap-16" : ""}`}>
          <div className="min-w-0">
            <div className="rise flex items-center gap-3" style={{ ["--d" as string]: "0ms" }}>
              {icon && <DuoIcon icon={icon} size="sm" />}
              <p className="text-[13px] font-bold tracking-[0.06em] text-muted">{tag}</p>
            </div>
            {ask && <Ask className="rise mt-5">{ask}</Ask>}
            <h1 className={`t-h1 ${ask ? "mt-3.5" : "mt-5"} max-w-[18em]`} aria-label={plain(h1)}>
              <SplitLine delay={40}>{main}</SplitLine>
              {sub && (
                <SplitLine delay={120} className="mt-3 text-[0.58em] font-extrabold leading-[1.35] tracking-[0.08em]">
                  {sub}
                </SplitLine>
              )}
            </h1>
            <p className="t-lead rise mt-5 max-w-[34em]" style={{ ["--d" as string]: "180ms" }}>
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

/** 區段大標：支援捲動遮罩揭露（[data-reveal="mask"]）＋寬字距 */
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
    <div className="grid items-end gap-5 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
      <div className="min-w-0">
        {ask && (
          <div data-reveal="left">
            <Ask className="mb-3.5">{ask}</Ask>
          </div>
        )}
        <h2 id={id} className="t-h2" data-reveal="mask">
          {lines ? (
            <>
              <span className="mask-line">
                <span className="mask-inner" style={{ ["--ld" as string]: "0ms" }}>
                  {lines[0]}
                </span>
              </span>
              <span className="mask-line">
                <span className="mask-inner" style={{ ["--ld" as string]: "110ms" }}>
                  {lines[1]}
                </span>
              </span>
            </>
          ) : (
            <span className="mask-line">
              <span className="mask-inner">{title}</span>
            </span>
          )}
        </h2>
      </div>
      {lead && (
        <p
          data-reveal
          className={`max-w-[30em] text-[15px] leading-relaxed tracking-[0.03em] lg:justify-self-end ${
            dark ? "text-on-dark-muted" : "text-muted"
          }`}
        >
          {lead}
        </p>
      )}
    </div>
  );
}

export function FaqList({
  faqs,
  title,
  ask = "開始之前 還有疑問嗎",
}: {
  faqs: { q: string; a: string }[];
  title?: string;
  ask?: string;
}) {
  if (!faqs.length) return null;
  title ??= "開始前 常見問題";
  const faqParts = title.split(/\s+(?=你可能想問|常見問題)/);
  const faqLines: [string, string] | null =
    faqParts.length === 2 ? [faqParts[0], faqParts[1]] : null;

  return (
    <section className="container-x py-16 md:py-24" aria-labelledby="faq-h">
      <JsonLd data={faqLd(faqs)} />
      <div className="grid gap-10 lg:grid-cols-[1.05fr_1.4fr] lg:items-start lg:gap-16">
        <div className="lg:sticky lg:top-28" data-reveal>
          <Ask className="mb-3.5">{ask}</Ask>
          <h2 id="faq-h" className="t-h2" data-reveal="mask">
            {faqLines ? (
              <>
                <span className="mask-line">
                  <span className="mask-inner">{faqLines[0]}</span>
                </span>
                <span className="mask-line">
                  <span className="mask-inner" style={{ ["--ld" as string]: "100ms" }}>
                    {faqLines[1]}
                  </span>
                </span>
              </>
            ) : (
              <span className="mask-line">
                <span className="mask-inner">{title}</span>
              </span>
            )}
          </h2>
          <p className="mt-4 text-[14px] text-muted">
            還有其他問題{" "}
            <Link href="/contact" className="font-semibold text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-ink">
              留下訊息
            </Link>{" "}
            顧問會回覆你
          </p>
        </div>
        <div data-reveal>
          {faqs.map((f) => (
            <details key={f.q} className="faq">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[16px] font-bold tracking-[0.05em] text-ink transition-colors hover:text-lure md:text-[17px]">
                <h3>{f.q}</h3>
                <span
                  aria-hidden
                  className="faq-plus grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line text-lg leading-none text-ink"
                >
                  +
                </span>
              </summary>
              <p className="pb-6 pr-10 text-[15px] leading-relaxed text-body">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CtaCard({
  lineUrl,
  ask = "不確定先改哪一塊嗎",
  title = "先聊聊你現在卡關的事 我們幫你找出第一步",
  lead = "加 LINE 或填寫表單 顧問免費幫你盤點現況",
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
    <section className="container-x pb-16 pt-4 md:pb-24">
      <div
        className="surface-dark relative overflow-hidden rounded-[24px] bg-obsidian px-7 py-14 text-white md:rounded-[28px] md:px-16 md:py-20"
        data-reveal="scale"
      >
        <Bubbles variant="dark" />
        <div className="relative z-10 grid items-end gap-8 lg:grid-cols-[1.45fr_auto] lg:gap-16">
          <div className="min-w-0">
            <Ask className="mb-4">{ask}</Ask>
            <h2 className="t-h2" data-reveal="mask">
              {ctaLines ? (
                <>
                  <span className="mask-line">
                    <span className="mask-inner">{ctaLines[0]}</span>
                  </span>
                  <span className="mask-line">
                    <span className="mask-inner" style={{ ["--ld" as string]: "100ms" }}>
                      {ctaLines[1]}
                    </span>
                  </span>
                </>
              ) : (
                <span className="mask-line">
                  <span className="mask-inner">{title}</span>
                </span>
              )}
            </h2>
            <p className="mt-4 max-w-[30em] text-[15px] text-on-dark-muted">{lead}</p>
          </div>
          <div className="btn-row flex flex-wrap gap-3 lg:justify-end">
            <a href={lineUrl} target="_blank" rel="noopener" className="btn btn-lure" data-magnetic="0.22">
              LINE 免費諮詢
            </a>
            <Link href="/contact" className="btn btn-dark-outline">
              填寫表單
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
