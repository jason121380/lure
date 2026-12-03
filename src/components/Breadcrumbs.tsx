import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { breadcrumbLd } from "@/lib/jsonld";
import { JsonLd } from "./JsonLd";

export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <>
      <JsonLd data={breadcrumbLd(items)} />
      <nav aria-label="麵包屑" className="text-[13px] text-muted">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href="/" className="hover:text-ink">首頁</Link></li>
          {items.map((it, i) => (
            <li key={it.path} className="flex items-center gap-1.5">
              <ChevronRight aria-hidden className="h-3.5 w-3.5 text-line-strong" strokeWidth={2} />
              {i === items.length - 1 ? (
                <span aria-current="page" className="text-ink">{it.name}</span>
              ) : (
                <Link href={it.path} className="hover:text-ink">{it.name}</Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
