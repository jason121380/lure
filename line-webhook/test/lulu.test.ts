// Lulu 對話：保護 API 費用、只用官網知識回答、出錯時把訪客交給真人客服。
import { describe, expect, test } from "bun:test";
import { createLulu, knowledgeLoader, LIMITS, parseTurns, rateLimiter, systemPrompt } from "../src/lulu";

const SITE = "https://www.lure.com.tw";
const ask = (body: unknown, origin: string | null = SITE, ip = "1.1.1.1") =>
  new Request("http://x/lulu", {
    method: "POST",
    headers: { "content-type": "application/json", ...(origin ? { origin } : {}), "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
const q = (text: string) => ({ messages: [{ role: "user", content: text }] });

function setup(answer: string | null | Error = "Solo 每月 NT$1,490。", knowledge = "lurechat Solo 月費 NT$1,490") {
  const calls: { system: string; turns: unknown[] }[] = [];
  const lulu = createLulu({
    ask: async (system, turns) => {
      calls.push({ system, turns });
      if (answer instanceof Error) throw answer;
      return answer;
    },
    knowledge: async () => knowledge,
  });
  return { lulu, calls };
}

describe("Lulu 對話", () => {
  test("官網訪客問問題，Lulu 用官網知識回答，瀏覽器可以讀到回答", async () => {
    const { lulu, calls } = setup();
    const res = await lulu(ask(q("lurechat 多少錢？")));
    expect(res.status).toBe(200);
    expect(res.headers.get("access-control-allow-origin")).toBe(SITE);
    expect((await res.json()).answer).toBe("Solo 每月 NT$1,490。");
    expect(calls[0].system).toContain("lurechat Solo 月費 NT$1,490");
  });

  test("其他網站不能借用 Lulu（避免別人花掉我們的 API 費用）", async () => {
    const { lulu, calls } = setup();
    expect((await lulu(ask(q("hi"), "https://evil.example"))).status).toBe(403);
    expect((await lulu(ask(q("hi"), null))).status).toBe(403);
    expect(calls.length).toBe(0);
  });

  test("同一個 IP 問太多次就暫停，並給真人客服的連結", async () => {
    let t = 0;
    const lulu = createLulu({ ask: async () => "ok", knowledge: async () => "k", allow: rateLimiter(() => t) });
    for (let i = 0; i < LIMITS.perIp; i++) expect((await lulu(ask(q("hi")))).status).toBe(200);
    const blocked = await lulu(ask(q("hi")));
    expect(blocked.status).toBe(429);
    expect((await blocked.json()).answer).toContain("lin.ee");
    expect((await lulu(ask(q("hi"), SITE, "2.2.2.2"))).status).toBe(200);
    t += LIMITS.windowMs;
    expect((await lulu(ask(q("hi")))).status).toBe(200);
  });

  test("太長或格式不對的對話不送給模型（控制費用）", async () => {
    const { lulu, calls } = setup();
    expect((await lulu(ask(q("x".repeat(LIMITS.chars + 1))))).status).toBe(400);
    expect((await lulu(ask({ messages: [{ role: "assistant", content: "hi" }] }))).status).toBe(400);
    expect(parseTurns({ messages: [{ role: "assistant", content: "hi" }] })).toBeNull();
    expect(parseTurns({ messages: Array.from({ length: LIMITS.turns + 1 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: "a" })) })).toBeNull();
    expect(parseTurns({ messages: [{ role: "user", content: "a" }, { role: "assistant", content: "b" }] })).toBeNull();
    expect(calls.length).toBe(0);
  });

  test("模型拒答或出錯時，訪客仍拿到真人客服的連結，不是空白", async () => {
    for (const answer of [null, new Error("down")]) {
      const { lulu } = setup(answer);
      const body = await (await lulu(ask(q("hi")))).json();
      expect(body.answer).toContain("lin.ee");
    }
  });

  test("讀不到網站知識時不呼叫模型，避免它憑空回答", async () => {
    const { lulu, calls } = setup("x", "");
    const res = await lulu(ask(q("價格？")));
    expect(res.status).toBe(503);
    expect(calls.length).toBe(0);
  });

  test("沒有 API key 時回答真人客服連結", async () => {
    const lulu = createLulu({ knowledge: async () => "k" });
    const res = await lulu(ask(q("hi")));
    expect(res.status).toBe(503);
    expect((await res.json()).answer).toContain("lin.ee");
  });

  test("規則要求只用網站知識、不編價格、用訪客的語言回答（英文版官網的訪客會寫英文）", () => {
    const s = systemPrompt("K");
    expect(s).toContain("只根據下面的「網站知識」回答");
    expect(s).toContain("不要編造價格");
    expect(s).toContain("不要提供或推測公司地址");
    expect(s).toContain("用訪客的語言回答");
    expect(s).toContain("繁體中文");
    expect(s).toContain("真人客服以中文為主");
    expect(s.endsWith("K")).toBe(true);
  });

  test("官網暫時讀不到時，沿用上一份知識，不讓 Lulu 停擺", async () => {
    let t = 0, fail = false;
    const load = knowledgeLoader("u", async () => { if (fail) throw new Error("x"); return "v1"; }, () => t);
    expect(await load()).toBe("v1");
    fail = true; t += 2 * 60 * 60_000;
    expect(await load()).toBe("v1");
  });
});

// 對話紀錄：業務要在後台看到訪客問了什麼、Lulu 怎麼回答、哪些問題答不出來。
describe("Lulu 對話紀錄", () => {
  function recorded(answer: string | null | Error = "Solo 每月 NT$1,490。") {
    const rows: any[] = [];
    const lulu = createLulu({
      ask: async () => { if (answer instanceof Error) throw answer; return answer; },
      knowledge: async () => "知識",
      record: async (t) => { rows.push(t); },
    });
    return { lulu, rows };
  }
  const CONV = "3f2a9c1e-5b7d-4e2a-9c1f-0a1b2c3d4e5f";

  test("每一問一答都存下來：同一段對話的 id、頁面、問題、回答", async () => {
    const { lulu, rows } = recorded();
    await lulu(ask({ ...q("lurebot 多少錢？"), conversation: CONV, page: "/lurebot/" }));
    expect(rows).toEqual([{ conversation: CONV, page: "/lurebot/", question: "lurebot 多少錢？", answer: "Solo 每月 NT$1,490。", result: "ok" }]);
  });

  test("答不出來（拒答或出錯）也要存，後台才看得到要補的內容", async () => {
    const refused = recorded(null);
    await refused.lulu(ask({ ...q("幫我寫作業"), conversation: CONV }));
    expect(refused.rows[0].result).toBe("refusal");
    const broken = recorded(new Error("boom"));
    await broken.lulu(ask({ ...q("你好"), conversation: CONV }));
    expect(broken.rows[0].result).toBe("error");
  });

  test("瀏覽器送來奇怪的 id 或頁面，不會原樣存進資料庫", async () => {
    const { lulu, rows } = recorded();
    await lulu(ask({ ...q("hi"), conversation: "<script>", page: "javascript:alert(1)" }));
    expect(rows[0].conversation).toMatch(/^anon-[0-9a-f-]{36}$/);
    expect(rows[0].page).toBeNull();
  });

  test("存紀錄失敗，訪客照常拿到回答", async () => {
    const lulu = createLulu({ ask: async () => "答案", knowledge: async () => "知識", record: async () => { throw new Error("db down"); } });
    const res = await lulu(ask(q("hi")));
    expect(res.status).toBe(200);
    expect((await res.json()).answer).toBe("答案");
  });
});
