// 新詢問通知：案件建立後，推播到後台勾選的 LINE 群組。
// 官方帳號加入群組（join）或群組裡有人傳訊息時，記下這個群組；離開（leave）時移除。
// LINE 沒有「列出所有群組」的 API，所以早就加入的群組，要等群組裡有人傳訊息才會出現。
// 加入群組不會自動收到通知：只有能登入後台的人，才能勾選要推播的群組。
import type { EventResult, LineApi, Log } from "./handler";
import { DEFAULT_BASE, PLAN_NAMES } from "./screens";
import type { CaseRow, Store } from "./store";

export type Group = { id: string; name: string | null; joined: string; notify: boolean };

export const INTENTS: Record<string, string> = {
  trial: "申請試用", buy: "想訂閱", human: "找真人客服", inquiry: "官網詢問", audit: "健檢後想了解建議", ticket: "報價需求",
};
/** 官方帳號 @622mpcjb 在 LINE OA Manager 的聊天首頁。 */
export const OA_CHAT = "https://chat.line.biz/U5f4693af9b10f97be975a5df9e0d99ba";

export function caseLabel(c: Pick<CaseRow, "intent" | "plan">): string {
  const plan = c.plan === "website" ? "" : c.plan ? `（${PLAN_NAMES[c.plan] ?? c.plan}）` : "";
  return (INTENTS[c.intent] ?? c.intent) + plan;
}

const row = (label: string, value: string) => ({
  type: "box", layout: "horizontal", spacing: "md", contents: [
    { type: "text", text: label, size: "sm", color: "#8a8a8a", flex: 2 },
    { type: "text", text: value || "—", size: "sm", color: "#0d0d0d", flex: 5, wrap: true },
  ],
});
const button = (label: string, uri: string, primary = false) => ({
  type: "button", style: primary ? "primary" : "secondary", color: primary ? "#0d0d0d" : "#f2f2f2", height: "sm",
  action: { type: "uri", label, uri },
});

/** 員工群組的通知卡片（Flex）。altText 是不支援 Flex 時（例如通知列預覽）看到的文字。 */
/** OA Manager 裡這位顧客的對話框。拿不到官方帳號 id 或顧客 id 時，開收件夾。 */
export function chatUrl(userId: string | null): string {
  return userId && /^U[0-9a-f]{32}$/.test(userId) ? `${OA_CHAT}/chat/${userId}` : OA_CHAT;
}

export function notifyFlex(c: CaseRow, name: string | null, base = DEFAULT_BASE, reply = OA_CHAT, repeat = false) {
  const fmt = (iso: string) => new Date(iso).toLocaleString("zh-TW", { timeZone: "Asia/Taipei", hour12: false, month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
  const time = fmt(c.created_at);
  return {
    type: "flex", altText: `${repeat ? "顧客再次催促" : "新詢問"} #${c.id}：${caseLabel(c)}｜${name ?? "顧客"}`.slice(0, 400),
    contents: {
      type: "bubble", size: "kilo",
      header: { type: "box", layout: "vertical", paddingBottom: "none", contents: [
        { type: "box", layout: "horizontal", contents: [
          { type: "text", text: repeat ? "● 顧客再次催促" : "● 新詢問", size: "xs", color: "#ff6b2c", weight: "bold", flex: 0 },
          { type: "text", text: `#${c.id}`, size: "xs", color: "#8a8a8a", align: "end" },
        ] },
        { type: "text", text: caseLabel(c), size: "lg", weight: "bold", color: "#0d0d0d", wrap: true, margin: "sm" },
      ] },
      body: { type: "box", layout: "vertical", spacing: "sm", contents: [
        row("顧客", name ?? "（LINE 名稱讀取失敗）"),
        row("來源", c.summary?.source ? `官網 ${c.summary.source}` : c.summary?.category ? `健檢：${c.summary.category}` : "LINE"),
        row("時間", time),
        ...(repeat && c.pinged_at ? [row("催促", `${fmt(c.pinged_at)}（第 ${c.pings ?? 1} 次）`)] : []),
      ] },
      footer: { type: "box", layout: "vertical", spacing: "sm", contents: [
        button("回覆顧客", reply, true),
        button("打開後台", base + "/backstage"),
      ] },
    },
  };
}

export function createNotifier(opts: { store: Store; line: LineApi; log?: Log; now?: () => number; base?: string }) {
  const { store, line } = opts;
  const log: Log = opts.log ?? (() => {});
  const now = opts.now ?? (() => Date.now());

  async function groups(): Promise<Group[]> {
    try { return Object.values(JSON.parse((await store.getSetting("groups")) ?? "{}")); } catch { return []; }
  }
  async function saveGroups(list: Group[]) {
    await store.setSetting("groups", JSON.stringify(Object.fromEntries(list.map((g) => [g.id, g]))));
  }

  async function pushAll(message: any): Promise<number> {
    const targets = (await groups()).filter((g) => g.notify);
    if (!line.push) return 0;
    let sent = 0;
    for (const g of targets) {
      try { await line.push(g.id, [message]); sent++; } catch (e: any) { log("notify_failed", { err: String(e?.message ?? e).slice(0, 60) }); }
    }
    return sent;
  }

  /** 案件建立後：讀顧客的 LINE 名稱（存在案件上），再推播到勾選的群組。 */
  async function onCase(c: CaseRow, userId: string) {
    const name = (await line.displayName?.(userId).catch(() => null)) ?? null;
    if (name) await store.setCaseName(c.id, name);
    const sent = await pushAll(notifyFlex(c, name, opts.base, chatUrl(userId)));
    if (sent) log("notified", { case: c.id, intent: c.intent, groups: sent });
  }

  /** 顧客再次催促：用同一張卡片、標題改成「顧客再次催促」，再推播一次。 */
  async function onRepeat(c: CaseRow, userId: string) {
    const name = c.display_name ?? (await line.displayName?.(userId).catch(() => null)) ?? null;
    const sent = await pushAll(notifyFlex(c, name, opts.base, chatUrl(userId), true));
    if (sent) log("notified_repeat", { case: c.id, pings: c.pings, groups: sent });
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
    return pushAll(notifyFlex({ id: 0, intent: "測試通知", plan: null, created_at: new Date(now()).toISOString(), summary: {} } as any, "（測試）", opts.base));
  }

  return { onCase, onRepeat, onGroup, groups, setTargets, test };
}
