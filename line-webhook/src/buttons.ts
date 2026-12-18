// 顧客按下按鈕時，LINE 的 webhook 只送來 postback 的 data（例如 v=2&act=audit&tab=home），
// 不送按鈕上的字。這裡把 data 換回顧客在 LINE 上看到的字，對話紀錄才能還原顧客實際的路徑。
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PLAN_NAMES } from "./screens";

/** data → 顧客看到的字。有 displayText 時，LINE 會把它當成顧客送出的訊息；沒有時，聊天室裡什麼都不出現。 */
type Seen = { text: string; shown: boolean };
const seen = new Map<string, Seen>();
const MAX = 2000;

/** 把一則或多則訊息裡的 postback 按鈕記下來（設計稿 flex 和 bot 實際送出的訊息都會經過這裡）。 */
export function learnButtons(msgs: unknown) {
  const walk = (x: any) => {
    if (!x || typeof x !== "object") return;
    if (Array.isArray(x)) { x.forEach(walk); return; }
    if (x.type === "postback" && typeof x.data === "string") {
      const text = typeof x.displayText === "string" && x.displayText ? x.displayText : typeof x.label === "string" ? x.label : "";
      if (text) {
        if (seen.size >= MAX && !seen.has(x.data)) seen.delete(seen.keys().next().value!);
        seen.set(x.data, { text, shown: !!x.displayText });
      }
    }
    for (const v of Object.values(x)) walk(v);
  };
  walk(msgs);
}

try {
  const dir = join(import.meta.dir, "..", "data", "flex");
  for (const f of readdirSync(dir)) if (f.endsWith(".json")) learnButtons(JSON.parse(readFileSync(join(dir, f), "utf8")));
} catch { /* 沒有設計稿也能用下面的對照表 */ }

// 圖文選單（rich menu）設定在 LINE 後台，程式裡沒有它的字；用 act 的意思補上。
const TAB: Record<string, string> = { home: "首頁", tools: "工具", team: "專人服務" };
const ACT: Record<string, string> = {
  guide: "導覽", menu: "選單", back: "上一步", restart: "重新開始", human: "找真人", handoff: "找真人", stop: "結束",
  audit: "免費健檢", grow: "增加預約", shop: "管理門市", prices: "直接看價格", apply: "申請試用", trial: "申請試用", buy: "訂閱",
  support: "我的服務", tools_all: "看全部工具", team_all: "看專人服務", cases: "看案例", quote: "需求評估",
  chat: "lurechat", bot: "lurebot", booking: "meimate 預約", dash: "luredash", biz: "lurebiz", store: "meimate 門市",
  ads: "廣告投放", social: "社群經營", coach: "教練", web: "網站", seo: "SEO",
};

/** 對話紀錄裡顧客這一步要顯示的字。shown=true 表示顧客在 LINE 聊天室裡也看得到這句。 */
export function buttonText(data: string): Seen {
  const hit = seen.get(data);
  if (hit) return hit;
  const q = new URLSearchParams(data);
  const act = q.get("act") ?? "";
  const tab = q.get("tab") ?? "";
  const plan = q.get("plan");
  if (act === "tab" && TAB[tab]) return { text: `切換到「${TAB[tab]}」分頁`, shown: false };
  const name = ACT[act] ?? act;
  return { text: plan && PLAN_NAMES[plan] ? `${name}：${PLAN_NAMES[plan]}` : name, shown: false };
}

/** 寫進對話紀錄的字：顧客看得到的照原文；看不到的（只是按了按鈕）前面加［按鈕］。 */
export function buttonRecord(data: string) {
  const b = buttonText(data);
  return b.shown ? b.text : "［按鈕］" + b.text;
}
