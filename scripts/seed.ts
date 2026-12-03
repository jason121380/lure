/**
 * 把網站內容（src/content/data.ts）同步進資料庫。部署啟動時自動執行（start:prod），不必手動。
 *
 *   npm run db:seed        → 同步（啟動時 start:prod 會跑）
 *   npm run build          → build 前先 `seed --soft` 同步一次，讓預先產生的頁面就是新內容；
 *                            build 環境連不到資料庫時只警告、不讓 build 失敗
 *   npm run db:seed:reset  → 清空內容表後重灌（不會動 leads 諮詢名單）
 *
 * 同步規則（不會蓋掉後台的手動修改）：
 * - 每筆內容寫入時，把「寫入的內容指紋」記在 settings 的保留 key `_seed_hashes`。
 * - 下次部署時，資料庫內容的指紋＝上次記下的指紋 → 代表沒人在後台改過，直接更新成 data.ts 的新版。
 * - 指紋不同 → 有人在後台改過，保留後台版本，在 log 標出「略過」，要套用新版請到後台改或跑 reset。
 * - 沒有任何指紋紀錄（本機制上線前就存在的資料庫）→ 視為 seed 寫入的內容，更新成新版並開始記錄。
 * - 新增的頁面直接寫入；data.ts 已刪除的頁面不動（避免誤刪後台資料）。
 * - faqs、announcements 沒有穩定的主鍵，以「整張表」為單位比對與替換。
 */
import { createHash } from "node:crypto";
import { eq, sql as dsql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/db/schema";
import * as data from "../src/content/data";

export const SEED_HASH_KEY = "_seed_hashes";

/** key 排序後的 JSON，讓 jsonb 取回的物件與原始物件得到同一個指紋 */
function stable(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stable).join(",")}]`;
  if (v && typeof v === "object") {
    return `{${Object.keys(v as object)
      .filter((k) => (v as Record<string, unknown>)[k] !== undefined)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stable((v as Record<string, unknown>)[k])}`)
      .join(",")}}`;
  }
  return JSON.stringify(v ?? null);
}
const hash = (v: unknown) => createHash("sha256").update(stable(v)).digest("hex").slice(0, 16);

/** 只取 seed 管理的欄位（不含 active、updatedAt 等） */
const pick = <T extends object>(row: T, keys: string[]) =>
  Object.fromEntries(keys.map((k) => [k, (row as Record<string, unknown>)[k] ?? null]));

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.log("[seed] DATABASE_URL 未設定，略過");
    return;
  }
  const reset = process.argv.includes("--reset");
  const client = postgres(url, { max: 1, connect_timeout: soft ? 5 : 10 });
  const db = drizzle(client, { schema });
  const s = schema;
  const log = { updated: [] as string[], inserted: [] as string[], kept: [] as string[], same: 0 };

  try {
    await db.transaction(async (tx) => {
      if (reset) {
        await tx.execute(dsql.raw(`truncate settings, announcements, service_pages, faqs restart identity`));
        console.log("[seed] 內容表已清空（leads 未動）");
      }

      const hashRow = await tx.select().from(s.settings).where(eq(s.settings.key, SEED_HASH_KEY));
      const prev = (hashRow[0]?.value ?? {}) as Record<string, string>;
      const legacy = hashRow.length === 0; // 本機制上線前的資料庫
      const next: Record<string, string> = { ...prev };

      /** 決定要不要用 seed 覆蓋：沒資料→寫入；沒被後台改過→更新；改過→保留 */
      const decide = (id: string, current: unknown | undefined, wanted: unknown): "insert" | "update" | "same" | "kept" => {
        const want = hash(wanted);
        if (current === undefined) return (next[id] = want), "insert";
        const cur = hash(current);
        if (cur === want) return (next[id] = want), "same";
        if (legacy || prev[id] === undefined || prev[id] === cur) return (next[id] = want), "update";
        return "kept";
      };
      const note = (id: string, r: ReturnType<typeof decide>) => {
        if (r === "insert") log.inserted.push(id);
        else if (r === "update") log.updated.push(id);
        else if (r === "kept") log.kept.push(id);
        else log.same++;
        return r;
      };

      // ---- settings：brand、home ----
      const settingRows = await tx.select().from(s.settings);
      for (const [key, value] of [
        ["brand", data.brand],
        ["home", data.home],
      ] as const) {
        const row = settingRows.find((r) => r.key === key);
        const r = note(`settings:${key}`, decide(`settings:${key}`, row?.value, value));
        if (r === "insert") await tx.insert(s.settings).values({ key, value });
        if (r === "update") await tx.update(s.settings).set({ value, updatedAt: new Date() }).where(eq(s.settings.key, key));
      }

      // ---- 內容頁：依 slug ----
      const pageRows = await tx.select().from(s.servicePages);
      for (const p of data.pages) {
        const wanted = { ...p, externalUrl: p.externalUrl ?? null };
        const keys = Object.keys(wanted);
        const row = pageRows.find((r) => r.slug === p.slug);
        const id = `page:${p.slug}`;
        const r = note(id, decide(id, row ? pick(row, keys) : undefined, pick(wanted, keys)));
        if (r === "insert") await tx.insert(s.servicePages).values(wanted);
        if (r === "update") await tx.update(s.servicePages).set({ ...wanted, updatedAt: new Date() }).where(eq(s.servicePages.slug, p.slug));
      }

      // ---- faqs、announcements：整張表 ----
      const faqKeys = ["page", "question", "answer", "sort"];
      const faqRows = await tx.select().from(s.faqs);
      const faqsNow = faqRows.length ? faqRows.map((f) => pick(f, faqKeys)).sort((a, b) => stable(a).localeCompare(stable(b))) : undefined;
      const faqsWant = data.faqs.map((f) => pick(f, faqKeys)).sort((a, b) => stable(a).localeCompare(stable(b)));
      const rf = note("table:faqs", decide("table:faqs", faqsNow, faqsWant));
      if (rf === "update") await tx.delete(s.faqs);
      if (rf === "insert" || rf === "update") await tx.insert(s.faqs).values(data.faqs);

      const annKeys = ["text", "href", "active", "sort"];
      const annRows = await tx.select().from(s.announcements);
      const annNow = annRows.length ? annRows.map((a) => pick(a, annKeys)).sort((a, b) => stable(a).localeCompare(stable(b))) : undefined;
      const annWant = data.announcements.map((a) => pick(a, annKeys)).sort((a, b) => stable(a).localeCompare(stable(b)));
      const ra = note("table:announcements", decide("table:announcements", annNow, annWant));
      if (ra === "update") await tx.delete(s.announcements);
      if (ra === "insert" || ra === "update") await tx.insert(s.announcements).values(data.announcements);

      // ---- 記下這次寫入的指紋 ----
      await tx
        .insert(s.settings)
        .values({ key: SEED_HASH_KEY, value: next })
        .onConflictDoUpdate({ target: s.settings.key, set: { value: next, updatedAt: new Date() } });
    });

    console.log(
      `[seed] 同步完成：新增 ${log.inserted.length}、更新 ${log.updated.length}、相同 ${log.same}、保留後台修改 ${log.kept.length}`,
    );
    if (log.inserted.length) console.log(`[seed] 新增：${log.inserted.join(", ")}`);
    if (log.updated.length) console.log(`[seed] 更新：${log.updated.join(", ")}`);
    if (log.kept.length) console.log(`[seed] 後台改過、略過不覆蓋：${log.kept.join(", ")}（要套用新版請到後台修改或執行 db:seed:reset）`);
  } finally {
    await client.end();
  }
}

const soft = process.argv.includes("--soft");

main().catch((e) => {
  if (soft) {
    console.warn("[seed] 略過（--soft）：", (e as Error).message);
    process.exit(0);
  }
  console.error("[seed] failed:", e);
  process.exit(1);
});
