// LINE Messaging API：reply 與 loading animation。token 只放在 Authorization 標頭，不寫入日誌。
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
  };
}
