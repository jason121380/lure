"use client";

import Link from "next/link";
import { useActionState } from "react";
import { submitLead, type LeadState } from "@/lib/leads";

const interests = ["廣告投放", "社群經營與內容", "設計師一頁式網站", "LURE AI 系統", "美業經營顧問", "行銷課程", "創業孵化器"];
const storeTypes = ["美髮沙龍", "個人設計師", "美容 SPA", "美睫紋繡", "頭皮護理", "除毛護膚", "其他美業"];

const field = "mt-2 block w-full rounded-[14px] border border-hairline bg-paper px-4 py-3 text-[16px] transition-colors focus:border-ink focus:outline-none";

export function ContactForm() {
  const [state, action, pending] = useActionState<LeadState, FormData>(submitLead, { ok: false, message: "" });
  if (state.ok) {
    return (
      <div role="status" className="rounded-card border border-hairline bg-porcelain p-10">
        <p className="t-h3">諮詢已送出</p>
        <p className="mt-3 text-stone">{state.message}</p>
      </div>
    );
  }
  const err = (k: string) =>
    state.errors?.[k] ? (
      <span id={`${k}-err`} className="mt-1.5 block text-[13px] text-lure-ink">
        {state.errors[k]}
      </span>
    ) : null;
  return (
    <form action={action} className="grid gap-6 sm:grid-cols-2" noValidate>
      <input type="hidden" name="sourcePath" value="/contact" />
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          公司網站
          <input name="company_website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label className="text-[14px] text-stone">
        姓名 <span className="text-lure-ink">*</span>
        <input name="name" required autoComplete="name" className={field} aria-invalid={!!state.errors?.name} aria-describedby="name-err" />
        {err("name")}
      </label>
      <label className="text-[14px] text-stone">
        電話 <span className="text-lure-ink">*</span>
        <input name="phone" required type="tel" inputMode="tel" autoComplete="tel" className={field} aria-invalid={!!state.errors?.phone} aria-describedby="phone-err" />
        {err("phone")}
      </label>
      <label className="text-[14px] text-stone">
        Email
        <input name="email" type="email" autoComplete="email" className={field} aria-invalid={!!state.errors?.email} aria-describedby="email-err" />
        {err("email")}
      </label>
      <label className="text-[14px] text-stone">
        LINE ID
        <input name="lineId" className={field} />
      </label>
      <label className="text-[14px] text-stone">
        店名或品牌
        <input name="storeName" autoComplete="organization" className={field} />
      </label>
      <label className="text-[14px] text-stone">
        店型
        <select name="storeType" className={field} defaultValue="">
          <option value="">請選擇</option>
          {storeTypes.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <fieldset className="sm:col-span-2">
        <legend className="text-[14px] text-stone">想了解的服務（可複選）</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {interests.map((i) => (
            <label key={i} className="cursor-pointer">
              <input type="checkbox" name="interests" value={i} className="peer sr-only" />
              <span className="inline-block rounded-full border border-hairline px-4 py-2 text-[14px] transition-colors peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-lure">
                {i}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="text-[14px] text-stone sm:col-span-2">
        想先讓我們知道的事
        <textarea name="message" rows={5} className={field} placeholder="例如：目前每月預約數、想改善的地方、預算範圍" />
      </label>
      <label className="flex items-start gap-3 text-[14px] text-stone sm:col-span-2">
        <input type="checkbox" name="consent" className="mt-1 h-4 w-4 accent-[var(--color-lure)]" aria-describedby="consent-err" />
        <span>
          我同意 LURE 吸引力依
          <Link href="/privacy" className="link-u mx-1 text-ink">隱私權政策</Link>
          使用以上資料與我聯繫。
          {err("consent")}
        </span>
      </label>
      <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
        <button type="submit" disabled={pending} className="btn btn-primary disabled:opacity-60" data-magnetic="0.2">
          {pending ? "送出中…" : "送出諮詢"}
        </button>
        {state.message && (
          <p role="alert" className="text-[14px] text-lure-ink">
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
