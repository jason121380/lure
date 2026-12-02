import Link from "next/link";
import type { CaseData } from "@/content/data";
import { CaseCard } from "../CaseCard";

/** 案例：桌機版捲動時釘選並橫向滑動（GSAP ScrollTrigger），手機版左右滑動 */
export function CasesShowcase({ cases }: { cases: CaseData[] }) {
  return (
    <section data-hscroll className="relative overflow-hidden bg-porcelain py-20 lg:flex lg:min-h-svh lg:items-center lg:py-0" aria-labelledby="cases-title">
      <div className="w-full">
        <div className="shell grid gap-6 md:grid-cols-12 lg:items-end">
          <h2 id="cases-title" className="t-h2 md:col-span-6" data-reveal="mask">
            成效寫在預約表上
          </h2>
          <p className="text-stone md:col-span-5 md:col-start-8">
            以下是 LURE 吸引力的美業合作案例，數字為合作期間的提升幅度。
            <Link href="/cases" className="link-u ml-1 font-medium text-ink">看全部案例</Link>
          </p>
        </div>
        <div className="hs-viewport mt-12 overflow-x-auto overscroll-x-contain [scrollbar-width:none] lg:[html.motion_&]:overflow-visible">
          <ul data-hscroll-track className="flex w-max snap-x snap-mandatory gap-5 px-[clamp(20px,4vw,48px)] pb-4 lg:snap-none lg:gap-6 lg:pl-[max(clamp(20px,4vw,48px),calc((100vw-1360px)/2+48px))]">
            {cases.map((c) => (
              <li key={c.slug} className="w-[82vw] max-w-[420px] shrink-0 snap-start lg:w-[420px]">
                <CaseCard c={c} />
              </li>
            ))}
            <li className="flex w-[60vw] max-w-[320px] shrink-0 snap-start items-center lg:w-[320px]">
              <Link href="/cases" className="t-h3 link-u">
                看全部 {cases.length} 個案例
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
