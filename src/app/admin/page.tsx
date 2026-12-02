import Link from "next/link";
import { count } from "drizzle-orm";
import { getDb, schema } from "@/db/client";
import { adminConfigured, isAdmin } from "@/lib/admin/auth";
import { adminTables } from "@/lib/admin/tables";
import { LoginForm } from "./LoginForm";

export default async function AdminHome() {
  if (!(await isAdmin())) {
    return adminConfigured() ? <LoginForm /> : <p className="mx-auto mt-16 max-w-md rounded-[24px] bg-paper p-8">後台未啟用：請在 Railway 設定環境變數 <code>ADMIN_PASSWORD</code>（至少 8 字元）。</p>;
  }
  const db = getDb();
  let newLeads: number | null = null;
  if (db) {
    try {
      const [r] = await db.select({ n: count() }).from(schema.leads);
      newLeads = r.n;
    } catch {
      newLeads = null;
    }
  }
  return (
    <div>
      <h1 className="text-2xl font-medium">內容管理</h1>
      {!db && <p className="mt-4 rounded-xl bg-paper p-4 text-sm text-lure-ink">尚未設定 DATABASE_URL：網站目前使用內建靜態內容，後台無法編輯。</p>}
      {newLeads !== null && <p className="mt-2 text-stone">諮詢名單共 {newLeads} 筆。</p>}
      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {adminTables.map((t) => (
          <li key={t.key}>
            <Link href={`/admin/${t.key}`} className="block rounded-[24px] bg-paper p-5 shadow-[0_12px_40px_rgb(255_107_44/0.07)] hover:outline hover:outline-1 hover:outline-ink">
              <span className="font-medium">{t.label}</span>
              {t.description && <span className="mt-1 block text-sm text-ash">{t.description}</span>}
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-sm text-ash">儲存後網站會立即重新產生頁面（ISR）。</p>
    </div>
  );
}
