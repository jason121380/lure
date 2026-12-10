import Link from "next/link";
import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { kindMeta, pagePath, type PageData, type PageKind } from "@/content/data";
import { letter, pillarOf, processSteps, type Pillar } from "@/content/pillars";
import { faqLd } from "@/lib/jsonld";
import { plain } from "@/lib/plain";

const two = (i: number) => String(i + 1).padStart(2, "0");

/* ---------- 子頁首屏：索引＋階梯大標＋右側價值主張 ---------- */
export function PageHero({
  idx,
  title,
  lead,
  leadLabel = "概要",
  crumbs,
  children,
}: {
  idx: ReactNode;
  title: string;
  lead?: string;
  leadLabel?: string;
  crumbs?: { name: string; path: string }[];
  children?: ReactNode;
}) {
  const [main, sub] = title.split("｜").map((t) => plain(t));
  return (
    <section className="border-b border-line">
      {crumbs && (
        <div className="g12 pt-6">
          <div className="col-span-12">
            <Breadcrumbs items={crumbs} />
          </div>
        </div>
      )}
      <div className="g12 gap-y-9 pb-[clamp(56px,11vh,136px)] pt-[clamp(40px,9vh,112px)]">
        <div className="idx col-span-12 min-[861px]:col-span-2 min-[861px]:pt-4">{idx}</div>
        <h1 className="t-page stair col-span-12 min-[861px]:col-span-7" aria-label={[main, sub].filter(Boolean).join(" ")}>
          <span>
            <em>{main}</em>
          </span>
          {sub && (
            <span>
              <em className="mt-[0.5em] block text-[clamp(18px,1.7vw,26px)] leading-[1.75] tracking-[0.08em] text-stone">{sub}</em>
            </span>
          )}
        </h1>
        {(lead || children) && (
          <div className="fade-late col-span-12 self-end min-[861px]:col-span-3">
            <span className="bronze-rule draw-x" aria-hidden />
            <p className="mt-[18px] text-[13px] font-normal tracking-[0.2em] text-ink">{leadLabel}</p>
            {lead && <p className="mt-3.5 text-[15px] leading-[2] text-stone">{lead}</p>}
            {children}
          </div>
        )}
      </div>
    </section>
  );
}

export function Idx({ n, children }: { n?: string; children: ReactNode }) {
  return (
    <>
      <span className="dot" aria-hidden />
      {n && <span className="num">{n}</span>}
      <span>{children}</span>
    </>
  );
}

/* ---------- 區塊標題：左標籤＋右大標 ---------- */
export function SectionHead({
  lab,
  lines,
  id,
  note,
  className = "",
}: {
  lab: string;
  lines: string[];
  id?: string;
  note?: string;
  className?: string;
}) {
  return (
    <div className={`g12 gap-y-4 pb-[clamp(40px,7vh,80px)] pt-[clamp(64px,10vh,120px)] ${className}`}>
      <p className="lab rv col-span-12 min-[861px]:col-span-2 min-[861px]:pt-3">{lab}</p>
      <h2 id={id} className="t-h2 rv col-span-12 min-[861px]:col-span-7 min-[861px]:col-start-3">
        {lines.map((l, i) => (
          <span key={i} className="block">
            {l}
          </span>
        ))}
      </h2>
      {note && (
        <p className="t-body rv col-span-12 self-end min-[861px]:col-span-3" style={{ ["--d" as string]: "120ms" }}>
          {note}
        </p>
      )}
    </div>
  );
}

/* ---------- 首頁 支柱建築表 ---------- */
export function PillarRows({ pillars, pages }: { pillars: Pillar[]; pages: PageData[] }) {
  return (
    <div className="rows">
      {pillars.map((pl) => {
        const list = pages.filter((p) => p.kind === pl.kind);
        return (
          <article key={pl.kind} className="row g12 rv" aria-labelledby={`pillar-${pl.kind}`}>
            <div className="big-n col-span-12 min-[861px]:col-span-2">{pl.n}</div>
            <h3 id={`pillar-${pl.kind}`} className="t-h3 col-span-12 min-[861px]:col-span-3">
              <Link href={kindMeta[pl.kind].base} className="hover-ar inline-flex items-baseline gap-4">
                {pl.title}
                <span className="ar text-[18px]" aria-hidden>
                  →
                </span>
              </Link>
              <small className="t-en mt-1.5">{pl.en}</small>
            </h3>
            <p className="t-body col-span-12 min-[861px]:col-span-3">{pl.thesis}</p>
            <ul className="spec col-span-12 min-[861px]:col-span-4">
              {list.map((p, i) => (
                <li key={p.slug}>
                  <Link href={pagePath(p)} className="spec-row">
                    <span>
                      {p.name}
                      {p.kind === "tool" && <span className="ml-2 text-stone">{p.tagline}</span>}
                    </span>
                    <span className="letter">{letter(i)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </article>
        );
      })}
    </div>
  );
}

/* ---------- 總覽頁 每一項服務一列 ---------- */
export function PageRows({ pages }: { pages: PageData[] }) {
  return (
    <div className="rows">
      {pages.map((p, i) => (
        <article key={p.slug} className="row g12 rv" aria-labelledby={`p-${p.slug}`}>
          <div className="big-n col-span-12 min-[861px]:col-span-2">{two(i)}</div>
          <div className="col-span-12 min-[861px]:col-span-3">
            <h2 id={`p-${p.slug}`} className="t-h3">
              <Link href={pagePath(p)} className="hover-ar inline-flex items-baseline gap-4">
                {p.name}
                <span className="ar text-[18px]" aria-hidden>
                  →
                </span>
              </Link>
            </h2>
            <p className="mt-2 text-[14px] tracking-[0.08em] text-stone">{p.tagline}</p>
          </div>
          <p className="t-body col-span-12 min-[861px]:col-span-3">{p.summary}</p>
          <ul className="spec col-span-12 min-[861px]:col-span-4">
            {p.items.map((it, j) => (
              <li key={it.name}>
                <span className="spec-row">
                  <span>{it.name}</span>
                  <span className="letter">{letter(j)}</span>
                </span>
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}

/* ---------- 詳細頁 服務內容逐列 ---------- */
export function ItemRows({ items }: { items: PageData["items"] }) {
  return (
    <div className="rows">
      {items.map((it, i) => (
        <div key={it.name} className="row g12 rv">
          <div className="num col-span-12 text-[clamp(28px,2.6vw,40px)] leading-none min-[861px]:col-span-2">{two(i)}</div>
          <h3 className="t-h4 col-span-12 min-[861px]:col-span-4 min-[861px]:col-start-3">
            {it.href ? (
              <a href={it.href} target="_blank" rel="noopener" className="hover-ar inline-flex items-baseline gap-3">
                {it.name}
                <span className="ar text-[16px]" aria-hidden>
                  ↗
                </span>
              </a>
            ) : (
              it.name
            )}
          </h3>
          <p className="t-body col-span-12 min-[861px]:col-span-5 min-[861px]:col-start-8">{it.description}</p>
        </div>
      ))}
    </div>
  );
}

/* ---------- 理念段落：兩欄 上方細線 ---------- */
export function Principles({ items }: { items: { heading: string; body: string }[] }) {
  return (
    <div className="g12 gap-y-10">
      {items.map((s, i) => (
        <div
          key={s.heading}
          className={`rv col-span-12 border-t border-line pt-7 ${items.length > 1 ? "min-[861px]:col-span-5" : "min-[861px]:col-span-7"} ${
            i % 2 === 1 ? "min-[861px]:col-start-8" : "min-[861px]:col-start-3"
          }`}
          style={{ ["--d" as string]: `${i * 120}ms` }}
        >
          <span className="num text-[15px] tracking-[0.12em] text-bronze">{two(i)}</span>
          <h3 className="t-h4 mt-3">{s.heading}</h3>
          <p className="t-body mt-3">{s.body}</p>
        </div>
      ))}
    </div>
  );
}

/* ---------- 合作流程 ---------- */
export function Steps() {
  return (
    <div className="wrap">
      <ol className="steps">
        {processSteps.map((s, i) => (
          <li key={s.n} className="step rv" style={{ ["--d" as string]: `${i * 100}ms` }}>
            <span className="n">{s.n}</span>
            <span className="rule" aria-hidden />
            <h3 className="t-h4">
              {s.t}
              <small className="t-en mt-1 text-[13px]">{s.en}</small>
            </h3>
            <p className="t-body mt-3">{s.d}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---------- 常見問題 ---------- */
export function Faq({ faqs, lab = "問答", lines = ["常見問題"], id = "faq-h" }: { faqs: { q: string; a: string }[]; lab?: string; lines?: string[]; id?: string }) {
  if (!faqs.length) return null;
  return (
    <section className="border-t border-line" aria-labelledby={id}>
      <JsonLd data={faqLd(faqs)} />
      <div className="g12 gap-y-8 py-[clamp(64px,10vh,120px)]">
        <div className="col-span-12 min-[861px]:col-span-5">
          <p className="lab rv">{lab}</p>
          <h2 id={id} className="t-h2 rv mt-5">
            {lines.map((l, i) => (
              <span key={i} className="block">
                {l}
              </span>
            ))}
          </h2>
        </div>
        <div className="rv col-span-12 border-t border-line min-[861px]:col-span-6 min-[861px]:col-start-7">
          {faqs.map((f) => (
            <details key={f.q} className="faq group">
              <summary>
                <h3 className="text-[16px] font-normal leading-[1.8] tracking-[0.06em]">{f.q}</h3>
                <span className="plus" aria-hidden />
              </summary>
              <p className="t-body pb-6 pr-10">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- 精簡預約諮詢 ---------- */
export function Consult({ lineUrl, tone = "paper" }: { lineUrl: string; tone?: "paper" | "sand" }) {
  return (
    <section className={`border-t border-line ${tone === "sand" ? "bg-sand-sec" : ""}`} aria-labelledby="consult-h">
      <div className="g12 gap-y-8 py-[clamp(72px,12vh,144px)]">
        <p className="lab rv col-span-12 min-[861px]:col-span-2 min-[861px]:pt-3">預約</p>
        <div className="col-span-12 min-[861px]:col-span-6 min-[861px]:col-start-3">
          <h2 id="consult-h" className="t-h2 rv">
            <span className="block">從一次安靜的對話</span>
            <span className="block">開始</span>
          </h2>
          <p className="t-body rv mt-6 max-w-[30em]">說說門店現在的節奏與想調整的地方 顧問會先協助整理 再一起決定從哪一層開始</p>
        </div>
        <div className="rv col-span-12 flex flex-col items-start gap-2 self-end min-[861px]:col-span-3 min-[861px]:col-start-10">
          <a href={lineUrl} target="_blank" rel="noopener" className="line-link line-link-lg">
            LINE 預約諮詢
            <i aria-hidden />
          </a>
          <Link href="/contact" className="line-link line-link-lg">
            填寫諮詢表單
            <i aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ---------- 其他頁面連結列 ---------- */
export function LinkRows({ pages, lab, title, id }: { pages: PageData[]; lab: string; title: string; id: string }) {
  if (!pages.length) return null;
  return (
    <section className="border-t border-line" aria-labelledby={id}>
      <div className="g12 gap-y-8 py-[clamp(64px,10vh,120px)]">
        <div className="col-span-12 min-[861px]:col-span-5">
          <p className="lab rv">{lab}</p>
          <h2 id={id} className="t-h2 rv mt-5">
            {title}
          </h2>
        </div>
        <ul className="link-rows rv col-span-12 min-[861px]:col-span-6 min-[861px]:col-start-7">
          {pages.map((p, i) => (
            <li key={p.slug}>
              <Link href={pagePath(p)} className="link-row">
                <span className="num text-[16px] text-stone">{two(i)}</span>
                <span>
                  <span className="f-serif text-[20px] tracking-[0.08em]">{p.name}</span>
                  <span className="ml-3 text-[13px] tracking-[0.06em] text-stone">{p.tagline}</span>
                </span>
                <span className="ar" aria-hidden>
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export const pillarLabel = (kind: PageKind) => {
  const pl = pillarOf(kind);
  return { n: pl.n, title: pl.title, en: pl.en };
};
