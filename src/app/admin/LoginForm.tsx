"use client";

import { useActionState } from "react";
import { login } from "@/lib/admin/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form action={action} className="mx-auto mt-16 max-w-sm rounded-[24px] bg-paper p-8 shadow-[0_12px_40px_rgb(255_107_44/0.07)]">
      <h1 className="text-xl font-medium">登入後台</h1>
      <label className="mt-6 block text-sm text-stone">
        管理密碼
        <input name="password" type="password" required autoComplete="current-password" className="mt-2 block w-full rounded-xl border border-hairline px-4 py-3 text-base" />
      </label>
      {state.error && <p role="alert" className="mt-3 text-sm text-lure-ink">{state.error}</p>}
      <button disabled={pending} className="btn btn-ink mt-6 w-full justify-center">{pending ? "登入中…" : "登入"}</button>
    </form>
  );
}
