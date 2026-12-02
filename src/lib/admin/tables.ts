import "server-only";
import { schema } from "@/db/client";

export type FieldType = "text" | "textarea" | "number" | "boolean" | "json" | "select" | "readonly";
export type Field = { name: string; label: string; type: FieldType; options?: string[]; help?: string };
export type AdminTable = {
  key: string;
  label: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  table: any;
  pk: string;
  pkType: "number" | "string";
  list: string[];
  fields: Field[];
  orderBy: string;
  canCreate?: boolean;
  description?: string;
};

const sort: Field = { name: "sort", label: "排序（小的在前）", type: "number" };
const active: Field = { name: "active", label: "顯示在網站上", type: "boolean" };

export const adminTables: AdminTable[] = [
  {
    key: "announcements",
    label: "公告列",
    table: schema.announcements,
    pk: "id",
    pkType: "number",
    list: ["text", "active", "sort"],
    orderBy: "sort",
    fields: [
      { name: "text", label: "公告文字", type: "text" },
      { name: "href", label: "連結（可空白）", type: "text" },
      active,
      sort,
    ],
  },
  {
    key: "service_pages",
    label: "內容頁（代操／AI 工具／課程）",
    table: schema.servicePages,
    pk: "slug",
    pkType: "string",
    list: ["name", "kind", "slug", "active", "sort"],
    orderBy: "sort",
    description: "kind = service → /services/[slug]；tool → /ai-tools/[slug]；course → /courses/[slug]。每頁的 SEO 標題、內文、項目與常見問題。",
    fields: [
      { name: "kind", label: "類別", type: "select", options: ["service", "tool", "course"] },
      { name: "slug", label: "網址代稱（英文，建立後勿改）", type: "text" },
      { name: "name", label: "名稱", type: "text" },
      { name: "tagline", label: "副標（卡片上的小字）", type: "text" },
      { name: "externalUrl", label: "外部網址（產品站，可空白）", type: "text" },
      { name: "summary", label: "一句話摘要", type: "textarea" },
      { name: "seoTitle", label: "SEO 標題（<title>）", type: "text" },
      { name: "seoDescription", label: "SEO 描述（meta description）", type: "textarea" },
      { name: "h1", label: "H1", type: "text" },
      { name: "lead", label: "開場段落", type: "textarea" },
      { name: "items", label: "項目／功能 JSON", type: "json", help: '[{"name":"…","description":"…","href":"可省略"}]' },
      { name: "sections", label: "內文段落 JSON", type: "json", help: '[{"heading":"…","body":"…"}]' },
      { name: "faqs", label: "常見問題 JSON", type: "json", help: '[{"q":"…","a":"…"}]' },
      active,
      sort,
    ],
  },
  {
    key: "faqs",
    label: "首頁常見問題",
    table: schema.faqs,
    pk: "id",
    pkType: "number",
    list: ["question", "page", "active", "sort"],
    orderBy: "sort",
    fields: [
      { name: "page", label: "頁面", type: "select", options: ["home"] },
      { name: "question", label: "問題", type: "text" },
      { name: "answer", label: "回答", type: "textarea" },
      active,
      sort,
    ],
  },
  {
    key: "settings",
    label: "全站設定",
    table: schema.settings,
    pk: "key",
    pkType: "string",
    list: ["key", "updatedAt"],
    orderBy: "key",
    canCreate: false,
    description: "brand：公司與聯絡資訊；home：首頁標題與品牌敘述。",
    fields: [
      { name: "key", label: "設定鍵", type: "readonly" },
      { name: "value", label: "內容 JSON", type: "json" },
    ],
  },
  {
    key: "leads",
    label: "諮詢名單",
    table: schema.leads,
    pk: "id",
    pkType: "number",
    list: ["createdAt", "name", "phone", "storeName", "status"],
    orderBy: "createdAt",
    canCreate: false,
    fields: [
      { name: "createdAt", label: "時間", type: "readonly" },
      { name: "name", label: "姓名", type: "readonly" },
      { name: "phone", label: "電話", type: "readonly" },
      { name: "email", label: "Email", type: "readonly" },
      { name: "lineId", label: "LINE ID", type: "readonly" },
      { name: "storeName", label: "品牌／店名", type: "readonly" },
      { name: "storeType", label: "類型", type: "readonly" },
      { name: "interests", label: "想了解", type: "readonly" },
      { name: "message", label: "留言", type: "readonly" },
      { name: "sourcePath", label: "來源頁", type: "readonly" },
      { name: "status", label: "狀態", type: "select", options: ["new", "contacted", "qualified", "won", "lost"] },
      { name: "note", label: "內部備註", type: "textarea" },
    ],
  },
];

export function getAdminTable(key: string) {
  return adminTables.find((t) => t.key === key) ?? null;
}

export function displayValue(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (v instanceof Date) return v.toLocaleString("zh-TW", { timeZone: "Asia/Taipei" });
  if (typeof v === "boolean") return v ? "是" : "否";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}
