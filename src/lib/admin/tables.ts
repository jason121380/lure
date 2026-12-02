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
    label: "服務頁",
    table: schema.servicePages,
    pk: "slug",
    pkType: "string",
    list: ["name", "slug", "active", "sort"],
    orderBy: "sort",
    description: "每個服務頁的 SEO 標題、內文、項目與常見問題。網址 /services/[slug]。",
    fields: [
      { name: "slug", label: "網址代稱（英文，建立後勿改）", type: "text" },
      { name: "name", label: "服務名稱", type: "text" },
      { name: "summary", label: "一句話摘要", type: "textarea" },
      { name: "seoTitle", label: "SEO 標題（<title>）", type: "text" },
      { name: "seoDescription", label: "SEO 描述（meta description）", type: "textarea" },
      { name: "h1", label: "H1（用「｜」分行）", type: "text" },
      { name: "lead", label: "開場段落", type: "textarea" },
      { name: "items", label: "服務項目 JSON", type: "json", help: '[{"name":"…","description":"…","href":"可省略"}]' },
      { name: "sections", label: "內文段落 JSON", type: "json", help: '[{"heading":"…","body":"…"}]' },
      { name: "faqs", label: "常見問題 JSON", type: "json", help: '[{"q":"…","a":"…"}]' },
      active,
      sort,
    ],
  },
  {
    key: "plans",
    label: "服務方案",
    table: schema.plans,
    pk: "id",
    pkType: "number",
    list: ["groupName", "name", "price", "active", "sort"],
    orderBy: "sort",
    fields: [
      { name: "groupSlug", label: "方案群組代稱（designer / digital-marketing / systems）", type: "text" },
      { name: "groupName", label: "方案群組名稱", type: "text" },
      { name: "name", label: "方案名稱", type: "text" },
      { name: "summary", label: "摘要", type: "textarea" },
      { name: "features", label: "內容 JSON", type: "json", help: '[{"text":"…","bonus":true}]' },
      { name: "originalPrice", label: "原價", type: "number" },
      { name: "price", label: "售價", type: "number" },
      { name: "unit", label: "單位", type: "text" },
      { name: "note", label: "備註", type: "text" },
      { name: "ctaUrl", label: "按鈕連結", type: "text" },
      { name: "highlight", label: "主打（深色卡片）", type: "boolean" },
      active,
      sort,
    ],
  },
  {
    key: "cases",
    label: "成功案例",
    table: schema.cases,
    pk: "id",
    pkType: "number",
    list: ["name", "category", "metricValue", "active", "sort"],
    orderBy: "sort",
    fields: [
      { name: "slug", label: "代稱（英文）", type: "text" },
      { name: "name", label: "品牌名稱", type: "text" },
      { name: "category", label: "類別", type: "text" },
      { name: "metricValue", label: "數字（如 837%）", type: "text" },
      { name: "metricLabel", label: "數字說明", type: "text" },
      { name: "services", label: "合作項目 JSON", type: "json", help: '["社群代操","廣告代操"]' },
      { name: "description", label: "描述", type: "textarea" },
      { name: "image", label: "圖片路徑（/images/cases/…）", type: "text" },
      { name: "imageWidth", label: "圖片寬", type: "number" },
      { name: "imageHeight", label: "圖片高", type: "number" },
      { name: "alt", label: "圖片替代文字", type: "text" },
      active,
      sort,
    ],
  },
  {
    key: "clients",
    label: "合作品牌 logo",
    table: schema.clients,
    pk: "id",
    pkType: "number",
    list: ["name", "logo", "active", "sort"],
    orderBy: "sort",
    fields: [
      { name: "name", label: "品牌名稱", type: "text" },
      { name: "logo", label: "logo 路徑（/images/client/…）", type: "text" },
      active,
      sort,
    ],
  },
  {
    key: "products",
    label: "產品目錄",
    table: schema.products,
    pk: "id",
    pkType: "number",
    list: ["category", "name", "url", "active", "sort"],
    orderBy: "sort",
    fields: [
      { name: "category", label: "分類", type: "text" },
      { name: "name", label: "名稱", type: "text" },
      { name: "tagline", label: "副標", type: "text" },
      { name: "description", label: "說明", type: "textarea" },
      { name: "url", label: "網址", type: "text" },
      active,
      sort,
    ],
  },
  {
    key: "incubator_features",
    label: "創業孵化器",
    table: schema.incubatorFeatures,
    pk: "id",
    pkType: "number",
    list: ["title", "description", "sort"],
    orderBy: "sort",
    fields: [
      { name: "title", label: "標題", type: "text" },
      { name: "description", label: "說明", type: "textarea" },
      { name: "icon", label: "圖示", type: "select", options: ["crown", "target", "laptop", "users", "package", "pie", "scale", "graduation", "sparkles"] },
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
    description: "brand：公司與聯絡資訊；stats：首頁數字；home：首頁標題與品牌敘述。",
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
      { name: "storeName", label: "店名", type: "readonly" },
      { name: "storeType", label: "店型", type: "readonly" },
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
