// 新詢問通知：案件建立後，推播到綁定的 LINE 員工群組。
// 綁定方式：後台產生 6 位數綁定碼（30 分鐘有效），在員工群組輸入「綁定通知 123456」。
// 這樣只有能登入後台的人，才能決定通知送到哪個群組。
import crypto from "node:crypto";
import type { EventResult, LineApi, Log } from "./handler";
import { PLAN_NAMES } from "./screens";
import type { CaseRow, Store } from "./store";

export const INTENTS: Record<string, string> = {
  trial: "申請試用", buy: "想訂閱", human: "找真人客服", inquiry: "官網詢問", audit: "健檢後想了解建議", ticket: "報價需求",
};
const BIND_TTL = 30 * 60_000;
const OA_CHAT = "https://chat.line.biz/";

export function caseLabel(c: Pick<CaseRow, "intent" | "plan">): string {
  const plan = c.plan === "website" ? "" : c.plan ? `（${PLAN_NAMES[c.plan] ?? c.plan}）` : "";
  return (INTENTS[c.intent] ?? c.intent) + plan;
}

export function notifyText(c: CaseRow, name: string | null): string {
  const time = new Date(c.created_at).toLocaleString("zh-TW", { timeZone: "Asia/Taipei", hour12: false });
  return [
    `新詢問 #${c.id}：${caseLabel(c)}`,
    `顧客：${name ?? "（LINE 名稱讀取失敗）"}`,
    c.summary?.source ? `來源：官網 ${c.summary.source}` : null,
    `時間：${time}`,
    `回覆：${OA_CHAT}`,
  ].filter(Boolean).join("\n");
}

export function createNotifier(opts: { store: Store; line: LineApi; log?: Log; now?: () => number }) {
  const { store, line } = opts;
  const log: Log = opts.log ?? (() => {});
  const now = opts.now ?? (() => Date.now());

  /** 案件建立後：讀顧客的 LINE 名稱（存在案件上），再推播到員工群組。 */
  async function onCase(c: CaseRow, userId: string) {
    const name = (await line.displayName?.(userId).catch(() => null)) ?? null;
    if (name) await store.setCaseName(c.id, name);
    const group = await store.getSetting("notify_group");
    if (!group || !line.push) return;
    await line.push(group, [{ type: "text", text: notifyText(c, name) }]);
    log("notified", { case: c.id, intent: c.intent });
  }

  async function newBindCode(): Promise<string> {
    const code = String(crypto.randomInt(100000, 1000000));
    await store.setSetting("bind_code", `${code}:${now() + BIND_TTL}`);
    return code;
  }

  /** 群組訊息：只處理「綁定通知 123456」和「解除通知」。 */
  async function onGroup(ev: any): Promise<EventResult> {
    const groupId: string | undefined = ev?.source?.groupId;
    const text = ev?.type === "message" && ev.message?.type === "text" ? String(ev.message.text ?? "").trim() : "";
    if (!groupId || !text) return { result: "group-ignored" };
    const reply = (t: string) => (ev.replyToken ? line.reply(ev.replyToken, [{ type: "text", text: t }]) : Promise.resolve());
    const bind = /^綁定通知\s*(\d{6})$/.exec(text);
    if (bind) {
      const [code, until] = ((await store.getSetting("bind_code")) ?? "").split(":");
      if (!code || code !== bind[1] || now() > Number(until)) {
        await reply("綁定碼不正確或已過期。請在後台重新產生綁定碼。");
        return { result: "group-bind-rejected", act: "bind" };
      }
      await store.setSetting("notify_group", groupId);
      await store.setSetting("bind_code", null);
      await reply("已設定：之後官方帳號的新詢問，會通知到這個群組。");
      return { result: "group-bound", act: "bind" };
    }
    if (text === "解除通知" && (await store.getSetting("notify_group")) === groupId) {
      await store.setSetting("notify_group", null);
      await reply("已解除：這個群組不會再收到新詢問通知。");
      return { result: "group-unbound", act: "unbind" };
    }
    return { result: "group-ignored" };
  }

  async function test(): Promise<boolean> {
    const group = await store.getSetting("notify_group");
    if (!group || !line.push) return false;
    await line.push(group, [{ type: "text", text: "測試通知：lure 後台可以傳訊息到這個群組。" }]);
    return true;
  }

  return { onCase, onGroup, newBindCode, test };
}
