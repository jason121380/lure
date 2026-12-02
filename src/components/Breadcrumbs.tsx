import Link from "next/link";
import { breadcrumbLd } from "@/lib/jsonld";
import { JsonLd } from "./JsonLd";

export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <>
      <JsonLd data={breadcrumbLd(items)} />
      <nav aria-label="麵包屑" className="text-[13px] text-ash">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="link-u hover:text-ink">首頁</Link>
          </li>
          {items.map((it, i) => (
            <li key={it.path} className="flex items-center gap-2">
              <span aria-hidden className="text-silver">/</span>
              {i === items.length - 1 ? (
                <span aria-current="page" className="text-stone">{it.name}</span>
              ) : (
                <Link href={it.path} className="link-u hover:text-ink">{it.name}</Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
