/* 執行 drizzle/ 內的 SQL migration。沒有 DATABASE_URL 時直接略過（不讓部署失敗）。 */
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.log("[migrate] DATABASE_URL 未設定，略過 migration");
    return;
  }
  const sql = postgres(url, { max: 1, connect_timeout: 10 });
  try {
    await migrate(drizzle(sql), { migrationsFolder: "drizzle" });
    console.log("[migrate] done");
  } finally {
    await sql.end();
  }
}

main().catch((e) => {
  console.error("[migrate] failed:", e);
  process.exit(1);
});
