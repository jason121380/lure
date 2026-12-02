import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { listRows } from "@/lib/admin/actions";
import { displayValue, getAdminTable } from "@/lib/admin/tables";

type Props = { params: Promise<{ table: string }>; searchParams: Promise<Record<string, string | undefined>> };

export default async function AdminList({ params, searchParams }: Props) {
  await requireAdmin();
  const { table } = await params;
  const sp = await searchParams;
  const t = getAdminTable(table);
  if (!t) notFound();
  const rows = (await listRows(table)) as Record<string, unknown>[];
  const label = (n: string) => t.fields.find((f) => f.name === n)?.label ?? n;
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-medium">{t.label}</h1>
        <div className="flex gap-2">
          {t.key === "leads" && <a href="/admin/leads/export" className="btn btn-soft !min-h-10 text-sm">匯出 CSV</a>}
          {t.canCreate !== false && <Link href={`/admin/${t.key}/new`} className="btn btn-ink !min-h-10 text-sm">新增</Link>}
        </div>
      </div>
      {t.description && <p className="mt-2 text-sm text-ash">{t.description}</p>}
      {sp.saved && <p role="status" className="mt-4 rounded-xl bg-paper p-3 text-sm">已儲存，網站已更新。</p>}
      {sp.deleted && <p role="status" className="mt-4 rounded-xl bg-paper p-3 text-sm">已刪除。</p>}
      <div className="mt-6 overflow-x-auto rounded-[24px] bg-paper shadow-[0_12px_40px_rgb(255_107_44/0.07)]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-hairline text-ash">
            <tr>
              {t.list.map((c) => (
                <th key={c} className="px-4 py-3 font-normal">{label(c)}</th>
              ))}
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={t.list.length + 1} className="px-4 py-8 text-center text-ash">
                  沒有資料。{t.key !== "leads" && "可執行 npm run db:seed 匯入網站預設內容。"}
                </td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={String(r[t.pk])} className="border-b border-hairline last:border-0">
                {t.list.map((c) => (
                  <td key={c} className="max-w-[22rem] truncate px-4 py-3">{displayValue(r[c])}</td>
                ))}
                <td className="px-4 py-3 text-right">
                  <Link href={`/admin/${t.key}/${encodeURIComponent(String(r[t.pk]))}`} className="underline underline-offset-4">編輯</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
