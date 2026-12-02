import { desc } from "drizzle-orm";
import { getDb, schema } from "@/db/client";
import { isAdmin } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

const cols = ["id", "createdAt", "name", "phone", "email", "lineId", "storeName", "storeType", "interests", "message", "sourcePath", "status", "note"] as const;

function cell(v: unknown) {
  const s = v instanceof Date ? v.toISOString() : Array.isArray(v) ? v.join("、") : v == null ? "" : String(v);
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET() {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });
  const db = getDb();
  if (!db) return new Response("Database not configured", { status: 503 });
  const rows = await db.select().from(schema.leads).orderBy(desc(schema.leads.createdAt));
  const csv = "﻿" + [cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="lure-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
