/**
 * 把網站內容（src/content/data.ts，即舊站全部內容的重寫版）灌進資料庫。
 *   npm run db:seed            → 只補空的資料表（預設，安全）
 *   npm run db:seed -- --if-empty  → 同上（部署啟動時使用）
 *   npm run db:seed:reset      → 清空內容表後重灌（不會動 leads 諮詢名單）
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
      const isEmpty = async (table: string) => {
        const r = await tx.execute(dsql.raw(`select count(*)::int as n from "${table}"`));
        return (r[0] as { n: number }).n === 0;
      };
      if (reset) {
        await tx.execute(
          dsql.raw(
            `truncate settings, announcements, service_pages, plans, cases, clients, products, incubator_features, faqs restart identity`,
          ),
        );
        console.log("[seed] 內容表已清空（leads 未動）");
      }
      const steps: [string, () => Promise<unknown>][] = [
        [
          "settings",
          () =>
            tx.insert(s.settings).values([
              { key: "brand", value: data.brand },
              { key: "stats", value: data.stats },
              { key: "home", value: data.home },
            ]),
        ],
        ["announcements", () => tx.insert(s.announcements).values(data.announcements)],
        ["service_pages", () => tx.insert(s.servicePages).values(data.servicePages)],
        ["plans", () => tx.insert(s.plans).values(data.plans)],
        ["cases", () => tx.insert(s.cases).values(data.cases)],
        ["clients", () => tx.insert(s.clients).values(data.clients)],
        ["products", () => tx.insert(s.products).values(data.products)],
        ["incubator_features", () => tx.insert(s.incubatorFeatures).values(data.incubatorFeatures)],
        ["faqs", () => tx.insert(s.faqs).values(data.faqs)],
      ];
      for (const [table, run] of steps) {
        if (await isEmpty(table)) {
          await run();
          console.log(`[seed] ${table} ✓`);
        } else {
          console.log(`[seed] ${table} 已有資料，略過`);
        }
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
