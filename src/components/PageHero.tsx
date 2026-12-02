import { Breadcrumbs } from "./Breadcrumbs";

/** 內頁標頭：左對齊、非對稱，H1 逐行揭露 */
export function PageHero({ crumbs, h1, lead, aside }: { crumbs: { name: string; path: string }[]; h1: string; lead: string; aside?: React.ReactNode }) {
  const lines = h1.split("｜");
  return (
    <section className="shell pb-14 pt-10 md:pb-24 md:pt-16">
      <Breadcrumbs items={crumbs} />
      <div className="mt-10 grid gap-10 md:mt-16 md:grid-cols-12">
        <div className="md:col-span-8">
          <h1 className="t-display" data-reveal="lines">
            {lines.map((l, i) => (
              <span key={i} className={`line ${i > 0 ? "text-stone" : ""}`} style={{ ["--i" as string]: i }}>
                <span>{l}</span>
              </span>
            ))}
          </h1>
          <p className="t-lead prose-zh mt-8 text-stone" data-reveal style={{ ["--d" as string]: "200ms" }}>
            {lead}
          </p>
        </div>
        {aside && <div className="md:col-span-4 md:self-end">{aside}</div>}
      </div>
    </section>
  );
}
