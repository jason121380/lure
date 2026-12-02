/**
 * 把網站內容（src/content/data.ts）灌進資料庫。
 *   npm run db:seed              → 補上缺的資料（設定依 key、內容頁依 slug；其他表只在空的時候寫入）
 *   npm run db:seed -- --if-empty → 同上（部署啟動時使用）
 *   npm run db:seed:reset        → 清空內容表後重灌（不會動 leads 諮詢名單）
 */
import { sql as dsql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/db/schema";
import * as data from "../src/content/data";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.log("[seed] DATABASE_URL 未設定，略過");
    return;
  }
  const reset = process.argv.includes("--reset");
  const client = postgres(url, { max: 1, connect_timeout: 10 });
  const db = drizzle(client, { schema });
  const s = schema;

  try {
    await db.transaction(async (tx) => {
      if (reset) {
        await tx.execute(dsql.raw(`truncate settings, announcements, service_pages, faqs restart identity`));
        console.log("[seed] 內容表已清空（leads 未動）");
      }
      const isEmpty = async (table: string) => {
        const r = await tx.execute(dsql.raw(`select count(*)::int as n from "${table}"`));
        return (r[0] as { n: number }).n === 0;
      };

      const st = await tx
        .insert(s.settings)
        .values([
          { key: "brand", value: data.brand },
          { key: "home", value: data.home },
        ])
        .onConflictDoNothing()
        .returning({ key: s.settings.key });
      console.log(`[seed] settings：新增 ${st.length} 筆`);

      const pg = await tx
        .insert(s.servicePages)
        .values(data.pages.map((p) => ({ ...p, externalUrl: p.externalUrl ?? null })))
        .onConflictDoNothing()
        .returning({ slug: s.servicePages.slug });
      console.log(`[seed] 內容頁：新增 ${pg.length} 筆`);

      if (await isEmpty("announcements")) {
        await tx.insert(s.announcements).values(data.announcements);
        console.log("[seed] announcements ✓");
      }
      if (await isEmpty("faqs")) {
        await tx.insert(s.faqs).values(data.faqs);
        console.log("[seed] faqs ✓");
      }
    });
  } finally {
    await client.end();
  }
}

main().catch((e) => {
  console.error("[seed] failed:", e);
  process.exit(1);
});
