import "server-only";
import { asc, eq } from "drizzle-orm";
import { cache } from "react";
import { getDb, schema } from "@/db/client";
import * as fallback from "@/content/data";
import type { Brand, HomeCopy, Stat } from "@/content/data";

export type SiteContent = {
  source: "database" | "fallback";
  brand: Brand;
  stats: Stat[];
  home: HomeCopy;
  announcements: { text: string; href: string | null }[];
  servicePages: fallback.ServicePageData[];
  plans: fallback.PlanData[];
  cases: fallback.CaseData[];
  clients: fallback.ClientData[];
  products: fallback.ProductData[];
  incubatorFeatures: fallback.IncubatorFeatureData[];
  faqs: fallback.FaqData[];
};

function fallbackContent(): SiteContent {
  return {
    source: "fallback",
    brand: fallback.brand,
    stats: fallback.stats,
    home: fallback.home,
    announcements: fallback.announcements.filter((a) => a.active),
    servicePages: [...fallback.servicePages].sort((a, b) => a.sort - b.sort),
    plans: fallback.plans.filter((p) => p.active),
    cases: fallback.cases,
    clients: fallback.clients,
    products: fallback.products,
    incubatorFeatures: fallback.incubatorFeatures,
    faqs: fallback.faqs,
  };
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error(`DB timeout after ${ms}ms`)), ms)),
  ]);
}

async function loadFromDb(): Promise<SiteContent | null> {
  const db = getDb();
  if (!db) return null;
  const s = schema;
  const [settingsRows, ann, pages, planRows, caseRows, clientRows, productRows, incRows, faqRows] =
    await withTimeout(
      Promise.all([
        db.select().from(s.settings),
        db.select().from(s.announcements).where(eq(s.announcements.active, true)).orderBy(asc(s.announcements.sort)),
        db.select().from(s.servicePages).where(eq(s.servicePages.active, true)).orderBy(asc(s.servicePages.sort)),
        db.select().from(s.plans).where(eq(s.plans.active, true)).orderBy(asc(s.plans.sort)),
        db.select().from(s.cases).where(eq(s.cases.active, true)).orderBy(asc(s.cases.sort)),
        db.select().from(s.clients).where(eq(s.clients.active, true)).orderBy(asc(s.clients.sort)),
        db.select().from(s.products).where(eq(s.products.active, true)).orderBy(asc(s.products.sort)),
        db.select().from(s.incubatorFeatures).orderBy(asc(s.incubatorFeatures.sort)),
        db.select().from(s.faqs).where(eq(s.faqs.active, true)).orderBy(asc(s.faqs.sort)),
      ]),
      Number(process.env.DB_QUERY_TIMEOUT_MS ?? 6000),
    );

  // 資料庫還沒 seed：視為沒有內容，用靜態內容
  if (pages.length === 0 && settingsRows.length === 0) return null;

  const setting = <T,>(key: string, def: T): T =>
    (settingsRows.find((r) => r.key === key)?.value as T | undefined) ?? def;

  return {
    source: "database",
    brand: { ...fallback.brand, ...setting<Partial<Brand>>("brand", {}) },
    stats: setting("stats", fallback.stats),
    home: { ...fallback.home, ...setting<Partial<HomeCopy>>("home", {}) },
    announcements: ann.map((a) => ({ text: a.text, href: a.href })),
    servicePages: pages.length ? pages : fallback.servicePages,
    plans: planRows,
    cases: caseRows,
    clients: clientRows,
    products: productRows,
    incubatorFeatures: incRows,
    faqs: faqRows,
  };
}

/** 讀取整站內容（每次 render 只查一次）。DB 失敗一律退回靜態內容，build 不會因此失敗。 */
export const getContent = cache(async (): Promise<SiteContent> => {
  try {
    return (await loadFromDb()) ?? fallbackContent();
  } catch (err) {
    console.warn("[content] database unavailable, using fallback content:", (err as Error).message);
    return fallbackContent();
  }
});

export async function getServicePage(slug: string) {
  const c = await getContent();
  return c.servicePages.find((p) => p.slug === slug) ?? null;
}
