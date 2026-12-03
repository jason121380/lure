"use server";

import { asc, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { ADMIN_COOKIE, adminConfigured, checkPassword, requireAdmin, sessionValue } from "./auth";
import { getAdminTable } from "./tables";

export async function login(_prev: { error?: string }, form: FormData): Promise<{ error?: string }> {
  if (!adminConfigured()) return { error: "尚未設定 ADMIN_PASSWORD（至少 8 字元）。" };
  await new Promise((r) => setTimeout(r, 400)); // 減緩暴力嘗試
  if (!checkPassword(String(form.get("password") ?? ""))) return { error: "密碼不正確。" };
  (await cookies()).set(ADMIN_COOKIE, sessionValue(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin");
}

export async function saveRow(tableKey: string, id: string | null, form: FormData) {
  await requireAdmin();
  const t = getAdminTable(tableKey);
  const db = getDb();
  if (!t || !db) throw new Error("資料表或資料庫不存在");

  const values: Record<string, unknown> = {};
  for (const f of t.fields) {
    if (f.type === "readonly") continue;
    const raw = form.get(f.name);
    if (f.type === "boolean") values[f.name] = raw === "on";
    else if (f.type === "number") values[f.name] = raw === null || raw === "" ? null : Number(raw);
    else if (f.type === "json") {
      try {
        values[f.name] = JSON.parse(String(raw ?? "null"));
      } catch {
        redirect(`/admin/${tableKey}/${id ?? "new"}?error=${encodeURIComponent(`「${f.label}」不是有效的 JSON`)}`);
      }
    } else values[f.name] = raw === null ? null : String(raw);
    if (values[f.name] === "" && !["text", "textarea"].includes(f.type)) values[f.name] = null;
  }
  if ("updatedAt" in t.table) values.updatedAt = new Date();

  if (id) {
    const key = t.pkType === "number" ? Number(id) : id;
    await db.update(t.table).set(values).where(eq(t.table[t.pk], key));
  } else {
    await db.insert(t.table).values(values);
  }
  revalidatePath("/", "layout");
  redirect(`/admin/${tableKey}?saved=1`);
}

export async function deleteRow(tableKey: string, id: string) {
  await requireAdmin();
  const t = getAdminTable(tableKey);
  const db = getDb();
  if (!t || !db || t.key === "settings") throw new Error("不可刪除");
  const key = t.pkType === "number" ? Number(id) : id;
  await db.delete(t.table).where(eq(t.table[t.pk], key));
  revalidatePath("/", "layout");
  redirect(`/admin/${tableKey}?deleted=1`);
}

export async function listRows(tableKey: string) {
  await requireAdmin();
  const t = getAdminTable(tableKey);
  const db = getDb();
  if (!t || !db) return [];
  const order = t.key === "leads" ? desc(t.table[t.orderBy]) : asc(t.table[t.orderBy]);
  const rows = await db.select().from(t.table).orderBy(order).limit(500);
  // `_` 開頭的設定是系統用的（例如 seed 同步指紋），後台不顯示
  return t.key === "settings" ? rows.filter((r) => !String((r as { key?: string }).key).startsWith("_")) : rows;
}
