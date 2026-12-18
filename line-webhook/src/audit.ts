// 免費健檢計算：建議規則依官網 audit/audit.js 的 recommendation()，對應 copy.json 的 5 個 insights。

export type AuditInput = { budget: number; messages: number; bookings: number; visits: number; ticket: number };
export type AuditResult = {
  score: number | null;
  bookingRate: string;
  visitRate: string;
  cac: string;
  roas: string;
  insight: "no_messages" | "high_no_show" | "high_cac" | "unbooked" | "all_arrived";
  /** 建議類別對應的工具（audit_next 的 tool 參數） */
  tool: string;
  /** unbooked 文案用：私訊後還沒預約的人數 */
  unbooked: number;
};

export const AUDIT_KEYS = ["budget", "messages", "bookings", "visits", "ticket"] as const;
export const AUDIT_MAX = 1_000_000_000;
const NA = "無法計算";

const INSIGHT_TOOL: Record<AuditResult["insight"], string> = {
  no_messages: "luredash",
  high_no_show: "meimate-mobile",
  high_cac: "luredash",
  unbooked: "lurechat",
  all_arrived: "lurebiz",
};

/** 文字 → 非負整數。接受全形數字、千分位逗號、空白、NT$、元／人等單位；其餘回 null。 */
export function parseNumber(input: unknown): number | null {
  if (typeof input !== "string" && typeof input !== "number") return null;
  let s = String(input).normalize("NFKC").trim();
  s = s.replace(/^(NT\$|NTD|\$)/i, "").replace(/(元|塊|人|位|個|NTD)$/i, "").replace(/[,\s]/g, "");
  if (!/^\d{1,10}$/.test(s)) return null;
  const n = Number(s);
  return n <= AUDIT_MAX ? n : null;
}

/** 第 n 題（1-based）的答案是否合理；回 false 時重問同一題。 */
export function checkAnswer(n: number, value: number, prev: Partial<AuditInput>): boolean {
  if (n === 3 && prev.messages !== undefined && value > prev.messages) return false;
  if (n === 4 && prev.bookings !== undefined && value > prev.bookings) return false;
  return true;
}

const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) + "%" : NA);
const money = (n: number) => "NT$" + Math.round(n).toLocaleString("en-US");
const ratio = (a: number, b: number) => (b ? String(Number((a / b).toFixed(1))) : NA);

export function computeAudit(v: AuditInput): AuditResult {
  const { budget, messages, bookings, visits, ticket } = v;
  let insight: AuditResult["insight"];
  if (!messages) insight = "no_messages";
  else if (bookings > visits && (bookings - visits) / bookings >= (messages - bookings) / messages) insight = "high_no_show";
  else if (budget && visits && visits * ticket < budget) insight = "high_cac";
  else if (messages > bookings) insight = "unbooked";
  else insight = "all_arrived";

  const score = messages && bookings ? Math.round(((bookings / messages + visits / bookings) / 2) * 100) : null;
  return {
    score,
    bookingRate: pct(bookings, messages),
    visitRate: pct(visits, bookings),
    cac: visits ? money(budget / visits) : NA,
    roas: ratio(visits * ticket, budget),
    insight,
    tool: INSIGHT_TOOL[insight],
    unbooked: Math.max(0, messages - bookings),
  };
}
