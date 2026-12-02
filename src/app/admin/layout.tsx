import type { Metadata } from "next";
import Link from "next/link";
import { isAdmin } from "@/lib/admin/auth";
import { logout } from "@/lib/admin/actions";
import { adminTables } from "@/lib/admin/tables";

export const metadata: Metadata = { title: "LURE 後台", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const authed = await isAdmin();
  return (
    <div className="min-h-svh bg-porcelain text-ink">
      <header className="border-b border-hairline bg-paper">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
          <Link href="/admin" className="font-medium">LURE 吸引力 後台</Link>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/" className="text-stone hover:text-ink">看網站</Link>
            {authed && (
              <form action={logout}>
                <button className="text-stone hover:text-ink">登出</button>
              </form>
            )}
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-8 md:grid-cols-[200px_1fr]">
        {authed && (
          <nav aria-label="後台選單" className="space-y-1 text-[15px]">
            {adminTables.map((t) => (
              <Link key={t.key} href={`/admin/${t.key}`} className="block rounded-lg px-3 py-2 hover:bg-paper">
                {t.label}
              </Link>
            ))}
          </nav>
        )}
        <main className={authed ? "" : "md:col-span-2"}>{children}</main>
      </div>
    </div>
  );
}
