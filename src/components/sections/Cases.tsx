/**
 * 服務實績與客戶案例（保留全部 TODO(...) 佔位，不捏造任何數字或案例）
 */
import Image from "next/image";
import Link from "next/link";
import { ImageIcon } from "lucide-react";
import { caseStudies, trackRecord, type CaseStudy } from "@/content/data";
import { Arrow, Fill } from "@/components/ui";

export function TrackStats() {
  return (
    <dl className="grid divide-y divide-line border-y border-line sm:grid-cols-2 sm:divide-x sm:divide-y-0">
      {trackRecord.stats.map((s, i) => (
        <div
          key={s.label}
          className={`py-6 md:py-8 ${i === 0 ? "sm:pr-10" : "sm:pl-10"}`}
          data-reveal
          style={{ ["--d" as string]: `${i * 80}ms` }}
        >
          <dt className="text-[13px] font-medium tracking-[0.06em] text-muted">{s.label}</dt>
          <dd className="mt-2.5 text-[24px] font-light leading-tight tracking-[0.04em] text-lure md:text-[30px]">
            <Fill text={s.value} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function CaseCard({ c, i }: { c: CaseStudy; i: number }) {
  return (
    <article
      className="panel panel-hover group flex h-full flex-col overflow-hidden"
      data-spotlight
      data-tilt
    >
      <div className="relative aspect-[16/10] w-full border-b border-line bg-surface">
        {c.image ? (
          <Image
            src={c.image.src}
            width={c.image.width}
            height={c.image.height}
            alt={c.image.alt}
            loading="lazy"
            sizes="(min-width: 768px) 33vw, 100vw"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
            <span className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-muted">
              <ImageIcon className="h-4 w-4" strokeWidth={1.6} aria-hidden />
            </span>
            <p className="max-w-[22em] text-[12px] leading-relaxed text-muted">
              <Fill text={c.imageTodo} />
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="text-[12px] font-medium tabular-nums tracking-[0.06em] text-lure">案例 0{i + 1}</p>
        <h3 className="mt-2 text-[19px] font-normal leading-snug tracking-[0.06em] text-ink">
          <Fill text={c.brand} />
        </h3>
        <p className="mt-1 text-[13px] text-muted">
          <Fill text={c.industry} />
        </p>

        <dl className="mt-4 space-y-3 border-t border-line pt-4 text-[14px]">
          <div>
            <dt className="text-[12px] font-medium tracking-[0.05em] text-ink">痛點</dt>
            <dd className="mt-0.5 text-body">
              <Fill text={c.pain} />
            </dd>
          </div>
          <div>
            <dt className="text-[12px] font-medium tracking-[0.05em] text-ink">解法</dt>
            <dd className="mt-0.5 text-body">
              <Fill text={c.did} />
            </dd>
          </div>
        </dl>

        <dl className="mt-auto grid grid-cols-2 gap-2.5 pt-5">
          {c.results.map((r, k) => (
            <div key={k} className="flex flex-col-reverse rounded-[12px] bg-surface p-3">
              <dt className="mt-1 text-[11px] text-muted">
                <Fill text={r.label} />
              </dt>
              <dd className="text-[16px] font-normal leading-tight text-lure">
                <Fill text={r.value} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}

export function CaseGrid({ limit }: { limit?: number }) {
  const list = limit ? caseStudies.slice(0, limit) : caseStudies;
  return (
    <ul className="grid gap-5 md:grid-cols-3 md:gap-6">
      {list.map((c, i) => (
        <li key={i} className="min-w-0" data-reveal="scale" style={{ ["--d" as string]: `${i * 90}ms` }}>
          <CaseCard c={c} i={i} />
        </li>
      ))}
    </ul>
  );
}

export function CasesMore() {
  return (
    <div className="mt-8">
      <Link href="/cases" className="btn btn-soft btn-block-m">
        看全部案例 <Arrow />
      </Link>
    </div>
  );
}
