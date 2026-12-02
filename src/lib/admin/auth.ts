import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const ADMIN_COOKIE = "lure_admin";

function token(password: string) {
  return createHmac("sha256", password).update("lure-admin-session-v1").digest("hex");
}

export function adminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length >= 8);
}

export function checkPassword(input: string) {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return false;
  const a = Buffer.from(token(input));
  const b = Buffer.from(token(pw));
  return a.length === b.length && timingSafeEqual(a, b);
}

export function sessionValue() {
  return token(process.env.ADMIN_PASSWORD ?? "");
}

export async function isAdmin() {
  if (!adminConfigured()) return false;
  const c = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!c) return false;
  const a = Buffer.from(c);
  const b = Buffer.from(sessionValue());
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin");
}
