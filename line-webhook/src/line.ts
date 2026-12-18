// LINE Messaging API：reply、loading animation、群組推播與顧客名稱。token 只放在 Authorization 標頭，不寫入日誌。
import type { LineApi } from "./handler";

export function lineClient(token: string, fetchImpl: typeof fetch = fetch): LineApi {
  const headers = { "Content-Type": "application/json", Authorization: "Bearer " + token };
  return {
    async reply(replyToken, messages) {
      const r = await fetchImpl("https://api.line.me/v2/bot/message/reply", {
        method: "POST", headers, body: JSON.stringify({ replyToken, messages }),
      });
      if (!r.ok) throw new Error("reply " + r.status);
    },
    // 載入動畫不消耗 reply token；失敗時由呼叫端忽略。
    async loading(chatId, seconds = 10) {
      const r = await fetchImpl("https://api.line.me/v2/bot/chat/loading/start", {
        method: "POST", headers, body: JSON.stringify({ chatId, loadingSeconds: seconds }),
      });
      if (!r.ok) throw new Error("loading " + r.status);
    },
    // 推播到員工群組（新詢問通知）。每則推播都會用掉官方帳號的訊息額度。
    async push(to, messages) {
      const r = await fetchImpl("https://api.line.me/v2/bot/message/push", {
        method: "POST", headers, body: JSON.stringify({ to, messages }),
      });
      if (!r.ok) throw new Error("push " + r.status);
    },
    async quota() {
      const [a, b] = await Promise.all([
        fetchImpl("https://api.line.me/v2/bot/message/quota", { headers }),
        fetchImpl("https://api.line.me/v2/bot/message/quota/consumption", { headers }),
      ]);
      if (!a.ok || !b.ok) return null;
      const q: any = await a.json(); const c: any = await b.json();
      return { limit: q?.type === "limited" && typeof q.value === "number" ? q.value : null, used: Number(c?.totalUsage) || 0 };
    },
    async groupMemberCount(groupId) {
      const r = await fetchImpl("https://api.line.me/v2/bot/group/" + encodeURIComponent(groupId) + "/members/count", { headers });
      if (!r.ok) return null;
      const c: any = await r.json();
      return typeof c?.count === "number" ? c.count : null;
    },
    async groupName(groupId) {
      const r = await fetchImpl("https://api.line.me/v2/bot/group/" + encodeURIComponent(groupId) + "/summary", { headers });
      if (!r.ok) return null;
      const g: any = await r.json();
      return typeof g?.groupName === "string" ? g.groupName.slice(0, 60) : null;
    },
    async displayName(userId) {
      const r = await fetchImpl("https://api.line.me/v2/bot/profile/" + encodeURIComponent(userId), { headers });
      if (!r.ok) return null;
      const p: any = await r.json();
      return typeof p?.displayName === "string" ? p.displayName.slice(0, 60) : null;
    },
    async groupMemberName(groupId: string, userId: string) {
      const r = await fetchImpl("https://api.line.me/v2/bot/group/" + encodeURIComponent(groupId) + "/member/" + encodeURIComponent(userId), { headers });
      if (!r.ok) return null;
      const p: any = await r.json();
      return typeof p?.displayName === "string" ? p.displayName.slice(0, 60) : null;
    },
  };
}
