import Image from "next/image";
import type { CaseData } from "@/content/data";

export function CaseCard({ c, sizes = "(min-width: 1024px) 420px, 82vw", priority = false, as: H = "h3" }: { c: CaseData; sizes?: string; priority?: boolean; as?: "h2" | "h3" }) {
  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-card border border-hairline bg-paper shadow-float" data-tilt="4" data-cursor="案例">
      <span className="tilt-glare z-10" />
      <div className="relative aspect-[5/4] overflow-hidden bg-porcelain">
        <Image
          src={encodeURI(c.image)}
          alt={c.alt}
          fill
          sizes={sizes}
          quality={70}
          priority={priority}
          className="scale-[1.08] object-cover"
          data-parallax="10"
        />
      </div>
      <div className="flex flex-1 flex-col p-6 md:p-7">
        <p className="text-[13px] text-ash">{c.category}</p>
        <H className="mt-1 text-xl font-medium tracking-tight">{c.name}</H>
        <p className="mt-6 flex items-end gap-3">
          <span className="t-num text-[3.6rem] text-ink" data-count>
            {c.metricValue}
          </span>
          <span className="pb-2 text-[14px] text-stone">{c.metricLabel}</span>
        </p>
        <p className="mt-4 text-[15px] leading-relaxed text-stone">{c.description}</p>
        <ul className="mt-auto flex flex-wrap gap-1.5 pt-6" aria-label="合作項目">
          {c.services.map((s) => (
            <li key={s} className="rounded-chip bg-porcelain px-2.5 py-1 text-[12px] text-stone">
              {s}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
