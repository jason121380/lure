/**
 * 服務實績與客戶案例（首頁一段＋/cases 獨立頁共用）。
 * 內容全部來自 data.ts 的 trackRecord／caseStudies；目前都是 {{待填:…}} 佔位，不可捏造。
 */
import Image from "next/image";
import Link from "next/link";
import { ImageIcon } from "lucide-react";
import { caseStudies, trackRecord, type CaseStudy } from "@/content/data";
import { Arrow, Fill } from "@/components/ui";

export function TrackStats() {
  return (
    <dl className="grid gap-4 sm:grid-cols-2 md:gap-5">
      {trackRecord.stats.map((s, i) => (
        <div key={s.label} className="card px-6 py-7 md:px-8 md:py-9" data-reveal="scale" data-spotlight data-tilt style={{ ["--d" as string]: `${i * 90}ms` }}>
          <dt className="relative text-[14px] text-muted">{s.label}</dt>
          <dd className="relative mt-2 text-[40px] font-black leading-tight tracking-tight text-lure md:text-[52px]">
            <Fill text={s.value} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function CaseCard({ c, i }: { c: CaseStudy; i: number }) {
  return (
    <article className="card flex h-full flex-col overflow-hidden p-0" data-spotlight data-tilt>
      {/* 圖片位置：固定 16:10，有圖用 next/image（lazy、寬高固定不位移），沒圖顯示待填 */}
      <div className="relative aspect-[16/10] w-full bg-chip">
        {c.image ? (
          <Image src={c.image.src} width={c.image.width} height={c.image.height} alt={c.image.alt} loading="lazy" sizes="(min-width: 768px) 33vw, 100vw" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-[13px] text-muted">
            <ImageIcon className="h-7 w-7 text-[#bdbdbd]" strokeWidth={1.5} aria-hidden />
            <Fill text={c.imageTodo} />
          </div>
        )}
      </div>
      <div className="relative flex flex-1 flex-col p-7 md:p-8">
      <p className="relative text-[13px] font-bold text-lure">案例 0{i + 1}</p>
      <h3 className="relative mt-2 text-xl font-bold tracking-tight md:text-2xl">
        <Fill text={c.brand} />
      </h3>
      <p className="relative mt-1 text-[14px] text-muted">
        <Fill text={c.industry} />
      </p>
      <dl className="relative mt-6 space-y-4 text-[15px]">
        <div>
          <dt className="font-bold text-ink">痛點</dt>
          <dd className="mt-1 text-body"><Fill text={c.pain} /></dd>
        </div>
        <div>
          <dt className="font-bold text-ink">我們做了什麼</dt>
          <dd className="mt-1 text-body"><Fill text={c.did} /></dd>
        </div>
      </dl>
      <dl className="relative mt-auto grid grid-cols-2 gap-3 pt-7">
        {c.results.map((r, k) => (
          <div key={k} className="flex flex-col-reverse rounded-[20px] bg-chip p-4">
            <dt className="mt-1 text-[13px] text-muted"><Fill text={r.label} /></dt>
            <dd className="text-2xl font-black leading-tight text-lure"><Fill text={r.value} /></dd>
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
    <ul className="grid gap-4 md:grid-cols-3 md:gap-5">
      {list.map((c, i) => (
        <li key={i} data-reveal style={{ ["--d" as string]: `${i * 100}ms` }}>
          <CaseCard c={c} i={i} />
        </li>
      ))}
    </ul>
  );
}

export function CasesMore() {
  return (
    <Link href="/cases" className="btn btn-soft btn-block-m mt-8">
      看全部案例 <Arrow />
    </Link>
  );
}
