import { faqLd } from "@/lib/jsonld";
import { JsonLd } from "./JsonLd";

export function Faq({ items, title = "常見問題", withLd = true }: { items: { q: string; a: string }[]; title?: string; withLd?: boolean }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="faq-title" className="shell grid gap-10 py-20 md:grid-cols-12 md:py-28">
      {withLd && <JsonLd data={faqLd(items)} />}
      <h2 id="faq-title" className="t-h2 md:col-span-4" data-reveal="mask">
        {title}
      </h2>
      <div className="md:col-span-8 md:col-start-5">
        {items.map((f, i) => (
          <details key={f.q} className="group border-b border-hairline" data-reveal style={{ ["--d" as string]: `${i * 60}ms` }}>
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 text-lg font-medium md:text-xl">
              <h3>{f.q}</h3>
              <span aria-hidden className="faq-icon mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-hairline text-xl leading-none transition-transform duration-500">
                +
              </span>
            </summary>
            <p className="prose-zh pb-7 text-[16px] leading-relaxed text-stone">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
