/**
 * LURE 官網內容「單一真實來源」（方向 A 清水模暖石灰）：
 * - 三大支柱：品牌代操（廣告 社群 官網）、AI 系統（luredash lurechat lurebiz BeautyOS Meimate）、
 *   美業學院（行銷實戰 IG 內容 攝影 AI 導入）。
 * - 語氣安靜 精準 有結構感；不寫未證實的領先宣稱、不放假數字、公開頁不放待填佔位。
 * - 只改值不改型別：型別同時給後台與 seed 使用。
 */
import type { ContentSection, Faq, ServiceItem } from "@/db/schema";

export const TODO = (what: string) => `{{待填:${what}}}`;
export const hasTodo = (...texts: string[]) => texts.some((t) => t.includes("{{待填:"));

/** 品牌定位句 */
export const POSITIONING = "台灣美業品牌行銷與 AI 系統";

export const LINE_URL = "https://lin.ee/DGhde7E";
export const LANDING_URL = "https://landing.lure.com.tw/";

export type Brand = {
  name: string;
  legalName: string;
  alternateNames: string[];
  slogan: string;
  description: string;
  taxId: string;
  phone: string;
  address: { street: string; locality: string; region: string; postalCode: string; country: string; full: string };
  geo: { lat: number; lng: number };
  hours: { days: string[]; opens: string; closes: string; label: string };
  lineUrl: string;
  instagram: string;
  partners: string[];
};

export type HomeCopy = {
  tag: string;
  h1Lines: string[];
  h1Accent: string;
  lead: string;
  brandStory: string[];
};

export const brand: Brand = {
  name: "LURE 吸引力",
  legalName: "吸引力科技有限公司",
  alternateNames: ["LURE", "LURE 吸引力", "LURE AI", "lure ai", "吸引力", "吸引力科技"],
  slogan: "讓美業品牌 安靜地被記住",
  description:
    "LURE 吸引力 為台灣美業建立清楚的成長結構 以品牌代操 AI 系統與美業學院三個支柱 支撐品牌從被看見到被信任",
  taxId: "90897371",
  phone: "02-2522-3061",
  address: {
    street: "南京東路二段53號2樓",
    locality: "中山區",
    region: "台北市",
    postalCode: "104",
    country: "TW",
    full: "台北市中山區南京東路二段53號2樓",
  },
  geo: { lat: 25.0518, lng: 121.5303 },
  hours: {
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    opens: "09:00",
    closes: "18:00",
    label: "週一至週五 09:00 至 18:00",
  },
  lineUrl: LINE_URL,
  instagram: "https://www.instagram.com/lure_marketing/",
  partners: [],
};

export const home: HomeCopy = {
  tag: "吸引力 2026",
  h1Lines: ["讓美業品牌", "安靜地", "被記住"],
  h1Accent: "",
  lead: "品牌 系統 人才 為台灣美業建立清楚的成長結構",
  brandStory: [
    "好的美業品牌不需要很大聲 它需要清楚的結構 讓客人在每一個接觸點都認得出你",
    "我們先理解門店的節奏 再把廣告 內容 系統與團隊能力放進同一張藍圖 一層一層往上蓋",
  ],
};

export type PageKind = "service" | "tool" | "course";

export type PageData = {
  kind: PageKind;
  slug: string;
  name: string;
  tagline: string;
  summary: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  lead: string;
  externalUrl?: string | null;
  items: ServiceItem[];
  sections: ContentSection[];
  faqs: Faq[];
  sort: number;
};

export const kindMeta: Record<PageKind, { base: string; label: string; navLabel: string }> = {
  service: { base: "/services", label: "品牌代操", navLabel: "品牌代操" },
  tool: { base: "/ai-tools", label: "AI 系統", navLabel: "AI 系統" },
  course: { base: "/courses", label: "美業學院", navLabel: "美業學院" },
};

export const cardHeadlines: Record<string, string> = {
  ads: "讓廣告費換進真實預約",
  social: "滑進 IG 就想追蹤預約",
  web: "附近搜尋 找得到也約得到",
  luredash: "一眼看懂廣告花得值不值",
  lurechat: "忙服務也能接住每則私訊",
  lurebiz: "附近找店 先看到你的品牌",
  beautyos: "結帳抽成不用再熬夜對帳",
  meimate: "24 小時手機自助完成預約",
  marketing: "搞懂找客邏輯 不花冤枉錢",
  instagram: "把 IG 做成會帶客的門面",
  photography: "用手機就能拍出高質感作品",
  ai: "把重複文案流程交給 AI",
};
export const cardHeadline = (p: Pick<PageData, "slug" | "name" | "items">) =>
  cardHeadlines[p.slug] ?? p.name;

export const kindCount: Record<PageKind, { unit: string; noun: string; item: string }> = {
  service: { unit: "項", noun: "代操解法", item: "協助重點" },
  tool: { unit: "套", noun: "AI 解法", item: "解決環節" },
  course: { unit: "門", noun: "實戰訓練", item: "帶練重點" },
};

export const countLabel = (kind: PageKind, _n?: number) => kindMeta[kind].label;

export const painQuestions: Record<string, string> = {
  ads: "廣告費一直扣 預約表卻沒滿",
  social: "作品明明很美 發文卻沒人約",
  web: "客人搜尋你 卻只看到隔壁店",
  luredash: "廣告後台複雜 看不懂錢花去哪",
  lurechat: "忙服務沒空回 私訊一拖客就跑",
  lurebiz: "附近找美業 地圖先跳出別家",
  beautyos: "紙本結帳 抽成對帳總到半夜",
  meimate: "私訊喬預約太花時間 又常爽約",
  marketing: "花錢做行銷 卻不知哪一招有效",
  instagram: "IG 版面雜亂 不知道下一篇發什麼",
  photography: "手藝很到位 自己拍卻灰暗平淡",
  ai: "想用 AI 省時間 卻不知從哪開始",
};

export const kindPain: Record<PageKind, string> = {
  service: "每天忙顧現場 沒空管廣告社群與網站",
  tool: "私訊回不完 預約靠人工 對帳到半夜",
  course: "員工不會拍不會發 每次都得等外包",
};

/** 每個解法頁面的 3 個短標籤（各 ≤12 字） */
export type PagePainStory = {
  situation: string;
  howWeHelp: string;
  outcome: string;
};

export const pagePainStories: Record<string, PagePainStory> = {
  ads: {
    situation: "廣告費一直燒 沒預約",
    howWeHelp: "重整受眾素材 盯成效",
    outcome: "預算集中在會進店客",
  },
  social: {
    situation: "作品很好 IG 沒起色",
    howWeHelp: "品牌定位 視覺短影音",
    outcome: "看一眼就想追蹤預約",
  },
  web: {
    situation: "搜尋店名 卻找不到你",
    howWeHelp: "手機官網與一頁式網站",
    outcome: "搜得到 價目預約清楚",
  },
  luredash: {
    situation: "廣告後台複雜看不懂",
    howWeHelp: "AI 監控成效判讀受眾",
    outcome: "一眼看清預算值不值",
  },
  lurechat: {
    situation: "忙服務沒空回漏接客",
    howWeHelp: "收攏私訊 AI 草擬回覆",
    outcome: "尖峰時段也能接住客",
  },
  lurebiz: {
    situation: "附近找店 先看到別家",
    howWeHelp: "集中維護商家與評論",
    outcome: "在地搜尋曝光更穩定",
  },
  beautyos: {
    situation: "紙本結帳 抽成算半夜",
    howWeHelp: "結帳抽成庫存一套管",
    outcome: "收店對帳透明又省力",
  },
  meimate: {
    situation: "私訊喬時間 又常爽約",
    howWeHelp: "24 小時預約自動提醒",
    outcome: "少溝通少爽約多回訪",
  },
  marketing: {
    situation: "花錢行銷 不知哪有效",
    howWeHelp: "拆解找客到成交邏輯",
    outcome: "懂判斷 不花冤枉錢",
  },
  instagram: {
    situation: "IG 版面亂 不知發什麼",
    howWeHelp: "版面規劃與企劃節奏",
    outcome: "帳號穩定帶進詢問客",
  },
  photography: {
    situation: "作品很美 卻拍不出來",
    howWeHelp: "手機構圖打光短影音",
    outcome: "在店隨時拍出高質感",
  },
  ai: {
    situation: "文案改圖耗下班時間",
    howWeHelp: "AI 接進文案素材流程",
    outcome: "省重複工時專心服務",
  },
};

/**
 * 首頁黏性捲動痛點劇院：6 大美業痛點章節
 * 三個標籤皆嚴格 ≤12 字，搭配專屬圖示與動態視覺。
 */
export type PainChapter = {
  id: string;
  shortLabel: string;
  category: string;
  titleLines: [string, string];
  situation: string;
  howWeHelp: string;
  outcome: string;
  solutions: { label: string; href: string; kind: PageKind }[];
  visual: "ads" | "inbox" | "search" | "ops" | "social" | "team";
};

export const painChapters: PainChapter[] = [
  {
    id: "pain-ads",
    shortLabel: "廣告沒預約",
    category: "客源痛點",
    titleLines: ["客人越來越難找", "廣告花了沒預約"],
    situation: "預算一直燒 預約沒進來",
    howWeHelp: "廣告代操配 AI 數據監控",
    outcome: "預算對準會進店的客人",
    solutions: [
      { label: "廣告投放代操", href: "/services/ads", kind: "service" },
      { label: "luredash", href: "/ai-tools/luredash", kind: "tool" },
    ],
    visual: "ads",
  },
  {
    id: "pain-inbox",
    shortLabel: "私訊漏接客",
    category: "承接痛點",
    titleLines: ["忙著服務現場", "私訊回不完漏接"],
    situation: "忙服務沒空回 客人跑了",
    howWeHelp: "AI 接私訊 24 小時預約",
    outcome: "忙碌半夜都不漏接詢問",
    solutions: [
      { label: "lurechat", href: "/ai-tools/lurechat", kind: "tool" },
      { label: "Meimate", href: "/ai-tools/meimate", kind: "tool" },
    ],
    visual: "inbox",
  },
  {
    id: "pain-search",
    shortLabel: "搜不到你的店",
    category: "搜尋痛點",
    titleLines: ["網路上找不到你", "附近先看到別家"],
    situation: "搜店名服務 只看到同業",
    howWeHelp: "品牌官網加商家管理",
    outcome: "附近搜尋一眼找得到你",
    solutions: [
      { label: "網站製作", href: "/services/web", kind: "service" },
      { label: "lurebiz", href: "/ai-tools/lurebiz", kind: "tool" },
    ],
    visual: "search",
  },
  {
    id: "pain-ops",
    shortLabel: "對帳算到半夜",
    category: "店務痛點",
    titleLines: ["店務抽成靠人工", "對帳忙到半夜"],
    situation: "紙本結帳 抽成算到半夜",
    howWeHelp: "店務結帳抽成系統化",
    outcome: "結帳抽成庫存一眼清楚",
    solutions: [
      { label: "BeautyOS", href: "/ai-tools/beautyos", kind: "tool" },
      { label: "Meimate", href: "/ai-tools/meimate", kind: "tool" },
    ],
    visual: "ops",
  },
  {
    id: "pain-social",
    shortLabel: "IG 發了沒人約",
    category: "社群痛點",
    titleLines: ["現場作品很美", "IG 發了沒人約"],
    situation: "作品很美 版面卻留不住",
    howWeHelp: "定位企劃 視覺與短影音",
    outcome: "滑進 IG 就想追蹤預約",
    solutions: [{ label: "社群經營代操", href: "/services/social", kind: "service" }],
    visual: "social",
  },
  {
    id: "pain-team",
    shortLabel: "團隊不會經營",
    category: "內化痛點",
    titleLines: ["員工不會拍發", "每次都等外包"],
    situation: "不會拍不會發 總等外包",
    howWeHelp: "行銷 IG 拍攝 AI 實戰",
    outcome: "團隊自己拍出好作品",
    solutions: [
      { label: "行銷觀念", href: "/courses/marketing", kind: "course" },
      { label: "IG 經營", href: "/courses/instagram", kind: "course" },
      { label: "拍攝 攝影", href: "/courses/photography", kind: "course" },
      { label: "AI 應用", href: "/courses/ai", kind: "course" },
    ],
    visual: "team",
  },
];

/* ───────────── 服務實績／客戶案例（只放經品牌同意且可查證的案例；目前整理中，不放佔位） ───────────── */
export type CaseStudy = {
  brand: string;
  industry: string;
  pain: string;
  did: string;
  uses: string[];
  results: { value: string; label: string }[];
  image?: { src: string; width: number; height: number; alt: string };
  imageTodo: string;
};

export const trackRecord: { stats: { value: string; label: string }[] } = {
  stats: [],
};

export const caseStudies: CaseStudy[] = [];

export const casesHaveTodo = hasTodo(
  ...trackRecord.stats.map((s) => s.value),
  ...caseStudies.flatMap((c) => [c.brand, c.industry, c.pain, c.did, ...c.results.flatMap((r) => [r.value, r.label])]),
);

export function pagePath(p: Pick<PageData, "kind" | "slug">) {
  return `${kindMeta[p.kind].base}/${p.slug}`;
}

export const pages: PageData[] = [
  // ───────────── 品牌代操 ─────────────
  {
    kind: "service",
    slug: "ads",
    name: "廣告投放",
    tagline: "把預算放在會走進門店的人身上",
    summary: "規劃 Meta 與 Google 的受眾 素材與預算 讓每一筆投放都指向預約",
    seoTitle: "美業廣告代操｜Meta 與 Google 廣告投放規劃",
    seoDescription:
      "LURE 吸引力為美業規劃 Meta 與 Google 廣告投放 從受眾 素材 預算到私訊承接 同一個團隊維持品牌的語氣與節奏",
    h1: "廣告投放｜把預算放在會走進門店的人身上",
    lead: "先釐清主力項目與周邊客群 再決定平台 素材與預算 不追求聲量 只追求被對的人看見",
    items: [
      { name: "受眾與商圈規劃", description: "以門店位置與主力項目定義投放範圍 避開無效曝光" },
      { name: "素材與文案節奏", description: "依品牌語氣規劃素材 持續測試 只保留有效的版本" },
      { name: "私訊承接檢視", description: "從廣告到私訊的每一步一起檢查 不讓詢問停在半路" },
      { name: "定期成效說明", description: "花費與詢問定期整理成報告 每一筆預算都說得清楚" },
    ],
    sections: [
      {
        heading: "先畫商圈 再談預算",
        body: "美業的客人多半來自門店附近 投放範圍與受眾先定清楚 預算才有意義",
      },
      {
        heading: "與 luredash 一起看數據",
        body: "廣告表現整理在同一個畫面 老闆不必研究後台 也能看懂預算的去向",
      },
    ],
    faqs: [
      { q: "以前投放沒有預約 還能調整嗎", a: "可以 我們會先找出受眾 素材或私訊承接的斷點 再重新規劃投放" },
      { q: "廣告費用怎麼計算", a: "廣告費與代操費分開計算 依門店規模與平台規劃 歡迎透過 LINE 詢問" },
      { q: "個人設計師也適合嗎", a: "適合 預算有限時更需要集中在主力項目與周邊客群" },
    ],
    sort: 1,
  },
  {
    kind: "service",
    slug: "social",
    name: "社群內容",
    tagline: "讓作品在 IG 上被安靜地記住",
    summary: "帳號定位 貼文企劃 視覺與短影音 用一致的語氣累積信任",
    seoTitle: "美業社群代操｜IG 與 Facebook 內容企劃與短影音",
    seoDescription:
      "LURE 吸引力為美業提供社群內容代操 帳號定位 貼文企劃 品牌視覺與短影音 用一致的語氣把手藝累積成信任",
    h1: "社群內容｜讓作品在 IG 上被安靜地記住",
    lead: "從定位 視覺到短影音 每一篇內容都回到同一個品牌語氣 讓第一次看到你的人也能認得你",
    items: [
      { name: "帳號定位", description: "找出與同業的差異 明確對準想吸引的客群" },
      { name: "貼文企劃", description: "每月排定主題與節奏 現場再忙也不中斷" },
      { name: "品牌視覺", description: "貼文 海報與價目表使用同一套視覺規則" },
      { name: "短影音製作", description: "腳本 拍攝與剪輯 直接呈現手藝與門店質感" },
      { name: "口碑累積", description: "整理顧客回饋與討論 降低新客的猶豫" },
    ],
    sections: [
      {
        heading: "先有定位 再有節奏",
        body: "釐清品牌與客群之後 每一篇內容才會累積 而不是被下一篇蓋過",
      },
      {
        heading: "短影音呈現真實的手藝",
        body: "操作細節與門店氛圍用影像說明 比文字更容易建立信任",
      },
    ],
    faqs: [
      { q: "可以只做短影音或視覺嗎", a: "可以 依門店目前最需要的環節單獨合作 也能搭配廣告投放" },
      { q: "需要花很多時間溝通嗎", a: "前期對齊風格與每月排程 之後盡量不打擾現場服務" },
    ],
    sort: 2,
  },
  {
    kind: "service",
    slug: "web",
    name: "官網建置",
    tagline: "一個不會被洗掉的品牌入口",
    summary: "品牌官網與設計師一頁式網站 手機優先 附後台 方便搜尋",
    seoTitle: "美業網站製作｜品牌官網與設計師一頁式網站",
    seoDescription:
      "LURE 吸引力為美業建置品牌官網與設計師一頁式網站 手機優先 附後台與基礎 SEO 讓作品 價目與預約收在同一個入口",
    h1: "官網建置｜一個不會被洗掉的品牌入口",
    lead: "把作品 價目 評價與預約收在同一個地方 社群貼文會被洗掉 網站會一直留著",
    externalUrl: LANDING_URL,
    items: [
      { name: "設計師一頁式網站", description: "個人品牌的專屬入口 附後台可隨時更新作品與預約連結", href: LANDING_URL },
      { name: "品牌官網", description: "完整呈現服務與門店 承接廣告與搜尋而來的客人" },
      { name: "活動單頁", description: "聚焦單一行動 為檔期與廣告轉換設計" },
      { name: "商品與票券頁", description: "髮品 保養品與課程票券可以直接線上成交" },
      { name: "基礎 SEO 設定", description: "整理標題與在地關鍵字 讓店名與服務搜尋得到" },
    ],
    sections: [
      {
        heading: "網站是品牌的地基",
        body: "搜尋引擎收錄店名與服務 客人一次看清作品 價目與預約方式",
      },
      {
        heading: "後台交給門店自己",
        body: "日常的照片 文字與連結都能自己更新 不必每次都等工程師",
      },
    ],
    faqs: [
      { q: "設計師一頁式網站可以在哪裡看", a: "可以前往 landing.lure.com.tw 瀏覽 或透過 LINE 詢問" },
      { q: "上線後自己更新會很難嗎", a: "不會 後台以日常操作設計 照片 文字與連結都能自己修改" },
    ],
    sort: 3,
  },

  // ───────────── AI 系統 ─────────────
  {
    kind: "tool",
    slug: "luredash",
    name: "luredash",
    tagline: "廣告分析",
    summary: "整合 Meta 廣告數據 以 AI 整理成效與預算調整方向",
    seoTitle: "luredash｜美業 Meta 廣告 AI 分析平台",
    seoDescription:
      "luredash 整合 Meta 廣告數據 以 AI 監控成效與判讀受眾 讓美業門店不必研究後台 也能看懂預算的去向",
    h1: "luredash｜把廣告數據整理成可以直接使用的決策",
    lead: "Meta 廣告的關鍵指標收在同一個畫面 AI 標出異常與調整方向 幾分鐘就能看懂這週的預算",
    externalUrl: "https://luredash.lure.com.tw/",
    items: [
      { name: "數據集中", description: "多個廣告帳戶的關鍵指標整合在同一個畫面" },
      { name: "成效監控", description: "持續追蹤表現波動 異常花費會即時提醒" },
      { name: "受眾與素材判讀", description: "分辨哪一組受眾與素材的成本最合理" },
      { name: "調整建議", description: "依實際數據提出調整方向 不憑感覺決定" },
    ],
    sections: [
      {
        heading: "不必每天打開後台",
        body: "單店老闆與多店團隊都能在幾分鐘內掌握廣告表現",
      },
    ],
    faqs: [{ q: "如何開始使用 luredash", a: "可以前往 luredash.lure.com.tw 或透過 LINE 由顧問協助導入" }],
    sort: 11,
  },
  {
    kind: "tool",
    slug: "lurechat",
    name: "lurechat",
    tagline: "AI 客服",
    summary: "集中 FB 與 IG 私訊留言 AI 分類並草擬回覆",
    seoTitle: "lurechat｜美業 FB 與 IG 私訊 AI 客服平台",
    seoDescription:
      "lurechat 集中收攏 FB 與 IG 私訊留言 以 AI 分類 草擬回覆並追蹤未處理訊息 讓美業門店不錯過每一則詢問",
    h1: "lurechat｜忙著服務時 對話也不會中斷",
    lead: "FB 與 IG 的私訊集中在同一個收件匣 AI 先分類並草擬回覆 確認後再送出",
    externalUrl: "https://lurechat.zeabur.app/",
    items: [
      { name: "訊息集中", description: "FB 與 IG 的私訊與留言在同一個畫面處理" },
      { name: "自動分類", description: "預約與詢價優先列出 先回覆意願最高的客人" },
      { name: "回覆草稿", description: "依情境產生草稿 確認之後一鍵送出" },
      { name: "未處理追蹤", description: "標記尚未回覆的對話 不讓客人停在半路" },
    ],
    sections: [
      {
        heading: "人手有限 回覆仍然穩定",
        body: "尖峰時段也能接住詢問 不讓好不容易帶來的流量流失",
      },
    ],
    faqs: [{ q: "AI 會不會自行回覆造成誤會", a: "以草擬回覆輔助為主 送出流程可以依門店習慣設定" }],
    sort: 12,
  },
  {
    kind: "tool",
    slug: "lurebiz",
    name: "lurebiz",
    tagline: "在地商家管理",
    summary: "集中維護 Google 商家檔案 貼文與評論回覆",
    seoTitle: "lurebiz｜美業 Google 商家與評論管理平台",
    seoDescription:
      "lurebiz 集中管理 Google 商家檔案 活動貼文與評論回覆 協助美業門店維持在地搜尋與地圖上的能見度",
    h1: "lurebiz｜讓附近找店的人先看見你",
    lead: "營業資訊 貼文與顧客評論集中維護 單店與多分店都能用同一套方式管理",
    externalUrl: "https://lurebiz.lure.com.tw/",
    items: [
      { name: "商家檔案", description: "營業時間 服務項目與作品照片統一更新" },
      { name: "商家貼文", description: "定期發佈活動與消息 維持帳號活躍" },
      { name: "評論回覆", description: "集中查看並回覆評價 維持品牌的語氣" },
      { name: "在地曝光", description: "整理搜尋訊號 維持周邊地圖上的能見度" },
    ],
    sections: [
      {
        heading: "附近的客人最容易走進來",
        body: "把生活圈內的搜尋與地圖顧好 是門店最直接的客源",
      },
    ],
    faqs: [{ q: "多家分店可以一起管理嗎", a: "可以 分店數量與權限配置歡迎透過 LINE 洽詢" }],
    sort: 13,
  },
  {
    kind: "tool",
    slug: "beautyos",
    name: "BeautyOS",
    tagline: "預約與店務",
    summary: "結帳 抽成 報表 進銷存與活動整合在同一套系統",
    seoTitle: "BeautyOS｜美業結帳 抽成與店務管理系統",
    seoDescription:
      "BeautyOS 美業店務管理系統 整合結帳 抽成薪資 營運報表與商品進銷存 讓門店的帳務清楚透明",
    h1: "BeautyOS｜一套系統 承接整間門店的店務",
    lead: "結帳 抽成 庫存與營收報表收在同一套系統 收店之後不必再花時間對帳",
    externalUrl: null,
    items: [
      { name: "現場結帳", description: "每日收銀與收支即時記錄 避免手寫誤差" },
      { name: "抽成薪資", description: "依店內規則自動計算 團隊抽成清楚透明" },
      { name: "營運報表", description: "營收結構隨時可查 不必月底再整理" },
      { name: "商品進銷存", description: "進貨 銷售與耗材庫存同步掌握" },
      { name: "店內活動", description: "檔期與熟客活動和結帳紀錄串在一起" },
    ],
    sections: [
      {
        heading: "多人門店更需要清楚的帳",
        body: "抽成與收支交給系統計算 老闆與設計師都看得到同一份紀錄",
      },
    ],
    faqs: [{ q: "原本使用紙本 導入會很麻煩嗎", a: "顧問會依門店的項目與抽成規則協助建置 歡迎透過 LINE 聊聊" }],
    sort: 14,
  },
  {
    kind: "tool",
    slug: "meimate",
    name: "Meimate",
    tagline: "線上預約",
    summary: "全天候手機預約 預約提醒 顧客紀錄與設計師後台",
    seoTitle: "Meimate｜美業線上預約與提醒系統",
    seoDescription:
      "Meimate 美業線上預約系統 支援全天候手機預約 預約提醒 顧客紀錄與設計師後台 減少私訊往返與爽約",
    h1: "Meimate｜讓預約自己安靜地完成",
    lead: "客人隨時用手機選擇時段 到店前收到提醒 門店少回訊息 也少一點空檔",
    externalUrl: null,
    items: [
      { name: "手機預約", description: "客人隨時自行選擇時段 不必私訊往返" },
      { name: "預約提醒", description: "到店前自動通知 減少遺忘與爽約" },
      { name: "顧客紀錄", description: "保存喜好與來店紀錄 讓熟客服務更細緻" },
      { name: "回訪提醒", description: "發送保養提醒與活動 讓客人記得回來" },
      { name: "設計師後台", description: "每位設計師獨立查看行程 減少口頭確認" },
    ],
    sections: [
      {
        heading: "把喬時間的時間還給現場",
        body: "門店與個人設計師都能快速上線 建立順暢的預約流程",
      },
    ],
    faqs: [{ q: "可以和 LINE 一起使用嗎", a: "支援 LINE 的預約情境 串接細節歡迎透過 LINE 洽詢" }],
    sort: 15,
  },

  // ───────────── 美業學院 ─────────────
  {
    kind: "course",
    slug: "marketing",
    name: "行銷實戰",
    tagline: "建立自己的行銷判斷力",
    summary: "客群 內容 廣告與成交的邏輯 一次理清",
    seoTitle: "美業行銷實戰課｜客群 內容 廣告與成交邏輯",
    seoDescription:
      "LURE 吸引力美業學院行銷實戰課 帶店主與團隊理解客群 內容 廣告與成交的邏輯 建立自己的行銷判斷力",
    h1: "行銷實戰｜讓團隊自己具備判斷力",
    lead: "從曝光 詢問到成交 看懂每一步的作用 自己做或交給外包都能做出對的決定",
    items: [
      { name: "定義客群", description: "找出誰會為你的技術買單 以及他們在意什麼" },
      { name: "內容與信任", description: "理解哪些內容會讓人記住並願意預約" },
      { name: "廣告的角色", description: "清楚廣告能放大什麼 又不能補救什麼" },
      { name: "成交流程", description: "檢查詢問到預約的每一步 補上流失的環節" },
    ],
    sections: [
      {
        heading: "判斷力比技巧更重要",
        body: "理解行銷的結構之後 預算與人力才會放在真正有效的地方",
      },
    ],
    faqs: [{ q: "開課時間與費用如何查詢", a: "依每期場次公告 歡迎透過 LINE 詢問最新資訊" }],
    sort: 21,
  },
  {
    kind: "course",
    slug: "instagram",
    name: "IG 內容",
    tagline: "讓設計師的帳號成為穩定的入口",
    summary: "版面規劃 內容企劃 限時動態與預約入口",
    seoTitle: "美業 IG 內容課｜版面規劃 內容企劃與預約入口",
    seoDescription:
      "LURE 吸引力美業學院 IG 內容課 為設計師與門店團隊設計 學習版面規劃 內容企劃 限時動態互動與預約入口整理",
    h1: "IG 內容｜讓設計師的帳號成為穩定的入口",
    lead: "建立可以持續的版面與企劃方法 讓每一個設計師帳號都能安靜地累積客人",
    items: [
      { name: "作品牆規劃", description: "建立一致的風格 新客點進來就看得出專業" },
      { name: "日常企劃", description: "整理美業主題庫 不再每天煩惱要發什麼" },
      { name: "限時動態", description: "用日常互動拉近距離 讓觀望的人願意私訊" },
      { name: "預約入口", description: "整理主頁與連結 追蹤之後一步就能預約" },
    ],
    sections: [
      {
        heading: "設計師與門店夥伴都能上手",
        body: "不必等待外包排期 團隊自己就能穩定累積個人品牌與客源",
      },
    ],
    faqs: [{ q: "沒有經驗也能跟上嗎", a: "可以 課程以美業日常實作為主 最新場次請透過 LINE 詢問" }],
    sort: 22,
  },
  {
    kind: "course",
    slug: "photography",
    name: "攝影",
    tagline: "用手機拍出有質感的作品",
    summary: "構圖 光線 修圖與短影音 在門店就能完成",
    seoTitle: "美業攝影課｜手機構圖 光線 修圖與短影音",
    seoDescription:
      "LURE 吸引力美業學院攝影課 教美業團隊掌握構圖 光線 修圖與短影音拍攝剪輯 用手機拍出呈現手藝質感的畫面",
    h1: "攝影｜在門店就能拍出有質感的作品",
    lead: "學會構圖 光線 修圖與短影音 作品完成的當下 就能留下好的畫面",
    items: [
      { name: "構圖與光線", description: "善用店內光線 清楚呈現髮絲與細節" },
      { name: "基礎修圖", description: "讓照片乾淨一致 提升質感又不失真" },
      { name: "短影音分鏡", description: "把前後變化與手藝拍成完整的短片" },
      { name: "手機拍攝剪輯", description: "用手機完成拍攝與剪輯 流程簡單可重複" },
    ],
    sections: [
      {
        heading: "作品完成的當下就是最好的時機",
        body: "不必等攝影師檔期 團隊隨時都能留下有質感的照片與短片",
      },
    ],
    faqs: [{ q: "需要準備專業相機嗎", a: "不一定 多數作品照與短影音用手機就能完成" }],
    sort: 23,
  },
  {
    kind: "course",
    slug: "ai",
    name: "AI 導入",
    tagline: "把 AI 放進美業的日常工作",
    summary: "文案 圖像 企劃與客服流程 用 AI 省下重複的工作",
    seoTitle: "美業 AI 導入課｜文案 圖像 企劃與客服流程",
    seoDescription:
      "LURE 吸引力美業學院 AI 導入課 帶美業團隊把 AI 用在貼文文案 圖像素材 內容企劃與客服流程 省下重複工時",
    h1: "AI 導入｜把 AI 放進美業的日常工作",
    lead: "不談空泛的理論 直接把 AI 接進文案 素材 企劃與客服 讓時間回到客人身上",
    items: [
      { name: "文案協作", description: "產出貼近品牌語氣的貼文與廣告文案" },
      { name: "圖像輔助", description: "加速活動圖卡與視覺素材的製作" },
      { name: "內容企劃", description: "依淡旺季與主力服務排出整月主題" },
      { name: "客服流程", description: "整理常見回覆 減少重複輸入的時間" },
    ],
    sections: [
      {
        heading: "重複的工作交給 AI",
        body: "店主 小編與門店團隊不必寫程式 課後就能套用在日常工作",
      },
    ],
    faqs: [{ q: "不會寫程式也能學嗎", a: "可以 課程以實際工作操作為主 歡迎透過 LINE 詢問場次" }],
    sort: 24,
  },
];

export type OverviewCopy = { seoTitle: string; seoDescription: string; h1: string; lead: string; faqs: Faq[] };

export const overviews: Record<PageKind, OverviewCopy> = {
  service: {
    seoTitle: "美業品牌代操｜廣告投放 社群內容 官網建置",
    seoDescription:
      "LURE 吸引力品牌代操 為美業規劃廣告投放 社群內容與官網建置 從投放到內容 由同一個團隊維持品牌的語氣與節奏",
    h1: "品牌代操｜由同一個團隊 維持品牌的語氣與節奏",
    lead: "廣告 社群與官網放在同一個結構裡規劃 每一次曝光都指向同一個品牌",
    faqs: [
      { q: "可以只合作其中一項嗎", a: "可以 廣告 社群與官網都能單獨合作 也能依需求組合" },
      { q: "合作流程是什麼", a: "先了解門店現況 確認規劃與報價之後 由專屬團隊執行並定期說明" },
    ],
  },
  tool: {
    seoTitle: "LURE AI 系統｜廣告分析 AI 客服 預約與店務",
    seoDescription:
      "LURE AI 系統為美業門店設計 包含 luredash 廣告分析 lurechat AI 客服 lurebiz 在地商家管理 BeautyOS 店務與 Meimate 預約",
    h1: "AI 系統｜把每天的數據與對話 整理成可以使用的決策",
    lead: "廣告 私訊 商家評論 結帳與預約 每一套系統都能單獨導入 從門店最需要的環節開始",
    faqs: [
      { q: "AI 系統涵蓋哪些環節", a: "涵蓋廣告分析 私訊客服 Google 商家 店務抽成與線上預約" },
      { q: "可以先導入其中一套嗎", a: "可以 每一套都能單獨使用 顧問會依門店現況建議起點" },
    ],
  },
  course: {
    seoTitle: "LURE 美業學院｜行銷實戰 IG 內容 攝影 AI 導入",
    seoDescription:
      "LURE 吸引力美業學院 涵蓋行銷實戰 IG 內容 攝影與 AI 導入課程 讓美業團隊自己具備判斷力與執行力",
    h1: "美業學院｜讓團隊自己也具備判斷力",
    lead: "把代操現場累積的方法整理成課程 團隊不必只依賴外部 也能自己完成內容與判斷",
    faqs: [{ q: "課程時間與形式如何查詢", a: "依每期開課公告 也可安排門店內訓 歡迎透過 LINE 詢問" }],
  },
};

export type FaqData = { page: string; question: string; answer: string; sort: number };
export const faqs: FaqData[] = [
  {
    page: "home",
    question: "還不確定從哪裡開始 可以先談談嗎",
    answer: "可以 透過 LINE 或表單說明門店現況 顧問會先協助整理最需要處理的環節",
    sort: 1,
  },
  {
    page: "home",
    question: "LURE 的三個支柱分別是什麼",
    answer: "品牌代操負責廣告 社群與官網 AI 系統承接數據 客服與店務 美業學院讓團隊自己具備判斷力",
    sort: 2,
  },
  {
    page: "home",
    question: "一定要三個支柱一起合作嗎",
    answer: "不需要 從門店目前最需要的一項開始 結構可以一層一層往上蓋",
    sort: 3,
  },
  {
    page: "home",
    question: "如何預約諮詢與了解報價",
    answer: "透過 LINE 或網站表單留下資訊 上班時間顧問會主動與你聯繫",
    sort: 4,
  },
];

export const announcements = [
  { text: "預約 LURE 諮詢 從一次安靜的對話開始", href: LINE_URL, active: true, sort: 1 },
];
