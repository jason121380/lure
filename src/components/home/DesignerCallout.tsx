import type { HomeCopy } from "@/content/data";
import { LANDING_URL } from "@/content/data";

/** 設計師一頁式網站：導流到 landing.lure.com.tw（目前流量主力） */
export function DesignerCallout({ copy }: { copy: HomeCopy["designerPitch"] }) {
  return (
    <section className="shell grid items-center gap-12 py-24 md:grid-cols-12 md:py-36" aria-labelledby="designer-title">
      <div className="md:col-span-6">
        <p className="text-sm text-lure-ink">給美髮、美容設計師</p>
        <h2 id="designer-title" className="t-h2 mt-4" data-reveal="lines">
          <span className="line"><span>你的作品，</span></span>
          <span className="line" style={{ ["--i" as string]: 1 }}><span>值得一個自己的網址。</span></span>
        </h2>
        <p className="t-lead prose-zh mt-7 text-stone" data-reveal>
          {copy.body}
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <a href={LANDING_URL} rel="noopener" className="btn btn-primary" data-magnetic>
            看設計師一頁式網站
          </a>
          <a href="/services/designer-website" className="btn btn-ghost">
            網站與 SEO 服務
          </a>
        </div>
      </div>
      <div className="md:col-span-5 md:col-start-8">
        <a
          href={LANDING_URL}
          rel="noopener"
          className="relative block rotate-[-2deg] rounded-panel border border-hairline bg-paper p-3 shadow-drama"
          data-tilt="7"
          data-cursor="前往"
         
        >
          <span className="tilt-glare" />
          <span className="flex items-center gap-2 rounded-[20px] bg-porcelain px-4 py-3 text-[13px] text-stone">
            <span aria-hidden className="h-2 w-2 rounded-full bg-lure" />
            landing.lure.com.tw
          </span>
          <span className="block px-5 pb-6 pt-8">
            <span className="block text-[13px] text-ash">設計師一頁式網站</span>
            <span className="mt-2 block text-3xl font-medium tracking-tight">{copy.title}</span>
            <span className="mt-8 block space-y-3">
              {copy.points.map((p) => (
                <span key={p} className="flex gap-3 border-t border-hairline pt-3 text-[15px] text-stone">
                  <span aria-hidden className="mt-2.5 h-1 w-3 shrink-0 bg-lure" />
                  {p}
                </span>
              ))}
            </span>
          </span>
        </a>
      </div>
    </section>
  );
}
