import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/db/client";
import { deleteRow, saveRow } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { displayValue, getAdminTable } from "@/lib/admin/tables";

type Props = { params: Promise<{ table: string; id: string }>; searchParams: Promise<{ error?: string }> };

const input = "mt-1.5 block w-full rounded-xl border border-hairline bg-paper px-3.5 py-2.5 text-base";

export default async function AdminEdit({ params, searchParams }: Props) {
  await requireAdmin();
  const { table, id: rawId } = await params;
  const { error } = await searchParams;
  const t = getAdminTable(table);
  const db = getDb();
  if (!t) notFound();
  const isNew = rawId === "new";
  const id = decodeURIComponent(rawId);
  let row: Record<string, unknown> = {};
  if (!isNew) {
    if (!db) notFound();
    const key = t.pkType === "number" ? Number(id) : id;
    const rows = (await db.select().from(t.table).where(eq(t.table[t.pk], key)).limit(1)) as Record<string, unknown>[];
    if (!rows[0]) notFound();
    row = rows[0];
  } else if (t.canCreate === false) notFound();

  const save = saveRow.bind(null, t.key, isNew ? null : id);
  const del = deleteRow.bind(null, t.key, id);

  return (
    <div>
      <Link href={`/admin/${t.key}`} className="text-sm text-ash hover:text-ink">← {t.label}</Link>
      <h1 className="mt-2 text-2xl font-medium">{isNew ? `新增${t.label}` : `編輯${t.label}`}</h1>
      {error && <p role="alert" className="mt-4 rounded-xl bg-paper p-3 text-sm text-lure-ink">{error}</p>}
      <form action={save} className="mt-6 space-y-5 rounded-[24px] bg-paper p-6 shadow-[0_12px_40px_rgb(255_107_44/0.07)]">
        {t.fields.map((f) => {
          const v = row[f.name];
          if (f.type === "readonly")
            return (
              <div key={f.name} className="text-sm">
                <span className="text-ash">{f.label}</span>
                <p className="mt-1 whitespace-pre-wrap break-words">{displayValue(v) || "—"}</p>
              </div>
            );
          return (
            <label key={f.name} className="block text-sm text-stone">
              {f.type === "boolean" ? (
                <span className="flex items-center gap-2">
                  <input type="checkbox" name={f.name} defaultChecked={isNew ? true : Boolean(v)} className="h-4 w-4" />
                  {f.label}
                </span>
              ) : (
                f.label
              )}
              {f.type === "text" && <input name={f.name} defaultValue={(v as string) ?? ""} className={input} />}
              {f.type === "number" && <input name={f.name} type="number" defaultValue={(v as number) ?? ""} className={input} />}
              {f.type === "textarea" && <textarea name={f.name} rows={4} defaultValue={(v as string) ?? ""} className={input} />}
              {f.type === "json" && (
                <textarea name={f.name} rows={12} defaultValue={v === undefined ? "[]" : JSON.stringify(v, null, 2)} className={`${input} font-mono text-[13px]`} spellCheck={false} />
              )}
              {f.type === "select" && (
                <select name={f.name} defaultValue={(v as string) ?? f.options?.[0]} className={input}>
                  {f.options?.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              )}
              {f.help && <span className="mt-1 block font-mono text-xs text-ash">{f.help}</span>}
            </label>
          );
        })}
        <div className="flex items-center justify-between pt-2">
          <button className="btn btn-ink !min-h-11">儲存</button>
        </div>
      </form>
      {!isNew && t.key !== "settings" && (
        <form action={del} className="mt-4 text-right">
          <button className="text-sm text-lure-ink hover:underline">刪除這筆</button>
        </form>
      )}
    </div>
  );
}
