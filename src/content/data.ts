/**
 * LURE 官網 v3 內容「單一真實來源」：
 * - 本機或資料庫連不上時，網站直接用這份資料（build 不會失敗）
 * - scripts/seed.ts 用這份資料灌進 Railway Postgres
 *
 * 架構只有三條線：代操（廣告投放／社群經營／網站製作）、AI 工具（luredash／lurechat／lurebiz／BeautyOS／Meimate）、
 * 課程（行銷觀念／IG 經營／拍攝攝影／AI 應用）。
 * 不捏造客戶、數字、獎項；舊站沒有的產品細節寫保守版本，列在 report「待 Jason 確認」。
 */
import type { ContentSection, Faq, ServiceItem } from "@/db/schema";

/**
 * 待填佔位：上線前必須換成真實資料（實績數字、案例名稱、「第一」的依據）。
 * 一律用 TODO() 產生，方便 `grep "{{待填:"` 列出清單；頁面上會以淺灰底標示。
 */
export const TODO = (what: string) => `{{待填:${what}}}`;
export const hasTodo = (...texts: string[]) => texts.some((t) => t.includes("{{待填:"));

/** 品牌定位句（hero 副標、關於頁、meta description 共用） */
export const POSITIONING = `美業數位轉型第一${TODO("第一的依據")}的團隊`;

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
  slogan: "讓品牌，產生吸引力。",
  description:
    "LURE 吸引力（吸引力科技有限公司，lure ai）提供廣告代操、社群經營與網站製作，自研 luredash、lurechat、lurebiz、BeautyOS、Meimate 等 AI 工具，並開設行銷、IG、拍攝與 AI 應用課程。",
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
    label: "週一至週五 09:00–18:00",
  },
  lineUrl: LINE_URL,
  instagram: "https://www.instagram.com/lure_marketing/",
  partners: ["Meta Business Partner", "Google Partner"],
};

export const home: HomeCopy = {
  tag: "LURE 吸引力 · 品牌成長夥伴",
  h1Lines: ["3 種方式，", "讓品牌產生"],
  h1Accent: "吸引力",
  lead: `${POSITIONING}。廣告代操、AI 工具與實戰課程，一個團隊幫你把流量變成業績。`,
  brandStory: [
    "LURE 吸引力是吸引力科技有限公司的品牌，也是 Meta 與 Google 的官方認證合作夥伴。我們做三件事：替品牌代操廣告、社群與網站；開發 lure ai 系列工具，把重複的行銷與門店工作交給 AI；再把做法整理成課程，讓團隊自己也學得會。",
    "LURE 的意思就是「吸引」。好的行銷不是追著客人跑，而是讓品牌的價值被對的人看見，客人自己走進來。我們長期服務美業品牌，從美髮、美容到個人設計師，熟悉門店從曝光、詢問到預約的每一步。",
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
  service: { base: "/services", label: "代操服務", navLabel: "代操服務" },
  tool: { base: "/ai-tools", label: "AI 工具", navLabel: "AI 工具" },
  course: { base: "/courses", label: "課程", navLabel: "課程" },
};

/**
 * 卡片標題（數字化）：{n} 會換成該頁 items 的數量，數字永遠跟內容一致。
 * 只放在程式碼，不進資料庫；沒有對應的 slug 就顯示名稱。
 */
export const cardHeadlines: Record<string, string> = {
  ads: "{n} 件事，讓廣告預算花對地方",
  social: "{n} 件事，把社群經營成品牌",
  web: "{n} 項服務，讓客人搜得到也約得到",
  luredash: "{n} 個 AI 功能，一眼看懂廣告成效",
  lurechat: "{n} 個功能，幫你接住每一則私訊",
  lurebiz: "{n} 個功能，管好你的 Google 商家",
  beautyos: "{n} 件店務，一套系統管好",
  meimate: "{n} 個功能，24 小時幫你接預約",
  marketing: "{n} 個單元，從零建立行銷觀念",
  instagram: "{n} 個單元，IG 越經營越有感",
  photography: "{n} 個單元，自己拍出好作品",
  ai: "{n} 個單元，把 AI 用進日常工作",
};
export const cardHeadline = (p: Pick<PageData, "slug" | "name" | "items">) =>
  cardHeadlines[p.slug]?.replace("{n}", String(p.items.length)) ?? p.name;

/** 各類的量詞：「3 種代操服務」「5 個 AI 工具」「4 堂實戰課」 */
export const kindCount: Record<PageKind, { unit: string; noun: string; item: string }> = {
  service: { unit: "種", noun: "代操服務", item: "服務內容" },
  tool: { unit: "個", noun: "AI 工具", item: "核心功能" },
  course: { unit: "堂", noun: "實戰課", item: "課程單元" },
};

/** 「5 個 AI 工具」「3 種代操服務」（英文前補空格） */
export const countLabel = (kind: PageKind, n: number) => {
  const { unit, noun } = kindCount[kind];
  return `${n} ${unit}${/^[A-Za-z0-9]/.test(noun) ? " " : ""}${noun}`;
};

/**
 * 反問痛點：每段開場先用一句白話問出美業老闆／設計師的痛點，再接解法與數字化標題。
 * 內容頁依 slug；總覽頁依 kind。只放在程式碼（不進資料庫）。
 */
export const painQuestions: Record<string, string> = {
  ads: "廣告費一直燒，詢問和預約卻沒變多？",
  social: "IG 天天發文，追蹤和預約還是沒起色？",
  web: "客人搜尋你的名字，卻只找到別人？",
  luredash: "廣告後台數字一大堆，看不出錢花得值不值？",
  lurechat: "私訊回不完，一忙就漏接客人？",
  lurebiz: "附近的人在找服務，卻先看到隔壁店？",
  beautyos: "月底算抽成、對帳，又要忙到半夜？",
  meimate: "預約靠私訊來回，一忙就漏接？",
  marketing: "做了很多行銷，卻說不出哪一招有用？",
  instagram: "IG 版面很亂，不知道下一篇要發什麼？",
  photography: "作品明明很好，拍出來卻不吸引人？",
  ai: "聽說 AI 很好用，卻不知道從哪裡開始？",
};
export const kindPain: Record<PageKind, string> = {
  service: "廣告費一直燒，客人卻沒變多？",
  tool: "私訊回不完、預約一直漏接？",
  course: "每次都要等外包，內容才出得來？",
};

/* ───────────── 服務實績／客戶案例（全部待填，不可捏造） ───────────── */
export type CaseStudy = {
  brand: string;
  industry: string;
  /** 合作前的痛點（用一句反問寫） */
  pain: string;
  /** LURE 做了什麼 */
  did: string;
  /** 用到的服務／工具（slug，對應內容頁） */
  uses: string[];
  results: { value: string; label: string }[];
  /** 案例圖片（門店或作品照，WebP，放 public/images/cases/；不要用含人臉的圖庫照） */
  image?: { src: string; width: number; height: number; alt: string };
  /** 還沒有圖片時，圖片位置顯示的待填說明 */
  imageTodo: string;
};
export const trackRecord = {
  stats: [
    { value: TODO("服務過的客戶（品牌）數"), label: "服務過的美業品牌" },
    { value: TODO("服務過的門店數"), label: "合作門店" },
  ],
};
export const caseStudies: CaseStudy[] = [1, 2, 3].map((n) => ({
  brand: TODO(`案例 ${n} 品牌名稱`),
  industry: TODO(`案例 ${n} 業態，例：美髮沙龍`),
  pain: TODO(`案例 ${n} 合作前的痛點（一句反問）`),
  did: TODO(`案例 ${n} LURE 做了什麼（用了哪些服務或工具）`),
  uses: [],
  imageTodo: TODO(`案例 ${n} 圖片：門店或作品照（WebP、16:10、不含假圖庫人臉）`),
  results: [
    { value: TODO(`案例 ${n} 成效數字 1`), label: TODO(`案例 ${n} 成效指標 1，例：每月預約數`) },
    { value: TODO(`案例 ${n} 成效數字 2`), label: TODO(`案例 ${n} 成效指標 2，例：廣告詢問成本`) },
  ],
}));

/** 實績／案例是否還有待填佔位（有就 noindex、不進 sitemap） */
export const casesHaveTodo = hasTodo(
  ...trackRecord.stats.map((s) => s.value),
  ...caseStudies.flatMap((c) => [c.brand, c.industry, c.pain, c.did, ...c.results.flatMap((r) => [r.value, r.label])]),
);

export function pagePath(p: Pick<PageData, "kind" | "slug">) {
  return `${kindMeta[p.kind].base}/${p.slug}`;
}

export const pages: PageData[] = [
  // ───────────── 代操 ─────────────
  {
    kind: "service",
    slug: "ads",
    name: "廣告投放",
    tagline: "Meta、Google 廣告代操",
    summary: "Meta 與 Google 官方認證夥伴，替你規劃受眾、素材與預算，目標是詢問與預約，不是點擊數。",
    seoTitle: "廣告代操｜Meta 廣告、Google 廣告投放",
    seoDescription:
      "LURE 吸引力提供 Meta（Facebook、Instagram）與 Google 廣告代操。官方認證夥伴團隊從受眾、素材、預算到私訊承接一起規劃，並用 luredash 追蹤每一筆預算的成效。",
    h1: "廣告代操｜4 件事，讓 Meta 與 Google 廣告預算花對地方",
    lead:
      "LURE 吸引力是 Meta Business Partner 與 Google Partner。我們替品牌規劃 Facebook、Instagram 與 Google 廣告，從受眾、素材、預算到私訊承接一起看，讓每一筆預算都對得上詢問與預約。",
    items: [
      { name: "Meta 廣告", description: "Facebook、Instagram 廣告策略、受眾設定與素材測試，依淡旺季調整預算。" },
      { name: "Google 廣告與商家曝光", description: "搜尋廣告與 Google 商家檔案優化，讓附近有需求的人搜尋時看到你。" },
      { name: "私訊承接輔導", description: "廣告帶來的私訊要接得住才會成交，我們一起檢查回覆流程與話術。" },
      { name: "成效報告", description: "定期檢視花費、詢問與預約，用數字說清楚錢花在哪裡、帶來什麼。" },
    ],
    sections: [
      {
        heading: "先找出符合 3 個條件的人，再決定錢花在哪",
        body: "同一筆預算，投給「附近、近期有需求、對這項服務有興趣」的人，和泛泛地投給大眾，結果差很多。我們先釐清你的客人是誰、想要什麼，再決定平台、受眾與素材。",
      },
      {
        heading: "用 luredash 1 個後台，看懂每一筆廣告預算",
        body: "LURE 自研的 luredash 會整合 Meta 廣告帳戶數據，用 AI 協助監控成效與判讀受眾表現。你不用自己研究後台，也能知道每一筆預算帶來了什麼。",
      },
    ],
    faqs: [
      { q: "LURE 吸引力有哪些廣告平台認證？", a: "LURE 吸引力是 Meta Business Partner 與 Google Partner，兩個平台的官方認證合作夥伴。" },
      { q: "廣告代操費用怎麼算？", a: "依品牌規模、平台與目標而定，廣告預算與代操服務費分開計算。歡迎透過 LINE 告訴我們你的狀況，顧問會提供建議與報價。" },
      { q: "預算不多也可以投廣告嗎？", a: "可以。預算有限時更需要精準：先鎖定最有機會成交的客群與服務，再依成效逐步調整。" },
    ],
    sort: 1,
  },
  {
    kind: "service",
    slug: "social",
    name: "社群經營",
    tagline: "IG、Facebook 社群代操",
    summary: "從帳號定位、貼文企劃、視覺設計到短影音，讓第一次看到你的人就想追蹤、想預約。",
    seoTitle: "社群代操｜IG、Facebook 社群經營與短影音",
    seoDescription:
      "LURE 吸引力社群代操：帳號健檢與定位、IG／Facebook 貼文企劃、美編設計、短影音與口碑經營，用內容建立信任，帶動詢問與預約。",
    h1: "社群代操｜5 件事，把 IG 與 Facebook 經營成品牌",
    lead:
      "客人決定之前，一定會先看你的 IG。LURE 吸引力從帳號定位開始，規劃貼文、設計視覺、拍攝短影音並經營口碑，讓品牌的專業被看見、被記住。",
    items: [
      { name: "帳號健檢與定位", description: "盤點現有帳號、找出目標客群與差異化，決定內容方向。" },
      { name: "貼文企劃與文案", description: "規劃每月主題、文案與發佈節奏，讓帳號持續有料。" },
      { name: "視覺設計", description: "貼文、Banner、海報與價目表設計，建立一致的品牌視覺。" },
      { name: "短影音", description: "店家介紹與個人品牌短影音，從腳本、拍攝到剪輯。" },
      { name: "口碑經營", description: "規劃論壇與社群上的討論內容，讓客人搜尋時看得到評價。" },
    ],
    sections: [
      {
        heading: "先回答 3 個問題，再開始發文",
        body: "每個帳號都從健檢與定位開始：你的客人是誰、和同業差在哪、作品要怎麼呈現。方向對了，每一篇貼文才會累積成品牌。",
      },
      {
        heading: "用短影音，把手藝、環境、個性 3 件事拍給客人看",
        body: "服務業是人的生意。用短影音呈現手藝、環境與個性，比單張圖片更容易建立信任，也更容易被推薦給新的潛在客人。",
      },
    ],
    faqs: [
      { q: "社群代操包含哪些內容？", a: "依方案組合，可包含帳號健檢與定位、每月貼文企劃與設計、短影音與口碑經營。實際篇數與內容會依需求規劃。" },
      { q: "只想做短影音可以嗎？", a: "可以。短影音、視覺設計都能單獨合作，也能和廣告投放搭配。" },
    ],
    sort: 2,
  },
  {
    kind: "service",
    slug: "web",
    name: "網站製作",
    tagline: "一頁式網站、品牌官網、SEO",
    summary: "設計師一頁式網站、品牌官網與電商網站，手機優先、後台好改，並做好基礎 SEO。",
    seoTitle: "網站製作｜一頁式網站、品牌官網與 SEO",
    seoDescription:
      "LURE 吸引力網站製作：設計師一頁式網站、品牌官網、活動頁與電商網站。手機優先、後台可自行更新，並做好 SEO，讓客人搜尋時找得到你。",
    h1: "網站製作｜5 項服務，從一頁式網站到品牌官網",
    lead:
      "社群會改演算法，網站永遠是你的。LURE 吸引力製作一頁式網站、品牌官網與電商網站，把作品、服務、評價與預約放在一起，並做好 SEO 讓搜尋找得到。",
    externalUrl: LANDING_URL,
    items: [
      { name: "設計師一頁式網站", description: "為美髮、美容設計師打造的個人官網，附後台，可自行更新作品、服務與預約連結。", href: LANDING_URL },
      { name: "品牌官網", description: "介紹品牌、服務與門店資訊的正式網站，作為所有廣告與社群的落腳處。" },
      { name: "活動頁與一頁式銷售頁", description: "為廣告導流設計的單頁網站，專注一個行動：諮詢、預約或購買。" },
      { name: "電商網站", description: "販售商品、課程或票券的線上通路。" },
      { name: "SEO 與 Google 商家", description: "標題、結構化資料、在地關鍵字與 Google 商家串接，讓網站被搜尋到。" },
    ],
    sections: [
      {
        heading: "網站做得到、貼文做不到的 3 件事",
        body: "貼文會被洗下去，網站不會。網站能被 Google 收錄，客人搜尋你的名字或「地區＋服務」時更容易找到你，也能一次把服務、價格與預約方式說清楚。",
      },
      {
        heading: "新作品、新價目、新連結，3 種更新自己就能改",
        body: "網站附後台編輯，新作品、新價目、新的預約連結都能自行更新。版型以手機優先設計，因為大多數客人都在手機上看。",
      },
    ],
    faqs: [
      { q: "設計師一頁式網站在哪裡看？", a: "可以到 landing.lure.com.tw 瀏覽設計師一頁式網站的介紹與方案，或透過 LINE 詢問。" },
      { q: "網站上線後可以自己修改嗎？", a: "可以。網站附後台，常用的內容都能自行更新，不需要工程人員。" },
    ],
    sort: 3,
  },

  // ───────────── AI 工具 ─────────────
  {
    kind: "tool",
    slug: "luredash",
    name: "luredash",
    tagline: "Meta 廣告 AI 分析平台",
    summary: "整合 Meta 廣告帳戶數據，用 AI 監控成效、判讀受眾並提出優化建議。",
    seoTitle: "luredash｜Meta 廣告 AI 智能分析平台",
    seoDescription:
      "luredash 是 LURE 吸引力自研的 Meta 廣告 AI 智能平台：整合廣告帳戶數據，以 AI 監控成效、判讀受眾表現並提出優化建議，讓預算花在真正會成交的客人身上。",
    h1: "luredash｜4 個 AI 功能，一眼看懂 Meta 廣告成效",
    lead:
      "luredash 是 LURE 吸引力自研的 lure ai 工具之一。它整合 Meta 廣告帳戶數據，用 AI 監控成效、判讀受眾表現並提出優化建議，讓廣告預算花在真正會進店的客人身上。",
    externalUrl: "https://luredash.lure.com.tw/",
    items: [
      { name: "廣告數據整合", description: "把 Meta 廣告帳戶的數據集中在同一個畫面。" },
      { name: "AI 成效監控", description: "持續追蹤廣告表現，提醒需要注意的變化。" },
      { name: "受眾判讀", description: "協助判讀哪些受眾與素材表現較好。" },
      { name: "優化建議", description: "依數據提出下一步可以調整的方向。" },
    ],
    sections: [
      { heading: "luredash 最適合這 2 種團隊", body: "需要投放 Meta 廣告、但沒時間天天研究後台的品牌與店家，以及需要管理多個廣告帳戶的行銷團隊。" },
    ],
    faqs: [{ q: "luredash 要怎麼開始使用？", a: "可以前往 luredash.lure.com.tw，或透過 LINE 洽詢導入方式。" }],
    sort: 11,
  },
  {
    kind: "tool",
    slug: "lurechat",
    name: "lurechat",
    tagline: "FB、IG 私訊 AI 客服",
    summary: "收攏 Facebook、Instagram 私訊與留言，AI 協助分類、草擬回覆與追蹤未處理訊息。",
    seoTitle: "lurechat｜Facebook、Instagram 私訊 AI 客服平台",
    seoDescription:
      "lurechat 是 LURE 吸引力自研的 Meta AI 客服管理平台：統一收攏 Facebook、Instagram 私訊與留言，由 AI 協助分類、草擬回覆與追蹤未處理訊息，避免詢問流失。",
    h1: "lurechat｜4 個功能，讓 AI 幫你接住 FB 與 IG 私訊",
    lead:
      "廣告帶來詢問，沒人即時回就會流失。lurechat 把 Facebook、Instagram 的私訊與留言集中在一起，由 AI 協助分類、草擬回覆並追蹤還沒處理的訊息。",
    externalUrl: "https://lurechat.zeabur.app/",
    items: [
      { name: "訊息集中", description: "Facebook、Instagram 私訊與留言在同一個收件匣處理。" },
      { name: "AI 分類", description: "自動整理訊息類型，先處理最重要的詢問。" },
      { name: "AI 草擬回覆", description: "依情境產生回覆草稿，由人確認後送出。" },
      { name: "未處理追蹤", description: "提醒還沒回覆的訊息，避免客人被晾著。" },
    ],
    sections: [{ heading: "遇到這 3 種狀況，就交給 lurechat", body: "私訊量大、客服人力有限，或常在忙碌時漏回訊息的品牌與門店。" }],
    faqs: [{ q: "lurechat 會自動代替我回覆嗎？", a: "lurechat 以協助為主：AI 會分類訊息並草擬回覆，實際送出方式可依你的流程設定，導入前顧問會一起確認。" }],
    sort: 12,
  },
  {
    kind: "tool",
    slug: "lurebiz",
    name: "lurebiz",
    tagline: "Google 商家管理平台",
    summary: "集中管理 Google 商家檔案、貼文與評論回覆，優化在地搜尋排名。",
    seoTitle: "lurebiz｜Google 商家檔案管理平台",
    seoDescription:
      "lurebiz 是 LURE 吸引力自研的 Google 商家管理平台：集中管理商家檔案、貼文與評論回覆，優化在地搜尋，讓附近的客人搜尋時先看到你。",
    h1: "lurebiz｜4 個功能，把 Google 商家管理變簡單",
    lead:
      "附近的客人搜尋服務時，Google 商家是他們第一個看到的資訊。lurebiz 讓你集中管理商家檔案、貼文與評論回覆，把在地搜尋這件事做好。",
    externalUrl: "https://lurebiz.lure.com.tw/",
    items: [
      { name: "商家檔案管理", description: "營業資訊、服務與照片集中維護。" },
      { name: "貼文發佈", description: "在 Google 商家上發佈最新消息與活動。" },
      { name: "評論回覆", description: "集中查看與回覆評論，經營線上口碑。" },
      { name: "在地搜尋優化", description: "協助提升在地搜尋與地圖上的曝光。" },
    ],
    sections: [{ heading: "lurebiz 最適合這 2 種店家", body: "有實體門店、客人多來自附近區域的品牌，或需要同時管理多家分店商家檔案的團隊。" }],
    faqs: [{ q: "lurebiz 適合多家分店嗎？", a: "lurebiz 的設計就是集中管理商家檔案；分店數量與權限設定可透過 LINE 洽詢。" }],
    sort: 13,
  },
  {
    kind: "tool",
    slug: "beautyos",
    name: "BeautyOS",
    tagline: "美業店務管理系統",
    summary: "結帳、收支、抽成薪資、報表、進銷存與行銷活動，整合在一套店務系統。",
    seoTitle: "BeautyOS｜美業店務管理系統（結帳、薪資、報表、庫存）",
    seoDescription:
      "BeautyOS 是 LURE 吸引力為美業打造的店務管理系統：每日打單結帳、收支管理、抽成與薪資、報表分析、商品進銷存與行銷活動，一套系統管好門店。",
    h1: "BeautyOS｜從結帳到庫存，5 件店務一套管好",
    lead:
      "門店每天的結帳、抽成、薪資、庫存和報表，不該散落在紙本與好幾份試算表裡。BeautyOS 把美業店務整合在一套系統，讓數字清楚、管理省力。",
    externalUrl: null,
    items: [
      { name: "打單結帳", description: "每日結帳與收支管理。" },
      { name: "抽成與薪資", description: "依店內規則設定抽成，薪資計算更清楚。" },
      { name: "報表分析", description: "營收與營運報表，看懂店裡的數字。" },
      { name: "進銷存", description: "商品進貨、銷售與庫存管理。" },
      { name: "行銷活動", description: "支援店內行銷與活動功能。" },
    ],
    sections: [{ heading: "1 間店有多位設計師？BeautyOS 就是為你做的", body: "有多位設計師或美容師、需要處理抽成與薪資的美髮、美容門店。" }],
    faqs: [{ q: "BeautyOS 怎麼導入？", a: "導入方式與費用依門店規模而定，請透過 LINE 洽詢，顧問會說明流程。" }],
    sort: 14,
  },
  {
    kind: "tool",
    slug: "meimate",
    name: "Meimate",
    tagline: "美業線上預約系統",
    summary: "24 小時手機預約、自動提醒、客戶管理與設計師專屬後台。",
    seoTitle: "Meimate｜美業線上預約系統（手機預約、自動提醒）",
    seoDescription:
      "Meimate 是 LURE 吸引力的美業線上預約系統：客人 24 小時用手機預約，系統自動提醒，搭配客戶關係管理、行銷推播與設計師專屬後台。",
    h1: "Meimate｜5 個功能，美業線上預約 24 小時不打烊",
    lead:
      "客人想預約時，不必等你回訊息。Meimate 讓客人 24 小時用手機預約，系統自動提醒，設計師也有自己的後台管理行程。",
    externalUrl: null,
    items: [
      { name: "24 小時手機預約", description: "客人隨時自己預約，減少私訊來回。" },
      { name: "自動提醒", description: "預約前自動提醒，降低爽約。" },
      { name: "客戶關係管理", description: "記錄客人資料與來店紀錄。" },
      { name: "行銷推播", description: "對既有客人發送活動與回訪訊息。" },
      { name: "設計師專屬後台", description: "每位設計師管理自己的行程。" },
    ],
    sections: [{ heading: "Meimate 適合這 2 種人：美業門店與個人設計師", body: "預約主要靠私訊或電話、常因回覆不及而流失客人的美業門店與個人設計師。" }],
    faqs: [{ q: "Meimate 可以和 LINE 一起用嗎？", a: "Meimate 支援 LINE 生態圈的使用情境，實際串接方式請透過 LINE 洽詢。" }],
    sort: 15,
  },

  // ───────────── 課程 ─────────────
  {
    kind: "course",
    slug: "marketing",
    name: "行銷觀念",
    tagline: "從零建立行銷思維",
    summary: "認識數位行銷的基本架構：客群、內容、廣告與轉換，知道每一步為什麼要做。",
    seoTitle: "行銷觀念課｜數位行銷入門與品牌經營基礎",
    seoDescription:
      "LURE 吸引力行銷觀念課：從零認識數位行銷，學會定義客群、規劃內容、理解廣告與轉換，建立品牌經營的基本功。",
    h1: "行銷觀念課｜4 個單元，數位行銷從零開始",
    lead: "工具會一直變，觀念不會。LURE 吸引力的行銷觀念課帶你從零認識數位行銷，知道客人從看見、詢問到成交，每一步該做什麼。",
    items: [
      { name: "定義你的客群", description: "找出誰最可能成為你的客人，以及他們在意什麼。" },
      { name: "內容與品牌", description: "用內容建立信任，讓品牌被記住。" },
      { name: "廣告的角色", description: "了解廣告能做什麼、不能做什麼。" },
      { name: "從詢問到成交", description: "看懂轉換的每一個環節，找出流失在哪裡。" },
    ],
    sections: [{ heading: "這堂課適合 2 種人：剛起步的創業者與團隊", body: "剛開始經營品牌或門店、想先建立完整行銷觀念的創業者與團隊。" }],
    faqs: [{ q: "課程怎麼上？多少錢？", a: "開課時間、形式與費用請透過 LINE 洽詢最新資訊。" }],
    sort: 21,
  },
  {
    kind: "course",
    slug: "instagram",
    name: "IG 經營",
    tagline: "IG 版面與內容經營",
    summary: "學會 Instagram 版面規劃、貼文與限動的經營方法，打造讓人想追蹤的帳號。",
    seoTitle: "IG 經營課｜Instagram 版面規劃與內容經營",
    seoDescription:
      "LURE 吸引力 IG 經營課：學會 Instagram 視覺版面規劃、貼文與限時動態經營、內容企劃與互動技巧，打造讓人想追蹤、想預約的帳號。",
    h1: "IG 經營課｜4 個單元，學會 Instagram 版面與內容",
    lead: "客人看你的 IG，就像走進你的店。IG 經營課帶你規劃版面、企劃內容、經營互動，讓帳號成為品牌最好的門面。",
    items: [
      { name: "版面規劃", description: "建立一致的視覺風格，讓作品牆一眼看出你是誰。" },
      { name: "內容企劃", description: "規劃貼文主題與節奏，不再每天煩惱要發什麼。" },
      { name: "限時動態與互動", description: "用限動與互動功能拉近和粉絲的距離。" },
      { name: "從追蹤到預約", description: "把個人檔案與連結設計成好預約的入口。" },
    ],
    sections: [{ heading: "設計師、店主、小編，這 3 種人最適合", body: "自己經營 IG 的設計師、店主與小編。" }],
    faqs: [{ q: "完全沒經驗可以上嗎？", a: "可以，課程從基礎開始。開課資訊請透過 LINE 洽詢。" }],
    sort: 22,
  },
  {
    kind: "course",
    slug: "photography",
    name: "拍攝／攝影",
    tagline: "商業拍攝與短影音",
    summary: "構圖、打光到後製，再到短影音的腳本、拍攝與剪輯，用手機也能拍出質感。",
    seoTitle: "拍攝攝影課｜商業攝影、作品拍攝與短影音剪輯",
    seoDescription:
      "LURE 吸引力拍攝攝影課：學會商業攝影的構圖、打光與後製，以及短影音的腳本、拍攝與剪輯，拍出讓作品更有質感的照片與影片。",
    h1: "拍攝攝影課｜4 個單元，自己拍出好作品照與短影音",
    lead: "好作品要被拍好才看得見。拍攝攝影課從構圖、打光到後製，再到短影音的腳本、拍攝與剪輯，教你拍出有質感的內容。",
    items: [
      { name: "構圖與打光", description: "掌握構圖與光線，讓作品的細節被看見。" },
      { name: "後製修圖", description: "基礎後製，讓照片風格一致。" },
      { name: "短影音腳本", description: "從想法到分鏡，規劃一支好看的短片。" },
      { name: "拍攝與剪輯", description: "用手機也能完成拍攝與剪輯。" },
    ],
    sections: [{ heading: "設計師、店主、內容團隊，3 種人都用得上", body: "需要自己拍作品照、拍短影音的設計師、店主與內容團隊。" }],
    faqs: [{ q: "需要準備相機嗎？", a: "不一定，多數內容可以用手機完成。開課資訊與器材建議請透過 LINE 洽詢。" }],
    sort: 23,
  },
  {
    kind: "course",
    slug: "ai",
    name: "AI 應用",
    tagline: "把 AI 用在日常行銷",
    summary: "學會用 AI 協助文案、圖像、內容企劃與客服等日常工作，省下時間做更重要的事。",
    seoTitle: "AI 應用課｜AI 行銷文案、圖像與工作流程應用",
    seoDescription:
      "LURE 吸引力 AI 應用課：學會用 AI 工具協助行銷文案、圖像製作、內容企劃與客服回覆，把重複的工作交給 AI，讓團隊專注在服務與創意。",
    h1: "AI 應用課｜4 個單元，把 AI 用在行銷與營運",
    lead: "AI 不是取代你，而是幫你省下重複的時間。AI 應用課帶你把 AI 用在文案、圖像、內容企劃與客服等日常工作上。",
    items: [
      { name: "AI 文案", description: "用 AI 協助發想與撰寫貼文、廣告文案。" },
      { name: "AI 圖像", description: "用 AI 協助製作與調整行銷素材。" },
      { name: "內容企劃", description: "讓 AI 幫你整理主題與排程想法。" },
      { name: "AI 客服與流程", description: "認識 AI 如何協助回覆訊息與整理流程。" },
    ],
    sections: [{ heading: "店主、行銷人員、團隊，3 種人都能馬上用", body: "想把 AI 實際用在工作上、但不知道從哪裡開始的店主、行銷人員與團隊。" }],
    faqs: [{ q: "需要會寫程式嗎？", a: "不需要。課程以實際操作為主，開課資訊請透過 LINE 洽詢。" }],
    sort: 24,
  },
];

/** h1 裡的 {n} 會換成該類頁面的數量 */
export type OverviewCopy = { seoTitle: string; seoDescription: string; h1: string; lead: string; faqs: Faq[] };

export const overviews: Record<PageKind, OverviewCopy> = {
  service: {
    seoTitle: "代操服務｜廣告投放、社群經營、網站製作",
    seoDescription: "LURE 吸引力代操服務：Meta 與 Google 廣告投放、IG／Facebook 社群經營、一頁式網站與品牌官網製作，一個團隊把流量變成業績。",
    h1: "LURE 代操服務｜廣告、社群、網站，{n} 種服務一次顧好",
    lead: "廣告帶來流量，社群建立信任，網站把人留下來。LURE 吸引力把三件事接成一條線，讓每一個看見你的人都有下一步。",
    faqs: [
      { q: "可以只委託其中一項嗎？", a: "可以。廣告投放、社群經營、網站製作都能單獨合作，也能依需求組合。" },
      { q: "合作流程是什麼？", a: "先透過 LINE 或表單聊聊你的品牌與目標，顧問會提出建議與報價，確認後開始執行並定期回報成效。" },
    ],
  },
  tool: {
    seoTitle: "LURE AI 工具｜luredash、lurechat、lurebiz、BeautyOS、Meimate",
    seoDescription: "lure ai 是 LURE 吸引力自研的 AI 工具：luredash 廣告分析、lurechat AI 客服、lurebiz Google 商家管理、BeautyOS 店務系統、Meimate 預約系統。",
    h1: "LURE AI 工具｜{n} 個自研工具，把行銷與門店交給 AI",
    lead: "lure ai 是 LURE 吸引力自己開發的工具。從廣告數據、私訊客服、Google 商家，到店務與預約，每一套都從門店真實的問題出發。",
    faqs: [
      { q: "lure ai 是什麼？", a: "lure ai 是 LURE 吸引力自研的工具系列，目前包含 luredash、lurechat、lurebiz、BeautyOS 與 Meimate。" },
      { q: "可以只用其中一套嗎？", a: "可以，每套工具都能單獨使用。顧問會依你的門店規模與需求建議合適的組合。" },
    ],
  },
  course: {
    seoTitle: "行銷課程｜行銷觀念、IG 經營、拍攝攝影、AI 應用",
    seoDescription: "LURE 吸引力實戰課程：行銷觀念、IG 經營、拍攝與攝影、AI 應用，把代操現場的做法教給你，讓團隊自己也做得出好內容。",
    h1: "LURE 實戰課程｜{n} 堂課，讓團隊自己做得到",
    lead: "不是每件事都要外包。LURE 吸引力把代操現場的做法整理成課程，帶你的團隊學會行銷觀念、IG 經營、拍攝攝影與 AI 應用。",
    faqs: [{ q: "課程在哪裡上？", a: "開課時間、地點與形式會依每期安排，請透過 LINE 洽詢最新資訊。" }],
  },
};

export type FaqData = { page: string; question: string; answer: string; sort: number };
export const faqs: FaqData[] = [
  {
    page: "home",
    question: "LURE 吸引力是什麼樣的公司？",
    answer:
      "LURE 吸引力（吸引力科技有限公司）提供廣告代操、社群經營與網站製作，自研 lure ai 工具，並開設行銷課程。我們是 Meta 與 Google 的官方認證合作夥伴。",
    sort: 1,
  },
  {
    page: "home",
    question: "lure ai 有哪些工具？",
    answer: "目前包含 luredash（Meta 廣告 AI 分析）、lurechat（FB、IG 私訊 AI 客服）、lurebiz（Google 商家管理）、BeautyOS（美業店務系統）與 Meimate（線上預約系統）。",
    sort: 2,
  },
  { page: "home", question: "合作費用怎麼計算？", answer: "依服務內容與規模報價。歡迎透過 LINE 或諮詢表單告訴我們你的狀況，顧問會提供建議。", sort: 3 },
  { page: "home", question: "要怎麼開始？", answer: "加入 LURE 吸引力 LINE 官方帳號，或填寫網站上的諮詢表單，我們會在上班時間與你聯繫。", sort: 4 },
];

export const announcements = [
  { text: "LURE 吸引力為 Meta 與 Google 官方認證合作夥伴，歡迎預約免費諮詢", href: LINE_URL, active: true, sort: 1 },
];
