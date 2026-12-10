"use client";

import Link from "next/link";
import { useActionState } from "react";
import { submitLead, type LeadState } from "@/lib/leads";

const interests = ["廣告投放", "社群內容", "官網建置", "luredash", "lurechat", "lurebiz", "BeautyOS", "Meimate", "美業學院"];
const storeTypes = ["美業門店", "個人設計師", "零售 電商", "餐飲", "教育 課程", "企業品牌", "其他"];

const field = "field";
const label = "field-label";

export function ContactForm() {
  const [state, action, pending] = useActionState<LeadState, FormData>(submitLead, { ok: false, message: "" });
  if (state.ok) {
    return (
      <div role="status" className="border-t border-line pt-8">
        <p className="idx">
          <span className="dot" aria-hidden />
          <span>已送出</span>
        </p>
        <p className="t-h3 mt-5">謝謝你的來信</p>
        <p className="t-body mt-3">{state.message}</p>
      </div>
    );
  }
  const err = (k: string) =>
    state.errors?.[k] ? (
      <span id={`${k}-err`} className="mt-2 block text-[13px] font-normal tracking-[0.04em] text-ink">
        {state.errors[k]}
      </span>
    ) : null;

  return (
    <form action={action} className="grid gap-x-10 gap-y-9 sm:grid-cols-2" noValidate>
      <input type="hidden" name="sourcePath" value="/contact" />
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          公司網站
          <input name="company_website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label className={label}>
        姓名 <span className="text-bronze" aria-hidden>*</span>
        <input name="name" required autoComplete="name" className={field} aria-invalid={!!state.errors?.name} aria-describedby="name-err" />
        {err("name")}
      </label>
      <label className={label}>
        電話 <span className="text-bronze" aria-hidden>*</span>
        <input
          name="phone"
          required
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          className={field}
          aria-invalid={!!state.errors?.phone}
          aria-describedby="phone-err"
        />
        {err("phone")}
      </label>
      <label className={label}>
        Email
        <input name="email" type="email" autoComplete="email" className={field} aria-invalid={!!state.errors?.email} aria-describedby="email-err" />
        {err("email")}
      </label>
      <label className={label}>
        LINE ID
        <input name="lineId" className={field} />
      </label>
      <label className={label}>
        品牌或店名
        <input name="storeName" autoComplete="organization" className={field} />
      </label>
      <label className={label}>
        類型
        <select name="storeType" className={field} defaultValue="">
          <option value="">請選擇</option>
          {storeTypes.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <fieldset className="sm:col-span-2">
        <legend className={label}>想了解的項目 可複選</legend>
        <div className="mt-4 flex flex-wrap gap-2">
          {interests.map((i) => (
            <label key={i} className="cursor-pointer">
              <input type="checkbox" name="interests" value={i} className="peer sr-only" />
              <span className="chip">
                {i}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className={`${label} sm:col-span-2`}>
        想先讓我們知道的事
        <textarea name="message" rows={4} className={`${field} resize-y`} placeholder="例如 目前的狀況 想調整的地方 預算範圍" />
      </label>
      <label className="flex items-start gap-3 text-[14px] leading-[1.9] text-stone sm:col-span-2">
        <input type="checkbox" name="consent" className="mt-1.5 h-4 w-4 shrink-0 accent-[var(--color-ink)]" aria-describedby="consent-err" />
        <span>
          我同意 LURE 吸引力依
          <Link href="/privacy" className="u-link mx-1 text-ink">
            隱私權政策
          </Link>
          使用以上資料與我聯繫
          {err("consent")}
        </span>
      </label>
      <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
        <button type="submit" disabled={pending} className="btn-solid disabled:opacity-60">
          {pending ? "送出中" : "送出諮詢"}
          <i aria-hidden />
        </button>
        {state.message && (
          <p role="alert" className="text-[14px] tracking-[0.04em] text-ink">
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
