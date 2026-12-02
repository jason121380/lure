import { sql } from "drizzle-orm";
import { getDb } from "@/db/client";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = getDb();
  let database: "ok" | "not_configured" | "error" = "not_configured";
  if (db) {
    try {
      await Promise.race([db.execute(sql`select 1`), new Promise((_, r) => setTimeout(() => r(new Error("timeout")), 3000))]);
      database = "ok";
    } catch {
      database = "error";
    }
  }
  // 網站本身在 DB 失敗時仍以靜態內容服務，所以只要程序活著就回 200
  return Response.json({ status: "ok", database, time: new Date().toISOString() }, { headers: { "Cache-Control": "no-store" } });
}
