/**
 * LURE 官網內容「單一真實來源」：
 * - 全站以美業商家痛點為主軸，字數精簡至單行短句，搭配圖示與動態視覺傳達重點。
 * - 只涵蓋現有三條線：代操（廣告 社群 網站）、AI 工具（luredash lurechat lurebiz BeautyOS Meimate）、
 *   課程（行銷觀念 IG 經營 拍攝攝影 AI 應用）。
 * - 絕不捏造客戶、數字、獎項或未經證實的認證；未知數字保留 TODO(...) 佔位。
 */
import type { ContentSection, Faq, ServiceItem } from "@/db/schema";

export const TODO = (what: string) => `{{待填:${what}}}`;
export const hasTodo = (...texts: string[]) => texts.some((t) => t.includes("{{待填:"));

/** 品牌定位句（保留現有 TODO 佔位） */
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
  slogan: "讓品牌 產生吸引力",
  description:
    "LURE 吸引力 專為美業商家解決找客 私訊漏接 搜尋找不到與店務混亂 提供代操 lure ai 工具與團隊實戰課程",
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
  tag: "LURE 吸引力 美業成長夥伴",
  h1Lines: ["美業找客不再硬扛", "讓品牌產生"],
  h1Accent: "吸引力",
  lead: `${POSITIONING} 幫髮廊 美容 美甲 美睫解決找客 私訊與店務難題`,
  brandStory: [
    "美業老闆忙著顧技術與客人 沒時間再研究廣告 私訊與對帳",
    "LURE 先聽你卡在哪裡 再對症安排代操 AI 工具或團隊實戰訓練",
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

/* ───────────── 服務實績／客戶案例（全部待填，不可捏造） ───────────── */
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

export const trackRecord = {
  stats: [
    { value: TODO("服務過的客戶 品牌 數"), label: "服務過的美業品牌" },
    { value: TODO("服務過的門店數"), label: "合作門店" },
  ],
};

export const caseStudies: CaseStudy[] = [1, 2, 3].map((n) => ({
  brand: TODO(`案例 ${n} 品牌名稱`),
  industry: TODO(`案例 ${n} 業態 例 美髮沙龍`),
  pain: TODO(`案例 ${n} 合作前的痛點 一句反問`),
  did: TODO(`案例 ${n} LURE 做了什麼 用了哪些服務或工具`),
  uses: [],
  imageTodo: TODO(`案例 ${n} 圖片 門店或作品照 WebP 16:10 不含假圖庫人臉`),
  results: [
    { value: TODO(`案例 ${n} 成效數字 1`), label: TODO(`案例 ${n} 成效指標 1 例 每月預約數`) },
    { value: TODO(`案例 ${n} 成效數字 2`), label: TODO(`案例 ${n} 成效指標 2 例 廣告詢問成本`) },
  ],
}));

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
    tagline: "解決廣告燒錢沒預約",
    summary: "規劃 Meta 與 Google 精準受眾與素材 目標對準進店預約",
    seoTitle: "美業廣告代操｜解決 Meta 與 Google 廣告燒錢沒預約",
    seoDescription:
      "LURE 吸引力提供美業 Meta 與 Google 廣告代操 從受眾 素材到私訊承接一次規劃 搭配 luredash 追蹤成效",
    h1: "廣告投放代操｜讓預算對準會預約的客人",
    lead: "重整附近精準受眾與素材 同步檢視私訊承接 不再白燒廣告費",
    items: [
      { name: "Meta 廣告優化", description: "鎖定附近美業客群 持續測試素材與預算" },
      { name: "Google 搜尋曝光", description: "搜尋廣告加商家優化 附近一搜就看到你" },
      { name: "私訊承接檢視", description: "優化回覆節奏與話術 接住每一則詢問" },
      { name: "透明成效回報", description: "定期核對花費與詢問 清楚交代每筆預算" },
    ],
    sections: [
      {
        heading: "只投給附近真正想預約的人",
        body: "先釐清主力項目與客群輪廓 再規劃平台與素材 避開無效點擊",
      },
      {
        heading: "搭配 luredash 看懂每筆預算",
        body: "用 AI 監控廣告表現與受眾成本 老闆不研究後台也看得懂",
      },
    ],
    faqs: [
      { q: "以前投廣告沒預約能改善嗎", a: "先抓出受眾 素材或私訊承接的斷層 再重新調整投放" },
      { q: "廣告代操費用怎麼算", a: "依門店規模與平台報價 廣告費與代操費分開 歡迎 LINE 詢問" },
      { q: "小店或個人設計師適合嗎", a: "適合 預算越有限越該集中投給主力項目與周邊客群" },
    ],
    sort: 1,
  },
  {
    kind: "service",
    slug: "social",
    name: "社群經營",
    tagline: "解決 IG 發文沒起色",
    summary: "定位 貼文 視覺與短影音一次到位 讓陌生客滑過就想約",
    seoTitle: "美業社群代操｜解決 IG Facebook 發文沒人預約與版面雜亂",
    seoDescription:
      "LURE 吸引力提供美業社群代操 帳號定位 貼文企劃 視覺設計 短影音與口碑經營 把手藝變信任與預約",
    h1: "社群經營代操｜讓好手藝在 IG 被看見",
    lead: "從定位 視覺到短影音建立品牌信任 讓瀏覽自然變預約",
    items: [
      { name: "帳號健檢定位", description: "找出與同業差異 明確對準想吸引的客群" },
      { name: "貼文企劃文案", description: "穩定排程與主題 現場忙也不斷更" },
      { name: "一致品牌視覺", description: "統一貼文海報與價目表 一眼記住你的風格" },
      { name: "手藝門店短影音", description: "腳本拍攝剪輯全包 直接展現技術與環境" },
      { name: "線上口碑經營", description: "累積社群與論壇討論 降低新客猶豫" },
    ],
    sections: [
      {
        heading: "先有定位 再談穩定發文",
        body: "釐清品牌差異與客群喜好 每篇內容才真正累積成預約",
      },
      {
        heading: "短影音最快建立陌生信任",
        body: "直接拍出操作細節與現場質感 比單張圖片更有說服力",
      },
    ],
    faqs: [
      { q: "可以只做短影音或視覺嗎", a: "可以 依門店最缺的環節單獨合作 或搭配廣告投放" },
      { q: "現場很忙會耗很多溝通時間嗎", a: "前期對齊風格與每月排程 盡量不干擾你服務客人" },
    ],
    sort: 2,
  },
  {
    kind: "service",
    slug: "web",
    name: "網站製作",
    tagline: "解決網路上找不到你",
    summary: "打造手機好逛 好搜 好改的官網與設計師一頁式網站",
    seoTitle: "美業網站製作｜設計師一頁式網站 品牌官網與在地 SEO",
    seoDescription:
      "LURE 吸引力製作美業品牌官網與設計師一頁式網站 手機優先附後台與基礎 SEO 讓附近客人搜得到也約得到",
    h1: "網站製作｜搜得到也約得到的品牌門面",
    lead: "把作品 價目 評價與預約收在同一個入口 不怕貼文被洗掉",
    externalUrl: LANDING_URL,
    items: [
      { name: "設計師一頁式網站", description: "專屬個人門面 附後台隨時改作品與預約連結", href: LANDING_URL },
      { name: "美業品牌官網", description: "完整呈現服務與門店 承接廣告與搜尋流量" },
      { name: "活動導流單頁", description: "聚焦單一行動 專為檔期與廣告轉換設計" },
      { name: "商品與票券電商", description: "髮品 保養品與課程票券線上直接成交" },
      { name: "基礎 SEO 與商家串接", description: "優化標題與在地關鍵字 搜尋地區服務找得到" },
    ],
    sections: [
      {
        heading: "貼文會洗掉 網站永遠留著",
        body: "讓 Google 收錄店名與服務 客人一次看清作品 價目與預約",
      },
      {
        heading: "附後台 自己就能隨時更新",
        body: "新作品 新價目手機優先排版 不必每次修改都等工程師",
      },
    ],
    faqs: [
      { q: "設計師一頁式網站在哪看", a: "可前往 landing.lure.com.tw 瀏覽 或加 LINE 詢問" },
      { q: "上線後自己改內容會難嗎", a: "不會 附直覺後台 日常照片文字連結都能自己改" },
    ],
    sort: 3,
  },

  // ───────────── AI 工具 ─────────────
  {
    kind: "tool",
    slug: "luredash",
    name: "luredash",
    tagline: "解決廣告後台看不懂",
    summary: "整合 Meta 廣告數據 AI 監控成效並提示預算優化方向",
    seoTitle: "luredash｜解決 Meta 廣告後台看不懂的 AI 分析平台",
    seoDescription:
      "luredash 整合 Meta 廣告數據 以 AI 監控成效與判讀受眾 幫美業店家一眼看清預算花得值不值",
    h1: "luredash｜AI 幫你盯緊每一筆廣告預算",
    lead: "把複雜的 Meta 廣告數據收成一個畫面 快速判讀成效與調整方向",
    externalUrl: "https://luredash.lure.com.tw/",
    items: [
      { name: "廣告數據集中", description: "所有帳戶關鍵指標整合在同一畫面" },
      { name: "AI 成效監控", description: "持續追蹤波動 第一時間提醒異常花費" },
      { name: "受眾素材判讀", description: "快速分辨哪一組受眾與素材最省成本" },
      { name: "優化方向建議", description: "依實際數據給調整建議 不憑感覺猜" },
    ],
    sections: [
      {
        heading: "沒空天天看後台 也能掌握預算",
        body: "單店老闆或多店團隊都能在幾分鐘內看懂廣告表現",
      },
    ],
    faqs: [{ q: "怎麼開始使用 luredash", a: "前往 luredash.lure.com.tw 或加 LINE 由顧問協助導入" }],
    sort: 11,
  },
  {
    kind: "tool",
    slug: "lurechat",
    name: "lurechat",
    tagline: "解決私訊回不完漏接",
    summary: "集中管理 FB IG 私訊留言 AI 分類草擬回覆並追蹤未處理",
    seoTitle: "lurechat｜解決 FB IG 私訊回不完漏接的 AI 客服平台",
    seoDescription:
      "lurechat 集中收攏 FB 與 IG 私訊留言 由 AI 分類 草擬回覆與追蹤未處理 幫美業門店接住每筆詢問",
    h1: "lurechat｜忙服務也不漏接 FB IG 私訊",
    lead: "FB 與 IG 訊息集中收件匣 AI 分類草擬回覆 守住每一個預約機會",
    externalUrl: "https://lurechat.zeabur.app/",
    items: [
      { name: "訊息集中管理", description: "FB IG 私訊與留言在同一個畫面回覆" },
      { name: "AI 自動分類", description: "先抓出預約與問價 優先處理高意願客" },
      { name: "AI 草擬回覆", description: "依情境產生草稿 確認後一鍵送出" },
      { name: "未處理追蹤", description: "標記漏回訊息 避免客人被晾在對話裡" },
    ],
    sections: [
      {
        heading: "人手有限 也能穩住回覆速度",
        body: "尖峰時段照樣接住詢問 不讓辛苦帶進的流量白白流失",
      },
    ],
    faqs: [{ q: "AI 會不會亂回造成誤會", a: "以 AI 草擬輔助為主 送出流程可依門店習慣設定" }],
    sort: 12,
  },
  {
    kind: "tool",
    slug: "lurebiz",
    name: "lurebiz",
    tagline: "解決在地搜尋找不到你",
    summary: "集中維護 Google 商家檔案 貼文與評論回覆 強化附近曝光",
    seoTitle: "lurebiz｜解決附近搜尋找不到你的 Google 商家管理平台",
    seoDescription:
      "lurebiz 集中管理 Google 商家檔案 活動貼文與評論回覆 協助美業門店穩固在地搜尋與地圖客源",
    h1: "lurebiz｜把 Google 商家與評論一次顧好",
    lead: "集中維護營業資訊 貼文與顧客評論 讓附近找店的人先看到你",
    externalUrl: "https://lurebiz.lure.com.tw/",
    items: [
      { name: "商家檔案維護", description: "營業時間 服務項目與作品照統一更新" },
      { name: "商家貼文發佈", description: "定期更新活動消息 維持在地帳號活躍" },
      { name: "評論集中回覆", description: "即時查看與回覆評價 展現品牌好感度" },
      { name: "在地曝光優化", description: "整理搜尋訊號 提升周邊地圖能見度" },
    ],
    sections: [
      {
        heading: "單店與多分店都能集中管好",
        body: "穩固周邊生活圈搜尋能見度 把握最容易進店的附近客人",
      },
    ],
    faqs: [{ q: "多家分店也能統一管理嗎", a: "可以 分店數與權限配置歡迎透過 LINE 洽詢" }],
    sort: 13,
  },
  {
    kind: "tool",
    slug: "beautyos",
    name: "BeautyOS",
    tagline: "解決店務與抽成靠人工",
    summary: "結帳 收支 抽成薪資 報表 進銷存與活動 整合在一套系統",
    seoTitle: "BeautyOS｜解決美業結帳 抽成與對帳耗時的店務管理系統",
    seoDescription:
      "BeautyOS 美業店務管理系統 整合打單結帳 抽成薪資 營運報表與商品進銷存 告別紙本與月底熬夜對帳",
    h1: "BeautyOS｜一套系統管好整間美業店務",
    lead: "把結帳 抽成 庫存與營收報表收進同一套系統 收店不用再熬夜對帳",
    externalUrl: null,
    items: [
      { name: "現場打單結帳", description: "每日收銀與收支即時入帳 不怕手寫算錯" },
      { name: "抽成薪資計算", description: "依店內規則自動核算 團隊抽成清楚透明" },
      { name: "營運報表分析", description: "營收結構隨時看懂 不用月底拼湊數字" },
      { name: "商品進銷存", description: "進貨 銷售與耗材庫存同步掌握" },
      { name: "店內行銷活動", description: "配合檔期與熟客活動 結帳記錄一次串聯" },
    ],
    sections: [
      {
        heading: "多人門店更該把帳務交給系統",
        body: "告別人工核對抽成與試算表 老闆和設計師都省心透明",
      },
    ],
    faqs: [{ q: "原本用紙本導入會很麻煩嗎", a: "顧問會依你的項目與抽成規則協助建置 歡迎 LINE 聊聊" }],
    sort: 14,
  },
  {
    kind: "tool",
    slug: "meimate",
    name: "Meimate",
    tagline: "解決預約靠私訊與爽約",
    summary: "24 小時手機自助預約 自動提醒 顧客紀錄與設計師專屬後台",
    seoTitle: "Meimate｜解決美業私訊喬預約與爽約的 24 小時線上預約系統",
    seoDescription:
      "Meimate 美業線上預約系統 支援 24 小時手機預約 自動提醒 顧客管理與設計師後台 減少私訊來回與爽約",
    h1: "Meimate｜24 小時自動接住每筆預約",
    lead: "客人隨時手機選空檔 預約前自動提醒 少回訊息也大幅減少爽約",
    externalUrl: null,
    items: [
      { name: "24 小時手機預約", description: "半夜也能自助選時段 不再私訊一來一回" },
      { name: "預約前自動提醒", description: "到店前自動通知 有效降低遺忘爽約" },
      { name: "顧客來店紀錄", description: "完整保存喜好與紀錄 熟客服務更貼心" },
      { name: "熟客回訪推播", description: "發送保養提醒與活動 把一次客變回頭客" },
      { name: "設計師專屬後台", description: "每位夥伴獨立查看排班行程 減少口頭確認" },
    ],
    sections: [
      {
        heading: "把喬時間的對話省給現場客人",
        body: "門店與個人設計師都能快速上線 建立順暢不漏接的預約體驗",
      },
    ],
    faqs: [{ q: "可以和 LINE 一起使用嗎", a: "支援 LINE 生態圈預約情境 串接細節歡迎透過 LINE 洽詢" }],
    sort: 15,
  },

  // ───────────── 課程 ─────────────
  {
    kind: "course",
    slug: "marketing",
    name: "行銷觀念",
    tagline: "解決做了很多行銷卻沒效",
    summary: "釐清客群 內容 廣告與轉換邏輯 不再花冤枉錢亂試",
    seoTitle: "美業行銷觀念課｜解決花錢做行銷卻不知道哪裡出問題",
    seoDescription:
      "LURE 吸引力行銷觀念課 帶美業店主與團隊看懂客群 內容 廣告與成交邏輯 避免預算與時間白白浪費",
    h1: "行銷觀念課｜把找客到成交一次理順",
    lead: "看懂曝光 詢問到成交每一步卡在哪 自己也能做出對的行銷判斷",
    items: [
      { name: "定義目標客群", description: "找出誰會為你的技術買單 他們在意什麼" },
      { name: "內容建立信任", description: "知道什麼內容能讓人記住並想預約" },
      { name: "看懂廣告角色", description: "搞清楚廣告能放大什麼 不能補救什麼" },
      { name: "抓出成交流失點", description: "檢查詢問到預約每一步 補起漏客缺口" },
    ],
    sections: [
      {
        heading: "自己做或找外包都必備的判斷力",
        body: "搞懂行銷邏輯 每一分預算與人力才花在真正有效的地方",
      },
    ],
    faqs: [{ q: "開課時間與費用怎麼看", a: "依每期場次公告 歡迎透過 LINE 洽詢最新資訊" }],
    sort: 21,
  },
  {
    kind: "course",
    slug: "instagram",
    name: "IG 經營",
    tagline: "解決員工不會經營社群",
    summary: "學會版面規劃 內容企劃 限動互動與預約導流 不再煩惱發什麼",
    seoTitle: "美業 IG 經營課｜解決版面雜亂 員工不知道發什麼與留不住客人",
    seoDescription:
      "LURE 吸引力 IG 經營課 專為美業設計師與門店團隊設計 學會版面規劃 企劃節奏 限動互動與預約導流",
    h1: "IG 經營課｜團隊自己經營會帶客的 IG",
    lead: "建立可持續的版面與企劃方法 讓設計師帳號成為最穩定的預約入口",
    items: [
      { name: "作品牆版面規劃", description: "建立一致風格 新客點進來一眼看出專業" },
      { name: "日常內容企劃", description: "建立美業主題庫 不再每天煩惱發什麼" },
      { name: "限時動態互動", description: "拉近粉絲距離 讓觀望的人願意私訊" },
      { name: "預約入口整理", description: "優化主頁與連結 追蹤後一步就能預約" },
    ],
    sections: [
      {
        heading: "設計師與門店夥伴都能上手",
        body: "不用苦等外包排期 自己就能穩定累積個人品牌與客源",
      },
    ],
    faqs: [{ q: "完全沒經驗也聽得懂嗎", a: "可以 全程對準美業日常實作 最新場次請加 LINE 詢問" }],
    sort: 22,
  },
  {
    kind: "course",
    slug: "photography",
    name: "拍攝 攝影",
    tagline: "解決作品拍不出質感",
    summary: "構圖 打光 修圖與短影音剪輯 用手機就能拍出高質感作品",
    seoTitle: "美業拍攝攝影課｜解決作品照拍不出質感與不會拍短影音",
    seoDescription:
      "LURE 吸引力拍攝攝影課 教美業團隊掌握構圖 打光 修圖與短影音實拍剪輯 用手機拍出展現手藝質感的畫面",
    h1: "拍攝攝影課｜用手機拍出高質感作品",
    lead: "學會構圖 打光 修圖與短影音實拍 在店裡隨時都能拍出好畫面",
    items: [
      { name: "構圖與現場打光", description: "善用店內光線 清楚呈現髮絲與細節質感" },
      { name: "自然基礎修圖", description: "讓照片乾淨一致 質感升級卻不失真" },
      { name: "短影音腳本分鏡", description: "把前後變化與手藝拍成吸睛短片" },
      { name: "手機實拍與剪輯", description: "用手機快速完成拍攝剪輯 不必熬夜" },
    ],
    sections: [
      {
        heading: "作品完成當下立刻拍出好畫面",
        body: "不必等攝影師檔期 團隊隨時就能產出有質感的照片與短片",
      },
    ],
    faqs: [{ q: "一定要準備專業相機嗎", a: "不一定 多數作品照與短影音用手機就能完成" }],
    sort: 23,
  },
  {
    kind: "course",
    slug: "ai",
    name: "AI 應用",
    tagline: "解決文案發想太耗時",
    summary: "把 AI 接進文案 圖像 企劃與客服流程 省下重複耗時工作",
    seoTitle: "美業 AI 應用課｜解決文案發想 改圖與日常流程耗時",
    seoDescription:
      "LURE 吸引力 AI 應用課 帶美業團隊把 AI 用在貼文文案 圖像素材 排程企劃與客服流程 省下重複工時",
    h1: "AI 應用課｜把 AI 用進美業日常工作",
    lead: "不講空泛理論 直接把 AI 接進文案 素材 企劃與客服 省下下班時間",
    items: [
      { name: "AI 文案協作", description: "快速產出貼近品牌語氣的貼文與廣告文案" },
      { name: "AI 圖像輔助", description: "加速日常活動圖卡與視覺素材製作" },
      { name: "AI 內容企劃", description: "依淡旺季與主力服務快速排出整月主題" },
      { name: "AI 客服與流程", description: "整理常見回覆話術 減少重複打字時間" },
    ],
    sections: [
      {
        heading: "把重複工作交給 AI 時間留給客人",
        body: "店主 小編與門店團隊不用寫程式 課後就能馬上套進日常",
      },
    ],
    faqs: [{ q: "不會寫程式也能學嗎", a: "可以 全程以實際工作操作為主 歡迎 LINE 詢問場次" }],
    sort: 24,
  },
];

export type OverviewCopy = { seoTitle: string; seoDescription: string; h1: string; lead: string; faqs: Faq[] };

export const overviews: Record<PageKind, OverviewCopy> = {
  service: {
    seoTitle: "美業代操服務｜解決廣告沒預約 社群沒起色與網路找不到",
    seoDescription:
      "LURE 吸引力提供美業廣告投放 社群經營與網站製作代操 解決沒時間做行銷 預算燒掉沒預約與網路找不到門面",
    h1: "美業行銷代操｜解決找客 社群與門面痛點",
    lead: "沒空自己管廣告 社群和網站 交給熟悉美業現場的團隊直接幫你做",
    faqs: [
      { q: "可以只解決其中一個痛點嗎", a: "可以 廣告 社群 網站都能單獨合作 也能依需求組合" },
      { q: "合作流程會很複雜嗎", a: "先聊聊現況抓瓶頸 確認報價後就由專屬團隊執行並回報" },
    ],
  },
  tool: {
    seoTitle: "LURE AI 工具｜解決私訊漏接 預約混亂與店務對帳耗時",
    seoDescription:
      "lure ai 工具針對美業現場痛點開發 包含 luredash lurechat lurebiz BeautyOS 與 Meimate",
    h1: "LURE AI 工具｜把重複耗時瑣事交給 AI",
    lead: "從廣告數據 私訊 商家評論到結帳預約 依門店最痛的環節按需導入",
    faqs: [
      { q: "能解決門店哪些日常問題", a: "涵蓋廣告分析 私訊客服 Google 商家 店務抽成與 24 小時預約" },
      { q: "可以先導入其中一套嗎", a: "可以 每套都能單獨使用 顧問會依你的現況建議合適起點" },
    ],
  },
  course: {
    seoTitle: "美業實戰課程｜解決員工不會拍 不會發 每次都要等外包",
    seoDescription:
      "LURE 吸引力美業實戰課程 涵蓋行銷觀念 IG 經營 拍攝攝影與 AI 應用 讓團隊自己就能產出會帶客的好內容",
    h1: "美業實戰課程｜讓團隊自己拍得出發得出",
    lead: "把代操現場的做法教給門店夥伴 不必每次出內容都等外包排期",
    faqs: [{ q: "課程時間與形式怎麼查詢", a: "依每期開課安排公告 歡迎透過 LINE 詢問最新場次或內訓" }],
  },
};

export type FaqData = { page: string; question: string; answer: string; sort: number };
export const faqs: FaqData[] = [
  {
    page: "home",
    question: "不確定最該先改哪一塊 可以先聊聊嗎",
    answer: "可以 先加 LINE 或填表說說現況 顧問會先幫你抓出最該處理的瓶頸",
    sort: 1,
  },
  {
    page: "home",
    question: "LURE 能幫美業解決哪些問題",
    answer: "對準找客 私訊漏接 搜尋找不到 店務對帳與團隊內容訓練 提供代操 AI 工具與課程",
    sort: 2,
  },
  {
    page: "home",
    question: "一定要全部一起做嗎",
    answer: "不用 從現在最痛的一個問題開始即可 不硬推不需要的項目",
    sort: 3,
  },
  {
    page: "home",
    question: "怎麼預約諮詢與了解報價",
    answer: "加 LINE 或填寫網站表單 上班時間顧問會主動聯繫並提供對應建議",
    sort: 4,
  },
];

export const announcements = [
  { text: "美業找客 私訊 預約或店務卡關嗎 歡迎預約 LURE 免費諮詢", href: LINE_URL, active: true, sort: 1 },
];
