import Link from "next/link";
import type { IncubatorFeatureData } from "@/content/data";
import { Icon } from "../Icon";

export function IncubatorTeaser({ features }: { features: IncubatorFeatureData[] }) {
  return (
    <section className="bg-porcelain py-24 md:py-32" aria-labelledby="incubator-title">
      <div className="shell grid gap-12 md:grid-cols-12">
        <div className="md:col-span-4">
          <h2 id="incubator-title" className="t-h2" data-reveal="mask">
            美業創業孵化器
          </h2>
          <p className="mt-6 text-stone">
            準備開店或剛起步？LURE 吸引力從品牌、行銷、系統到法務財務，當你的幕後團隊。
          </p>
          <Link href="/incubator" className="btn btn-ghost mt-8 !min-h-11 text-[15px]">
            了解創業孵化器
          </Link>
        </div>
        <ul className="grid gap-px overflow-hidden rounded-card bg-hairline sm:grid-cols-2 md:col-span-8 lg:grid-cols-3">
          {features.map((f, i) => (
            <li key={f.title} className="bg-paper p-6 md:p-7" data-reveal style={{ ["--d" as string]: `${(i % 3) * 70}ms` }}>
              <Icon name={f.icon} className="h-6 w-6 text-lure-ink" />
              <h3 className="mt-5 font-medium">{f.title}</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-ash">{f.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
