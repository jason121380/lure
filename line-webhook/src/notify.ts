// 新詢問通知：案件建立後，推播到後台勾選的 LINE 群組。
// 官方帳號加入群組（join）或群組裡有人傳訊息時，記下這個群組；離開（leave）時移除。
// LINE 沒有「列出所有群組」的 API，所以早就加入的群組，要等群組裡有人傳訊息才會出現。
// 加入群組不會自動收到通知：只有能登入後台的人，才能勾選要推播的群組。
import type { EventResult, LineApi, Log } from "./handler";
import { PLAN_NAMES } from "./screens";
import type { CaseRow, Store } from "./store";

export type Group = { id: string; name: string | null; joined: string; notify: boolean };

export const INTENTS: Record<string, string> = {
  trial: "申請試用", buy: "想訂閱", human: "找真人客服", inquiry: "官網詢問", audit: "健檢後想了解建議", ticket: "報價需求",
};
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

  async function groups(): Promise<Group[]> {
    try { return Object.values(JSON.parse((await store.getSetting("groups")) ?? "{}")); } catch { return []; }
  }
  async function saveGroups(list: Group[]) {
    await store.setSetting("groups", JSON.stringify(Object.fromEntries(list.map((g) => [g.id, g]))));
  }

  async function pushAll(text: string): Promise<number> {
    const targets = (await groups()).filter((g) => g.notify);
    if (!line.push) return 0;
    let sent = 0;
    for (const g of targets) {
      try { await line.push(g.id, [{ type: "text", text }]); sent++; } catch (e: any) { log("notify_failed", { err: String(e?.message ?? e).slice(0, 60) }); }
    }
    return sent;
  }

  /** 案件建立後：讀顧客的 LINE 名稱（存在案件上），再推播到勾選的群組。 */
  async function onCase(c: CaseRow, userId: string) {
    const name = (await line.displayName?.(userId).catch(() => null)) ?? null;
    if (name) await store.setCaseName(c.id, name);
    const sent = await pushAll(notifyText(c, name));
    if (sent) log("notified", { case: c.id, intent: c.intent, groups: sent });
  }

  /** 群組事件：記下官方帳號在哪些群組（加入、有人傳訊息），離開時移除。不回覆群組。 */
  async function onGroup(ev: any): Promise<EventResult> {
    const id: string | undefined = ev?.source?.groupId;
    if (!id) return { result: "group-ignored" };
    const list = await groups();
    const i = list.findIndex((g) => g.id === id);
    if (ev.type === "leave") {
      if (i >= 0) { list.splice(i, 1); await saveGroups(list); }
      return { result: "group-left" };
    }
    if (i >= 0 && list[i].name) return { result: "group-ignored" };
    const name = (await line.groupName?.(id).catch(() => null)) ?? null;
    if (i >= 0) list[i].name = name;
    else list.push({ id, name, joined: new Date(now()).toISOString(), notify: false });
    await saveGroups(list);
    return { result: "group-seen" };
  }

  /** 後台：設定要推播的群組（勾選的 id）。不在清單裡的 id 會被忽略。 */
  async function setTargets(ids: string[]) {
    const list = await groups();
    for (const g of list) g.notify = ids.includes(g.id);
    await saveGroups(list);
  }

  async function test(): Promise<number> {
    return pushAll("測試通知：lure 後台可以傳訊息到這個群組。");
  }

  return { onCase, onGroup, groups, setTargets, test };
}
