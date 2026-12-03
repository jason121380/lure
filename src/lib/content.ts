import "server-only";
import { asc, eq } from "drizzle-orm";
import { cache } from "react";
import { getDb, schema } from "@/db/client";
import * as fallback from "@/content/data";
import type { Brand, HomeCopy, PageData, PageKind } from "@/content/data";
import { plain } from "@/lib/plain";

export type SiteContent = {
  source: "database" | "fallback";
  brand: Brand;
  home: HomeCopy;
  announcements: { text: string; href: string | null }[];
  pages: PageData[];
  faqs: fallback.FaqData[];
};

const KINDS: PageKind[] = ["service", "tool", "course"];

function fallbackContent(): SiteContent {
  return {
    source: "fallback",
    brand: fallback.brand,
    home: fallback.home,
    announcements: fallback.announcements.filter((a) => a.active),
    pages: [...fallback.pages].sort((a, b) => a.sort - b.sort),
    faqs: fallback.faqs,
  };
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([p, new Promise<T>((_, reject) => setTimeout(() => reject(new Error(`DB timeout after ${ms}ms`)), ms))]);
}

async function loadFromDb(): Promise<SiteContent | null> {
  const db = getDb();
  if (!db) return null;
  const s = schema;
  const [settingsRows, ann, pageRows, faqRows] = await withTimeout(
    Promise.all([
      db.select().from(s.settings),
      db.select().from(s.announcements).where(eq(s.announcements.active, true)).orderBy(asc(s.announcements.sort)),
      db.select().from(s.servicePages).where(eq(s.servicePages.active, true)).orderBy(asc(s.servicePages.sort)),
      db.select().from(s.faqs).where(eq(s.faqs.active, true)).orderBy(asc(s.faqs.sort)),
    ]),
    Number(process.env.DB_QUERY_TIMEOUT_MS ?? 6000),
  );
  const pages = pageRows.filter((p) => KINDS.includes(p.kind as PageKind)) as PageData[];
  // 資料庫還沒 seed：用靜態內容
  if (pages.length === 0) return null;
  const setting = <T,>(key: string, def: T): T => (settingsRows.find((r) => r.key === key)?.value as T | undefined) ?? def;
  return {
    source: "database",
    brand: { ...fallback.brand, ...setting<Partial<Brand>>("brand", {}) },
    home: { ...fallback.home, ...setting<Partial<HomeCopy>>("home", {}) },
    announcements: ann.map((a) => ({ text: a.text, href: a.href })),
    pages,
    faqs: faqRows,
  };
}

/**
 * 資料庫內容（可能是後台手動輸入的）一律去標點，跟原始碼的文案規則一致。
 * 網址、Email、電話、slug 等欄位不動；h1 保留「｜」給 PageHead 切主副標。
 */
const RAW_KEY = /(url|href|email|phone|tel|slug|^kind$|^page$|image|src|logo|icon|^key$|^id$|taxid|createdat|updatedat)/i;
function deepPlain<T>(v: T, key = ""): T {
  if (typeof v === "string") return (RAW_KEY.test(key) ? v : plain(v, { keepBar: key === "h1" })) as T;
  if (Array.isArray(v)) return v.map((x) => deepPlain(x, key)) as T;
  if (v && typeof v === "object" && !(v instanceof Date)) {
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deepPlain(x, k)])) as T;
  }
  return v;
}

/** 讀取整站內容（每次 render 只查一次）。DB 失敗一律退回靜態內容，build 不會因此失敗。 */
export const getContent = cache(async (): Promise<SiteContent> => {
  try {
    const db = await loadFromDb();
    return db ? deepPlain(db) : fallbackContent();
  } catch (err) {
    console.warn("[content] database unavailable, using fallback content:", (err as Error).message);
    return fallbackContent();
  }
});

export async function getPages(kind: PageKind) {
  return (await getContent()).pages.filter((p) => p.kind === kind);
}

export async function getPage(kind: PageKind, slug: string) {
  return (await getContent()).pages.find((p) => p.kind === kind && p.slug === slug) ?? null;
}
