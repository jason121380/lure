import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

/** 全站設定（key/value）：品牌敘述、聯絡資訊、首頁數字等 */
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

/** 頂部公告列 */
export const announcements = pgTable("announcements", {
  id: serial("id").primaryKey(),
  text: text("text").notNull(),
  href: text("href"),
  active: boolean("active").default(true).notNull(),
  sort: integer("sort").default(0).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type ContentSection = { heading: string; body: string };
export type ServiceItem = { name: string; description: string; href?: string };
export type Faq = { q: string; a: string };

/**
 * 內容頁（v3）：kind = service → /services/[slug]、tool → /ai-tools/[slug]、course → /courses/[slug]
 * 每頁對準一組搜尋意圖。（表名沿用 v2 的 service_pages，避免破壞性 migration）
 */
export const servicePages = pgTable("service_pages", {
  slug: text("slug").primaryKey(),
  kind: text("kind").default("service").notNull(),
  name: text("name").notNull(),
  tagline: text("tagline").default("").notNull(),
  externalUrl: text("external_url"),
  summary: text("summary").notNull(),
  seoTitle: text("seo_title").notNull(),
  seoDescription: text("seo_description").notNull(),
  h1: text("h1").notNull(),
  lead: text("lead").notNull(),
  items: jsonb("items").$type<ServiceItem[]>().default([]).notNull(),
  sections: jsonb("sections").$type<ContentSection[]>().default([]).notNull(),
  faqs: jsonb("faqs").$type<Faq[]>().default([]).notNull(),
  active: boolean("active").default(true).notNull(),
  sort: integer("sort").default(0).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export type PlanFeature = { text: string; bonus?: boolean };

/** 服務方案（/pricing） */
export const plans = pgTable("plans", {
  id: serial("id").primaryKey(),
  groupSlug: text("group_slug").notNull(),
  groupName: text("group_name").notNull(),
  name: text("name").notNull(),
  summary: text("summary").default("").notNull(),
  features: jsonb("features").$type<PlanFeature[]>().default([]).notNull(),
  originalPrice: integer("original_price"),
  price: integer("price").notNull(),
  unit: text("unit").default("月").notNull(),
  note: text("note"),
  ctaUrl: text("cta_url").notNull(),
  highlight: boolean("highlight").default(false).notNull(),
  active: boolean("active").default(true).notNull(),
  sort: integer("sort").default(0).notNull(),
});

/** 成功案例 */
export const cases = pgTable("cases", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  metricValue: text("metric_value").notNull(),
  metricLabel: text("metric_label").notNull(),
  services: jsonb("services").$type<string[]>().default([]).notNull(),
  description: text("description").notNull(),
  image: text("image").notNull(),
  imageWidth: integer("image_width").notNull(),
  imageHeight: integer("image_height").notNull(),
  alt: text("alt").notNull(),
  active: boolean("active").default(true).notNull(),
  sort: integer("sort").default(0).notNull(),
});

/** 合作品牌 logo 牆 */
export const clients = pgTable("clients", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  logo: text("logo").notNull(),
  active: boolean("active").default(true).notNull(),
  sort: integer("sort").default(0).notNull(),
});

/** 自研產品目錄（/directory）：含設計師一頁式網站入口 */
export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  category: text("category").notNull(),
  name: text("name").notNull(),
  tagline: text("tagline").notNull(),
  description: text("description").notNull(),
  url: text("url").notNull(),
  active: boolean("active").default(true).notNull(),
  sort: integer("sort").default(0).notNull(),
});

/** 創業孵化器九大支援 */
export const incubatorFeatures = pgTable("incubator_features", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  icon: text("icon").default("sparkles").notNull(),
  sort: integer("sort").default(0).notNull(),
});

/** 常見問題（page = home / pricing / ...） */
export const faqs = pgTable("faqs", {
  id: serial("id").primaryKey(),
  page: text("page").default("home").notNull(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  active: boolean("active").default(true).notNull(),
  sort: integer("sort").default(0).notNull(),
});

/** 聯絡表單／諮詢名單 */
export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  lineId: text("line_id"),
  storeName: text("store_name"),
  storeType: text("store_type"),
  interests: jsonb("interests").$type<string[]>().default([]).notNull(),
  message: text("message"),
  sourcePath: text("source_path"),
  utm: jsonb("utm").$type<Record<string, string>>(),
  status: text("status").default("new").notNull(),
  note: text("note"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
