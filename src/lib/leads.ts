"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { getDb, schema } from "@/db/client";

export type LeadState = { ok: boolean; message: string; errors?: Record<string, string> };

const LeadSchema = z.object({
  name: z.string().trim().min(1, "請填寫姓名").max(60),
  phone: z
    .string()
    .trim()
    .min(8, "請填寫可聯絡的電話")
    .max(20)
    .regex(/^[0-9+\-()# ]+$/, "電話格式不正確"),
  email: z.union([z.literal(""), z.string().trim().email("Email 格式不正確")]).optional(),
  lineId: z.string().trim().max(60).optional(),
  storeName: z.string().trim().max(80).optional(),
  storeType: z.string().trim().max(40).optional(),
  interests: z.array(z.string().max(40)).max(10).default([]),
  message: z.string().trim().max(2000).optional(),
  sourcePath: z.string().max(200).optional(),
  consent: z.literal("on", { message: "請同意隱私權政策" }),
});

// 簡單的記憶體節流：同一 IP 每 10 分鐘最多 5 筆
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const arr = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > 5;
}

export async function submitLead(_prev: LeadState, form: FormData): Promise<LeadState> {
  // 蜜罐欄位：機器人才會填
  if (form.get("company_website")) return { ok: true, message: "已收到，我們會盡快與你聯繫。" };

  const parsed = LeadSchema.safeParse({
    name: form.get("name"),
    phone: form.get("phone"),
    email: form.get("email") ?? "",
    lineId: form.get("lineId") ?? undefined,
    storeName: form.get("storeName") ?? undefined,
    storeType: form.get("storeType") ?? undefined,
    interests: form.getAll("interests").map(String),
    message: form.get("message") ?? undefined,
    sourcePath: form.get("sourcePath") ?? undefined,
    consent: form.get("consent"),
  });
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
    return { ok: false, message: "有欄位需要修正，請確認後再送出。", errors };
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limited(ip)) return { ok: false, message: "送出次數太多，請稍後再試，或直接加 LINE 諮詢。" };

  const db = getDb();
  if (!db) {
    console.warn("[lead] DATABASE_URL 未設定，諮詢未儲存：", parsed.data.name);
    return { ok: false, message: "表單暫時無法儲存，請改用 LINE 或來電 02-2522-3061，我們會立即回覆。" };
  }
  try {
    const { consent: _c, email, ...rest } = parsed.data;
    await db.insert(schema.leads).values({ ...rest, email: email || null });
    return { ok: true, message: "已收到你的諮詢，顧問會在上班時間（週一至週五 09:00–18:00）與你聯繫。" };
  } catch (e) {
    console.error("[lead] insert failed", e);
    return { ok: false, message: "表單暫時無法儲存，請改用 LINE 或來電 02-2522-3061，我們會立即回覆。" };
  }
}
