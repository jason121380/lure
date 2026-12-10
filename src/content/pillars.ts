/**
 * 方向 A 三大支柱（程式內常數 不進資料庫）：首頁 支柱建築表 頁尾與總覽頁共用。
 * 各支柱下的實際頁面仍由 getContent() 的 pages 決定（後台可改）。
 */
import type { PageKind } from "./data";

export type Pillar = {
  n: string;
  kind: PageKind;
  title: string;
  en: string;
  short: string;
  thesis: string;
};

export const pillars: Pillar[] = [
  {
    n: "01",
    kind: "service",
    title: "品牌代操",
    en: "Brand Operation",
    short: "廣告 社群 官網",
    thesis: "從投放到內容 由同一個團隊維持品牌的語氣與節奏",
  },
  {
    n: "02",
    kind: "tool",
    title: "AI 系統",
    en: "AI Systems",
    short: "分析 客服 預約",
    thesis: "把每天的數據與對話 整理成可以直接使用的決策",
  },
  {
    n: "03",
    kind: "course",
    title: "美業學院",
    en: "Academy",
    short: "行銷 內容 AI 導入",
    thesis: "讓團隊自己也具備判斷力 而不只是依賴我們",
  },
];

export const pillarOf = (kind: PageKind) => pillars.find((p) => p.kind === kind)!;

/** 合作流程：四個步驟 */
export const processSteps = [
  { n: "01", t: "聆聽", en: "Listen", d: "先了解門店的節奏 客群與目前最卡的環節" },
  { n: "02", t: "規劃", en: "Plan", d: "把廣告 內容 系統與團隊能力畫進同一張藍圖" },
  { n: "03", t: "建置", en: "Build", d: "由專屬團隊執行 每一個環節都有清楚的負責人" },
  { n: "04", t: "校準", en: "Refine", d: "定期檢視數據與現場回饋 一層一層往上調整" },
];

/** 字母編號 a b c */
export const letter = (i: number) => String.fromCharCode(97 + i);
