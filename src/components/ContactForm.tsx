"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Check } from "lucide-react";
import { submitLead, type LeadState } from "@/lib/leads";

const interests = ["廣告投放", "社群經營", "網站製作", "luredash", "lurechat", "lurebiz", "BeautyOS", "Meimate", "課程"];
const storeTypes = ["美業門店", "個人設計師", "零售 電商", "餐飲", "教育 課程", "企業品牌", "其他"];

const field =
  "mt-2 block w-full rounded-[12px] border border-line bg-white px-4 py-3 text-[16px] text-ink placeholder:text-muted/70 transition-[border-color,box-shadow] duration-250 focus:border-terra focus:shadow-[0_0_0_3px_rgb(177_78_60/0.16)] focus:outline-none";

export function ContactForm() {
  const [state, action, pending] = useActionState<LeadState, FormData>(submitLead, { ok: false, message: "" });
  if (state.ok) {
    return (
      <div role="status" className="rounded-[18px] border border-line bg-surface p-8 md:p-10">
        <span className="inline-grid h-10 w-10 place-items-center rounded-full bg-lure text-white">
          <Check className="h-5 w-5" strokeWidth={2.5} />
        </span>
        <p className="t-h3 mt-4">諮詢已送出</p>
        <p className="mt-2.5 text-[15px] text-body">{state.message}</p>
      </div>
    );
  }
  const err = (k: string) =>
    state.errors?.[k] ? (
      <span id={`${k}-err`} className="mt-1.5 block text-[13px] font-medium text-lure">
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
      <label className="text-[14px] font-medium text-body">
        姓名 <span className="text-lure">*</span>
        <input name="name" required autoComplete="name" className={field} aria-invalid={!!state.errors?.name} aria-describedby="name-err" />
        {err("name")}
      </label>
      <label className="text-[14px] font-medium text-body">
        電話 <span className="text-lure">*</span>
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
      <label className="text-[14px] font-medium text-body">
        Email
        <input name="email" type="email" autoComplete="email" className={field} aria-invalid={!!state.errors?.email} aria-describedby="email-err" />
        {err("email")}
      </label>
      <label className="text-[14px] font-medium text-body">
        LINE ID
        <input name="lineId" className={field} />
      </label>
      <label className="text-[14px] font-medium text-body">
        品牌或店名
        <input name="storeName" autoComplete="organization" className={field} />
      </label>
      <label className="text-[14px] font-medium text-body">
        類型
        <select name="storeType" className={field} defaultValue="">
          <option value="">請選擇</option>
          {storeTypes.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <fieldset className="sm:col-span-2">
        <legend className="text-[14px] font-medium text-body">想了解的服務 可複選</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {interests.map((i) => (
            <label key={i} className="cursor-pointer">
              <input type="checkbox" name="interests" value={i} className="peer sr-only" />
              <span className="inline-block rounded-full border border-line bg-white px-4 py-2 text-[14px] font-medium text-body transition-[background-color,border-color,color] duration-200 hover:border-ink peer-checked:border-obsidian peer-checked:bg-obsidian peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-ink">
                {i}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="text-[14px] font-medium text-body sm:col-span-2">
        想先讓我們知道的事
        <textarea name="message" rows={5} className={field} placeholder="例如 目前的狀況 想改善的地方 預算範圍" />
      </label>
      <label className="flex items-start gap-3 text-[14px] text-body sm:col-span-2">
        <input type="checkbox" name="consent" className="mt-1 h-4 w-4 accent-[var(--color-lure)]" aria-describedby="consent-err" />
        <span>
          我同意 LURE 吸引力依
          <Link href="/privacy" className="mx-1 font-semibold text-ink underline underline-offset-4">
            隱私權政策
          </Link>
          使用以上資料與我聯繫
          {err("consent")}
        </span>
      </label>
      <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
        <button type="submit" disabled={pending} className="btn btn-lure disabled:opacity-60" data-magnetic="0.18">
          {pending ? "送出中" : "送出諮詢"}
        </button>
        {state.message && (
          <p role="alert" className="text-[14px] font-medium text-lure">
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
