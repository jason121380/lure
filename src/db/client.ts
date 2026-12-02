import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

type DB = PostgresJsDatabase<typeof schema>;

const globalForDb = globalThis as unknown as { __lureDb?: DB; __lureSql?: postgres.Sql };

export function hasDatabase() {
  return Boolean(process.env.DATABASE_URL);
}

/** 取得 DB；沒有 DATABASE_URL 時回傳 null（網站改用靜態內容）。 */
export function getDb(): DB | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (!globalForDb.__lureDb) {
    const sql = postgres(url, {
      max: Number(process.env.DB_POOL_MAX ?? 5),
      connect_timeout: 5,
      idle_timeout: 20,
      prepare: false,
      ssl: /sslmode=require/.test(url) ? "require" : undefined,
    });
    globalForDb.__lureSql = sql;
    globalForDb.__lureDb = drizzle(sql, { schema });
  }
  return globalForDb.__lureDb;
}

export { schema };
