import Link from "next/link";
import { breadcrumbLd } from "@/lib/jsonld";
import { JsonLd } from "./JsonLd";

/** 麵包屑：石材灰小字 以細短線分隔，並輸出 BreadcrumbList 結構化資料 */
export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <>
      <JsonLd data={breadcrumbLd(items)} />
      <nav aria-label="麵包屑" className="text-[12px] tracking-[0.14em] text-stone">
        <ol className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <li>
            <Link href="/" className="inline-flex min-h-8 items-center hover:text-ink">
              首頁
            </Link>
          </li>
          {items.map((it, i) => (
            <li key={it.path} className="flex items-center gap-3">
              <span aria-hidden className="block h-px w-3 bg-line-strong" />
              {i === items.length - 1 ? (
                <span aria-current="page" className="text-ink">
                  {it.name}
                </span>
              ) : (
                <Link href={it.path} className="inline-flex min-h-8 items-center hover:text-ink">
                  {it.name}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
