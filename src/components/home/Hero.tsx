import Link from "next/link";
import type { Brand, HomeCopy, Stat } from "@/content/data";
import { HeroField } from "../motion/HeroField";

export function Hero({ home, stats, brand }: { home: HomeCopy; stats: Stat[]; brand: Brand }) {
  return (
    <section className="shell pt-3 md:pt-5" aria-labelledby="hero-title">
      <div className="relative">
        <div className="mesh-dark grain relative isolate min-h-[min(88svh,860px)] overflow-hidden rounded-panel text-paper shadow-drama">
          <HeroField />
          <div className="relative z-10 flex min-h-[min(88svh,860px)] flex-col justify-between px-6 pb-36 pt-8 md:px-14 md:pb-16 md:pt-12">
            <ul className="flex flex-wrap gap-2 text-[12px] text-paper/80" aria-label="官方認證">
              {brand.partners.map((p, i) => (
                <li key={p} className="hero-rise rounded-chip border border-paper/20 bg-paper/5 px-3 py-1.5 backdrop-blur" style={{ ["--d" as string]: `${200 + i * 80}ms` }}>
                  {p}
                </li>
              ))}
            </ul>
            <div className="max-w-[60rem] pt-16">
              <h1 id="hero-title" className="t-display !text-[clamp(2.05rem,1rem+4.5vw,6.25rem)]">
                {home.h1Lines.map((l, i) => (
                  <span key={i} className={`block ${i === 0 ? "text-[1.18em] tracking-[-0.03em]" : i === 2 ? "text-paper/60" : ""}`}>
                    {l}
                  </span>
                ))}
              </h1>
              <p className="t-lead mt-8 max-w-[34rem] text-paper/75">
                {home.lead}
              </p>
              <div className="hero-rise mt-10 flex flex-wrap gap-3" style={{ ["--d" as string]: "400ms" }}>
                <a href={brand.lineUrl} target="_blank" rel="noopener" className="btn btn-primary" data-magnetic>
                  加 LINE 免費諮詢
                </a>
                <Link href="/services" className="btn btn-ghost text-paper" data-magnetic="0.2">
                  看 LURE 的服務
                </Link>
              </div>
            </div>
          </div>
        </div>
        {/* 浮動數據卡：突破深色框的邊界（網格突破） */}
        <dl className="hero-rise absolute -bottom-10 right-4 left-4 grid grid-cols-3 gap-2 rounded-card bg-paper p-5 text-ink shadow-float md:-bottom-12 md:left-auto md:right-10 md:w-[30rem] md:p-7" style={{ ["--d" as string]: "550ms" }}>
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse gap-2">
              <dt className="text-[12px] leading-snug text-ash md:text-[13px]">{s.label}</dt>
              <dd className="t-num text-[2.1rem] md:text-[2.9rem]" data-count>
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
