import { expect, test } from "bun:test";
import { trafficChart, trafficScale, trafficSummary } from "../src/traffic-chart";
import type { Hit } from "../src/store";
import { createBackstage } from "../src/backstage";
import { memoryStore } from "../src/store";

const now = Date.parse("2027-01-02T01:00:00+08:00");
const hit = (local: string, visitor = "visitor-a"): Hit => ({
  id: 1, visitor, created_at: new Date(local + "+08:00").toISOString(),
  page: "/", referrer: null, utm_source: null, utm_medium: null, utm_campaign: null, device: "desktop",
});

test("台北跨日與跨年，每日、7 日和 30 日各自去重，瀏覽次數保留", () => {
  const report = trafficSummary([
    hit("2026-12-03T23:59:59", "outside"),
    hit("2026-12-04T00:00:00", "visitor-b"),
    hit("2026-12-26T23:59:59", "visitor-c"),
    hit("2026-12-27T00:00:00", "visitor-d"),
    hit("2027-01-01T23:59:59"),
    hit("2027-01-02T00:00:00"),
    hit("2027-01-02T00:05:00"),
    hit("2027-01-02T01:00:00", "visitor-d"),
    hit("2027-01-02T01:00:01", "future"),
  ], now);
  expect(report.days).toHaveLength(30);
  expect(report.days[0]).toMatchObject({ date: "2026-12-04", visitors: 1, views: 1 });
  expect(report.days[1]).toMatchObject({ visitors: 0, views: 0 });
  expect(report.days.at(-2)).toMatchObject({ date: "2027-01-01", visitors: 1, views: 1 });
  expect(report.days.at(-1)).toEqual({ date: "2027-01-02", weekday: "六", visitors: 2, views: 3 });
  expect(report).toMatchObject({ weekViews: 5, weekVisitors: 2, monthVisitors: 4 });
  const chart = trafficChart(report.days);
  expect(chart).toContain("2027/01/02（六），訪客 2 人，瀏覽 3 次");
  expect(chart).toContain("2026/12/05（六），訪客 0 人，瀏覽 0 次");
  expect(chart).not.toContain("visitor-a");
});

test("數值軸包含零和最高數值，低流量保留整數刻度，零值沒有長條", () => {
  for (const peak of [0, 1, 4, 8, 11, 55, 99, 1899, 200000]) {
    const { max, ticks } = trafficScale(peak);
    expect(max).toBeGreaterThanOrEqual(peak);
    expect(ticks[0]).toBe(0);
    expect(ticks.at(-1)).toBe(max);
    expect(ticks.length).toBeLessThanOrEqual(6);
    expect(ticks.every((t, i) => Number.isInteger(t) && t === i * ticks[1])).toBe(true);
  }
  const html = trafficChart(trafficSummary([], now).days);
  expect(html.match(/--visitors:0%;--views:0%/g)).toHaveLength(30);
  expect(html).toContain("最近 30 天尚無瀏覽紀錄");
  expect(html).not.toMatch(/NaN|Infinity/);
});

test("流量首頁的卡片、每日明細與熱門頁面採相同的台北日曆範圍", async () => {
  const store = memoryStore();
  store.hits.push({ ...hit("2026-12-03T23:59:59"), page: "/expired/" },
    hit("2027-01-02T00:00:00"), hit("2027-01-02T00:20:00"));
  const backstage = createBackstage({ password: "local", now: () => now, store,
    notifier: { groups: async () => [], setTargets: async () => {}, test: async () => 0 } });
  const root = "https://example.test/backstage";
  const login = await backstage(new Request(root + "/login", { method: "POST", body: new URLSearchParams({ password: "local" }) }));
  const cookie = login.headers.get("set-cookie")!.split(";")[0];
  const page = await (await backstage(new Request(root, { headers: { cookie } }))).text();
  expect(page).toContain("今天訪客</span><b>1</b>");
  expect(page).toContain("最近 30 天瀏覽</span><b>2</b>");
  expect(page).toContain("2027/01/02（六），訪客 1 人，瀏覽 2 次");
  expect(page).not.toContain("/expired/");
});
