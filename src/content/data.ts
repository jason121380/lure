/**
 * LURE 官網內容「單一真實來源」：
 * - 本機或資料庫連不上時，網站直接用這份資料（build 不會失敗）
 * - scripts/seed.ts 用這份資料灌進 Railway Postgres
 *
 * 敘事主軸：針對美業商家（髮廊 美容 美甲 美睫等店家與品牌）的真實痛點，說明 LURE 能給什麼幫助。
 * 實際解法只涵蓋公司現有三條線：代操（廣告投放 社群經營 網站製作）、AI 工具（luredash lurechat lurebiz BeautyOS Meimate）、
 * 課程（行銷觀念 IG 經營 拍攝攝影 AI 應用）。
 * 嚴格遵守：不捏造客戶、數字、獎項或未經證實的官方認證；未知數字保留 TODO(...) 佔位。
 */
import type { ContentSection, Faq, ServiceItem } from "@/db/schema";

/**
 * 待填佔位：上線前必須換成真實資料（實績數字、案例名稱、「第一」的依據）。
 * 一律用 TODO() 產生，方便 `grep "{{待填:"` 列出清單；頁面上會以低調灰底標示。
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
  slogan: "讓品牌 產生吸引力",
  description:
    "LURE 吸引力 吸引力科技有限公司 專為美髮 美容 美甲 美睫等美業商家解決找客難 廣告燒錢沒預約 私訊漏接 網路找不到與店務混亂 提供廣告社群網站代操 lure ai 自研工具與團隊實戰訓練",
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
  tag: "LURE 吸引力 美業成長與 AI 營運夥伴",
  h1Lines: ["美業找客不再硬扛", "讓品牌產生"],
  h1Accent: "吸引力",
  lead: `LURE 吸引力是${POSITIONING} 針對美髮 美容 美甲 美睫店家最常卡關的找客 私訊漏接 搜尋找不到與店務混亂 替你對症安排代操 AI 工具與團隊訓練`,
  brandStory: [
    "很多美業老闆不是技術不夠好 而是每天光是服務客人 處理店務就已經分身乏術 還要自己研究廣告後台 回不完的私訊 整理 IG 版面與月底抽成對帳",
    "LURE 吸引力 吸引力科技有限公司 長期貼近美髮 美容 美甲 美睫門店與個人設計師的日常 我們不推銷制式套餐 而是先看你現在卡在哪一段 再用合適的代操服務 lure ai 自研工具或實戰課程幫你把問題解決",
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
 * 卡片標題（痛點導向白話文，不用內部項目數當賣點）
 */
export const cardHeadlines: Record<string, string> = {
  ads: "讓廣告預算對準會進店的客人",
  social: "讓客人看一眼 IG 就想預約",
  web: "附近搜尋你 找得到也約得到",
  luredash: "一眼看懂廣告預算花得值不值",
  lurechat: "忙碌時段也能接住每一則私訊",
  lurebiz: "讓附近找服務的客人先看到你",
  beautyos: "結帳 抽成與庫存不用再熬夜對帳",
  meimate: "讓客人 24 小時自己選時段預約",
  marketing: "搞懂行銷邏輯 不再盲目亂試",
  instagram: "把 IG 整理成會帶客的品牌門面",
  photography: "用手機也能把好作品拍出高質感",
  ai: "把重複文案與流程交給 AI 分擔",
};
export const cardHeadline = (p: Pick<PageData, "slug" | "name" | "items">) =>
  cardHeadlines[p.slug] ?? p.name;

/** 舊 export 保留相容性 */
export const kindCount: Record<PageKind, { unit: string; noun: string; item: string }> = {
  service: { unit: "項", noun: "代操解法", item: "協助重點" },
  tool: { unit: "套", noun: "AI 解法", item: "解決環節" },
  course: { unit: "門", noun: "實戰訓練", item: "帶練重點" },
};

export const countLabel = (kind: PageKind, _n?: number) => kindMeta[kind].label;

/**
 * 反問痛點：每頁與每段開場先講美業商家真實遇到的困擾
 */
export const painQuestions: Record<string, string> = {
  ads: "廣告費一直扣 點擊不少 預約表卻還是空的",
  social: "現場作品明明很有質感 發文後詢問與預約卻沒起色",
  web: "客人搜尋你的店名或附近服務 第一眼卻只看到別家",
  luredash: "廣告後台報表一大堆 看不出錢到底花得值不值",
  lurechat: "手正在幫客人操作沒空回私訊 等忙完客人早就約別家了",
  lurebiz: "附近的人在 Google 找髮廊美容美甲 卻先看到隔壁店",
  beautyos: "結帳記在紙本 抽成與庫存散在試算表 月底對帳總要忙到半夜",
  meimate: "預約全靠私訊一來一回喬時間 忙起來漏接又常遇到爽約",
  marketing: "花了不少錢做行銷 卻說不出哪一招真的帶進客人",
  instagram: "IG 版面雜亂 不知道下一篇要發什麼 滑過就忘",
  photography: "作品現場看很美 自己拍出來卻暗沉平淡不吸引人",
  ai: "知道 AI 能省下很多時間 卻不知道美業日常該從哪裡用起",
};

export const kindPain: Record<PageKind, string> = {
  service: "每天忙著服務現場客人 沒時間研究廣告 社群與網站",
  tool: "私訊回不完 預約靠人工記 月底算抽成又對帳到半夜",
  course: "員工不會拍作品也不會經營社群 每次都要等外包排期",
};

/** 每個解法頁面的「痛點 → 我們怎麼幫 → 你會得到什麼」結構化摘要 */
export type PagePainStory = {
  situation: string;
  howWeHelp: string;
  outcome: string;
};

export const pagePainStories: Record<string, PagePainStory> = {
  ads: {
    situation: "廣告費持續支出 卻大多流向不相關的點擊 真正會走進門店的附近客人並沒變多",
    howWeHelp: "替美業門店重新設定附近受眾 調整貼文與短影音素材 搭配 luredash 追蹤每次詢問成本並一起檢視私訊承接流程",
    outcome: "不再憑感覺盲投 每一筆廣告花費都對得上詢問與預約 把預算集中在真正有意願進店的客群",
  },
  social: {
    situation: "手藝明明很好 卻因為沒時間企劃與修圖 讓 IG 版面看起來凌亂 客人看過就滑走",
    howWeHelp: "從帳號健檢與品牌定位出發 替門店規劃貼文主題 統一視覺設計 拍攝手藝與環境短影音並累積口碑討論",
    outcome: "新客人決定前點進帳號就能一眼感受到專業與質感 從瀏覽作品自然累積信任並主動預約",
  },
  web: {
    situation: "社群貼文很快被洗掉 價目與作品散落各地 客人在 Google 搜尋你的名字或地區服務時找不到入口",
    howWeHelp: "打造手機優先 附後台可自行更新並做好基礎 SEO 的品牌官網與設計師一頁式網站 串聯作品 服務 評價與預約連結",
    outcome: "擁有不受演算法影響的品牌門面 搜尋找得到 資訊一次看清楚 預約動線直接順暢",
  },
  luredash: {
    situation: "Meta 廣告後台欄位複雜 老闆忙於店務沒時間每天盯數據 常常花完預算才發現投錯組別",
    howWeHelp: "把 Meta 廣告帳戶數據集中到同一個畫面 由 AI 持續監控成效波動 判讀受眾與素材表現並提示調整方向",
    outcome: "不用自己研究艱深報表 幾分鐘就能看懂預算流向與成效變化 更快做出停損或加碼判斷",
  },
  lurechat: {
    situation: "尖峰時段同時湧入 FB 與 IG 私訊留言 設計師與櫃檯忙於現場服務 晚回覆一步客人就轉約別家",
    howWeHelp: "把 Facebook 與 Instagram 私訊留言統一收進同一個收件匣 由 AI 協助分類詢問類型 草擬回覆並標記未處理對話",
    outcome: "忙碌時段也能迅速接住每一位潛在客人 減少重複打字時間 避免重要預約詢問被洗掉遺漏",
  },
  lurebiz: {
    situation: "附近有需求的人打開地圖搜尋髮廊 美容或美甲 因為商家資料沒維護 評論沒回覆而流失在地客源",
    howWeHelp: "透過集中管理介面維護 Google 商家檔案 定期更新活動貼文與作品照片 並有效率地查看與回覆每一則顧客評論",
    outcome: "在地搜尋與地圖曝光更穩定 新客打開評價就能看見細心經營的品牌態度 提高到店意願",
  },
  beautyos: {
    situation: "每日結帳寫在紙本 設計師與助理抽成算法複雜 產品庫存靠目測 每到月底對帳算薪水總要熬夜",
    howWeHelp: "把美業門店日常的打單結帳 收支紀錄 抽成與薪資計算 報表分析 商品進銷存與店內活動整合進同一套系統",
    outcome: "每日帳務與每位夥伴的抽成清楚透明 收店不再重複對帳 老闆把心思放回服務品質與門店成長",
  },
  meimate: {
    situation: "客人半夜想預約只能先傳私訊 白天雙方來回確認空檔耗掉大量時間 預約前沒提醒又容易遇到臨時爽約",
    howWeHelp: "提供 24 小時手機線上預約 系統於預約前自動發送提醒 並整合顧客來店紀錄 回訪推播與設計師專屬行程後台",
    outcome: "非營業時間也能自動接進預約 大幅減少私訊來回溝通 降低爽約空窗並累積可追蹤的熟客名單",
  },
  marketing: {
    situation: "跟風發貼文 偶爾下廣告 找過不同外包卻始終不知道哪一步出了問題 錢花出去卻沒留下方法",
    howWeHelp: "帶美業店主與團隊從客群 內容 廣告到詢問成交拆解完整行銷邏輯 釐清每一個環節該看什麼指標",
    outcome: "不再靠運氣或聽信片面話術 團隊能清楚判斷自己現階段該補內容 投廣告還是優化成交承接",
  },
  instagram: {
    situation: "想讓設計師和門店夥伴自己經營 IG 卻總是不知道拍什麼 寫什麼 帳號風格忽冷忽熱留不住人",
    howWeHelp: "手把手建立 IG 作品牆版面規劃 貼文企劃節奏 限時動態互動技巧與個人檔案預約導流設計",
    outcome: "團隊不用每天煩惱發文題材 每個帳號都能穩定產出風格一致 讓人想追蹤又好預約的內容",
  },
  photography: {
    situation: "染燙剪裁 皮膚管理或美甲細節明明很到位 自己拿手機拍卻光線混濁 角度呆板 呈現不出該有的價值",
    howWeHelp: "從美業作品最需要的構圖 打光 基礎修圖 到短影音腳本 拍攝與剪輯 直接用手機就能上手操作",
    outcome: "不必每次都等攝影師檔期 設計師自己就能在店裡拍出乾淨俐落 展現手藝細節的作品照與短影音",
  },
  ai: {
    situation: "每天光寫貼文 改圖 想活動與整理話術就耗掉下班時間 想用 AI 加速卻不知從何下手",
    howWeHelp: "示範如何把 AI 工具實際接進美業日常 包含貼文與廣告文案發想 行銷素材調整 排程企劃與客服流程整理",
    outcome: "不用會寫程式就能立刻上手 把重複耗時的整理工作交給 AI 讓團隊把精力留給創意與現場服務",
  },
};

/**
 * 首頁主軸：美業商家 6 大真實痛點章節（痛點 → LURE 怎麼幫 → 你會得到什麼）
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
    shortLabel: "廣告花了沒預約",
    category: "客源與廣告痛點",
    titleLines: ["客人越來越難找", "廣告費花了卻沒換成預約"],
    situation: "廣告費一直扣 貼文也有人點 預約表卻始終填不滿 也不知道問題出在受眾 素材還是私訊回覆",
    howWeHelp:
      "我們先替你盤點附近真正有需求的客群 透過廣告投放代操重整 Meta 與 Google 受眾及素材 搭配自研 luredash 監控每一組廣告成效並同步檢視私訊承接流程",
    outcome: "每一筆廣告預算都看得到對應的詢問與表現 不再憑感覺盲燒 把錢集中在真正會走進店裡的客人身上",
    solutions: [
      { label: "廣告投放代操", href: "/services/ads", kind: "service" },
      { label: "luredash 廣告 AI 分析", href: "/ai-tools/luredash", kind: "tool" },
    ],
    visual: "ads",
  },
  {
    id: "pain-inbox",
    shortLabel: "私訊回不完漏接",
    category: "私訊與預約痛點",
    titleLines: ["手正在服務客人", "私訊回不完一忙就漏接"],
    situation: "正在剪髮 染燙 做臉或接睫毛 根本沒空看手機 等忙完打開訊息 客人早就預約別間店了",
    howWeHelp:
      "用 lurechat 把 Facebook 與 Instagram 的私訊留言集中到同一個收件匣 由 AI 協助分類並草擬回覆 同時搭配 Meimate 讓客人 24 小時用手機自己選時段 預約前自動提醒",
    outcome: "尖峰時段與半夜都不漏接潛在客人 大幅減少來回喬時間的訊息負擔 降低爽約空窗 現場服務更專心",
    solutions: [
      { label: "lurechat 私訊 AI 客服", href: "/ai-tools/lurechat", kind: "tool" },
      { label: "Meimate 24 小時線上預約", href: "/ai-tools/meimate", kind: "tool" },
    ],
    visual: "inbox",
  },
  {
    id: "pain-search",
    shortLabel: "網路上找不到你",
    category: "搜尋與門面痛點",
    titleLines: ["網路上找不到你", "附近客人先看到隔壁店"],
    situation: "客人在 Google 搜尋你的店名 設計師名字或附近美業服務 滑下來不是找不到就是評論沒人管",
    howWeHelp:
      "透過網站製作替門店與個人設計師打造手機優先 附後台好更新並做好基礎 SEO 的品牌官網與設計師一頁式網站 搭配 lurebiz 集中維護 Google 商家檔案 貼文與評論回覆",
    outcome: "不只依賴社群演算法 附近有需求的客人搜尋時找得到你 作品 價目 評論與預約方式一次看清楚",
    solutions: [
      { label: "網站製作與一頁式網站", href: "/services/web", kind: "service" },
      { label: "lurebiz Google 商家管理", href: "/ai-tools/lurebiz", kind: "tool" },
    ],
    visual: "search",
  },
  {
    id: "pain-ops",
    shortLabel: "店務預約靠人工",
    category: "店務與營運痛點",
    titleLines: ["預約 結帳 抽成靠人工", "月底對帳總要忙到半夜"],
    situation: "預約記在聊天室 結帳寫在紙本 設計師與助理抽成和商品庫存散在好幾份表格 每天收店還要花時間重算",
    howWeHelp:
      "導入專為美業打造的 BeautyOS 店務管理系統 整合打單結帳 收支 抽成薪資 報表分析 商品進銷存與店內活動 並搭配 Meimate 線上預約與設計師專屬後台",
    outcome: "門店營收 庫存與每位夥伴的抽成清楚透明 收店不再手動對帳 老闆把精力留給服務品質與下一階段擴張",
    solutions: [
      { label: "BeautyOS 美業店務系統", href: "/ai-tools/beautyos", kind: "tool" },
      { label: "Meimate 設計師行程與預約", href: "/ai-tools/meimate", kind: "tool" },
    ],
    visual: "ops",
  },
  {
    id: "pain-social",
    shortLabel: "IG 發了沒人約",
    category: "社群與信任痛點",
    titleLines: ["作品明明做得很好", "IG 發了卻沒人追蹤沒人約"],
    situation: "現場客人滿意度很高 但社群版面零散 拍出來的畫面沒亮點 陌生人點進 IG 滑兩秒就關掉",
    howWeHelp:
      "交給社群經營代操 從帳號健檢與品牌定位開始 規劃每月貼文主題與文案 統一視覺設計 拍攝呈現手藝與店內氛圍的短影音並經營口碑討論",
    outcome: "讓還沒進過店的客人先透過螢幕感受到你的專業與審美 穩定建立品牌信任 讓觀看自然轉換成私訊與預約",
    solutions: [{ label: "社群經營代操", href: "/services/social", kind: "service" }],
    visual: "social",
  },
  {
    id: "pain-team",
    shortLabel: "員工不會經營社群",
    category: "團隊能力痛點",
    titleLines: ["員工不會拍也不會發", "每次出內容都要等外包"],
    situation: "設計師與門店夥伴想經營個人品牌與作品集 卻不知道怎麼構圖打光 怎麼規劃 IG 或怎麼用 AI 省時間",
    howWeHelp:
      "把我們在美業代操現場驗證過的方法整理成實戰訓練 針對行銷觀念 IG 經營 作品拍攝攝影與 AI 日常應用 帶你的團隊一步步學會自己操作",
    outcome: "不必每一篇貼文都等外部排期 團隊自己就能拍出有質感的作品照與短影音 善用 AI 縮短準備時間 持續累積門店聲量",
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
    tagline: "解決廣告燒錢沒預約",
    summary: "替美業店家規劃 Meta 與 Google 受眾 素材與預算 目標對準詢問與到店預約 而不是虛高的點擊數",
    seoTitle: "美業廣告代操｜解決 Meta 與 Google 廣告燒錢沒預約",
    seoDescription:
      "LURE 吸引力針對美髮 美容 美甲 美睫商家提供 Meta Facebook Instagram 與 Google 廣告代操 從受眾 素材 預算到私訊承接一起規劃 並用 luredash 追蹤每筆花費成效",
    h1: "廣告投放代操｜別讓廣告預算白燒 把錢花在會預約的客人身上",
    lead: "很多美業店家不是沒投廣告 而是投給不對的人或接不住私訊 LURE 吸引力替你規劃 Facebook Instagram 與 Google 廣告 從受眾 素材 預算到私訊承接一起檢視 讓預算對得上詢問與預約",
    items: [
      { name: "Meta 廣告規劃與優化", description: "針對附近美業客群設定 Facebook 與 Instagram 受眾 持續測試素材並依淡旺季調整預算" },
      { name: "Google 搜尋與商家曝光", description: "搭配搜尋廣告與 Google 商家檔案優化 讓附近正在找服務的客人先看見你" },
      { name: "私訊承接流程檢視", description: "廣告帶進詢問卻接不住就等於浪費 我們一起檢查回覆節奏與預約引導話術" },
      { name: "透明成效回報", description: "定期檢視廣告花費 詢問量與預約表現 用清楚數字說出預算花在哪裡" },
    ],
    sections: [
      {
        heading: "先鎖定附近真正有需求的客群 再決定預算花在哪",
        body: "同樣一筆廣告費 投給附近近期想整理頭髮 做臉或美甲美睫的人 和漫無目的推給陌生大眾 結果完全不同 我們先釐清你的主力服務與客群輪廓 再規劃平台與素材",
      },
      {
        heading: "搭配 luredash 看懂每一筆廣告費帶來的詢問",
        body: "結合 LURE 自研的 luredash 整合 Meta 廣告帳戶數據 由 AI 協助監控成效與判讀受眾表現 老闆不必天天研究複雜後台 也能掌握預算是否花在刀口上",
      },
    ],
    faqs: [
      { q: "之前自己投過廣告卻沒什麼預約 可以怎麼改善", a: "多數情況出在受眾太寬 素材沒切中客人痛點 或私訊承接斷層 我們會先檢視過去投放紀錄與私訊流程 找出流失環節再重新調整" },
      { q: "廣告代操費用怎麼計算", a: "依門店規模 投放平台與目標而定 廣告預算與代操服務費分開計算 歡迎透過 LINE 告訴我們現況 顧問會提供對應建議與報價" },
      { q: "預算有限的個人設計師或小店也適合嗎", a: "適合 預算越有限越不能亂燒 先集中鎖定最容易成交的主力項目與周邊區域 依實際詢問成效再逐步放大" },
    ],
    sort: 1,
  },
  {
    kind: "service",
    slug: "social",
    name: "社群經營",
    tagline: "解決 IG 發文沒起色",
    summary: "從帳號健檢定位 貼文企劃 視覺設計到短影音 讓陌生客人滑進你的 IG 就想追蹤想預約",
    seoTitle: "美業社群代操｜解決 IG Facebook 發文沒人預約與版面雜亂",
    seoDescription:
      "LURE 吸引力針對美業店家提供社群代操 帳號健檢與定位 IG Facebook 貼文企劃 視覺設計 短影音拍攝與口碑經營 把好手藝轉成看得見的信任與預約",
    h1: "社群經營代操｜作品很好卻沒人約 讓 IG 與 Facebook 替你累積信任",
    lead: "美業客人決定預約前 幾乎都會先點進你的 IG 檢查作品與風格 LURE 吸引力從帳號定位切入 整合貼文企劃 視覺設計 短影音與口碑經營 讓好手藝不再被埋沒",
    items: [
      { name: "帳號健檢與品牌定位", description: "盤點現有帳號為什麼留不住人 找出與附近同業的差異化與內容方向" },
      { name: "貼文企劃與文案撰寫", description: "規劃每月主題 文案與發佈節奏 解決現場忙到沒空想發文的困擾" },
      { name: "一致品牌視覺設計", description: "統一貼文 Banner 活動海報與價目表風格 讓客人第一眼就記住你" },
      { name: "手藝與門店短影音", description: "從腳本 拍攝到剪輯 完整呈現設計師手藝 服務細節與空間氛圍" },
      { name: "線上口碑討論經營", description: "規劃論壇與社群討論內容 讓客人在決定前搜尋時看得到真實好感" },
    ],
    sections: [
      {
        heading: "先解決帳號沒記憶點的問題 再談穩定發文",
        body: "很多美業帳號天天發作品照 卻還是沒人詢問 原因在於缺少定位與差異化 我們先釐清你想吸引哪一種客人 再決定每篇貼文怎麼說故事",
      },
      {
        heading: "用短影音把現場手藝與環境直接拍給客人看",
        body: "美業是高度仰賴信任的服務 透過短影音展現操作過程 環境細節與設計師個性 比單張靜態照片更容易消除陌生客的猶豫",
      },
    ],
    faqs: [
      { q: "社群代操一定要全包嗎 可以只做短影音或視覺嗎", a: "可以 依門店現階段最缺的環節彈性搭配 短影音 視覺設計或完整代操都能單獨規劃 也能與廣告投放配合" },
      { q: "我們平常很忙 配合社群代操需要花很多時間嗎", a: "我們會在前期先對齊品牌風格與每月排程 盡量減少干擾現場服務的溝通成本 讓團隊專心顧好客人" },
    ],
    sort: 2,
  },
  {
    kind: "service",
    slug: "web",
    name: "網站製作",
    tagline: "解決網路上找不到你",
    summary: "替門店與個人設計師打造品牌官網與設計師一頁式網站 手機好逛 後台好改 並做好基礎 SEO",
    seoTitle: "美業網站製作｜設計師一頁式網站 品牌官網與在地 SEO",
    seoDescription:
      "LURE 吸引力專為美業門店與設計師製作一頁式網站 品牌官網 活動頁與電商網站 手機優先 後台可自行更新 並做好基礎 SEO 讓附近客人搜尋找得到也約得到",
    h1: "網站製作｜客人在網路上找不到你 打造搜得到也約得到的品牌門面",
    lead: "社群貼文很快被洗掉 演算法說變就變 網站卻是永遠屬於你的門面 LURE 吸引力把作品 服務 價目 評價與預約收在同一個手機好逛的入口 並做好基礎 SEO",
    externalUrl: LANDING_URL,
    items: [
      { name: "設計師一頁式網站", description: "專為美髮 美容 美甲 美睫設計師打造 附後台可自行更新作品 價目與預約連結", href: LANDING_URL },
      { name: "美業品牌官網", description: "完整呈現品牌理念 服務項目與門店資訊 承接所有廣告與搜尋流量" },
      { name: "活動與導流單頁", description: "為廣告與檔期活動設計的單頁入口 聚焦諮詢 預約或購買行動" },
      { name: "線上商品與票券電商", description: "讓髮品 保養品 課程或服務票券都能線上成交" },
      { name: "基礎 SEO 與 Google 商家串接", description: "整理標題 結構化資料與在地關鍵字 讓搜尋地區與服務的客人找得到你" },
    ],
    sections: [
      {
        heading: "解決貼文被洗掉 客人找不到價目與預約入口的困擾",
        body: "客人點進社群常要滑很久才看得到服務與價格 網站能被 Google 收錄 搜尋店名或地區服務時更容易出現 也能一次把作品 服務與預約動線說清楚",
      },
      {
        heading: "新作品 新價目 新預約連結 附後台自己隨時改",
        body: "不必每次換一張作品或調一個價格都要找工程師 網站附後台可自行編輯 並以手機瀏覽為優先 符合大多數美業客人的使用習慣",
      },
    ],
    faqs: [
      { q: "設計師一頁式網站可以先看範例嗎", a: "可以前往 landing.lure.com.tw 瀏覽設計師一頁式網站介紹 或透過 LINE 請顧問依你的業態提供說明" },
      { q: "網站上線後想更新作品和價目表會很麻煩嗎", a: "不會 網站都附帶好操作的後台 日常更換照片 文字與預約連結都能自己完成" },
    ],
    sort: 3,
  },

  // ───────────── AI 工具 ─────────────
  {
    kind: "tool",
    slug: "luredash",
    name: "luredash",
    tagline: "解決廣告後台看不懂",
    summary: "整合 Meta 廣告帳戶數據 由 AI 監控成效 判讀受眾並提出優化建議 不再盲目燒預算",
    seoTitle: "luredash｜解決 Meta 廣告後台看不懂的 AI 分析平台",
    seoDescription:
      "luredash 是 LURE 吸引力自研的 Meta 廣告 AI 分析工具 整合廣告數據 持續監控成效並判讀受眾與素材表現 幫美業店家看清每筆預算花得值不值",
    h1: "luredash｜廣告後台數字看不懂 讓 AI 幫你盯緊每一筆預算",
    lead: "美業老闆忙著顧店 很難每天打開複雜的廣告後台逐項檢查 luredash 把 Meta 廣告帳戶數據收攏到同一個畫面 由 AI 監控異常 判讀受眾並提示下一步調整方向",
    externalUrl: "https://luredash.lure.com.tw/",
    items: [
      { name: "廣告數據集中整合", description: "把分散的 Meta 廣告帳戶指標整理到同一個易讀畫面" },
      { name: "AI 成效異常監控", description: "持續追蹤花費與詢問表現 第一時間提醒需要注意的波動" },
      { name: "受眾與素材判讀", description: "協助看清哪一組受眾與素材真的帶來較划算的詢問" },
      { name: "具體優化方向建議", description: "依實際數據給出調整建議 減少憑感覺加減預算的風險" },
    ],
    sections: [
      {
        heading: "適合沒時間研究後台 卻不想讓預算白白流掉的美業團隊",
        body: "無論是自己投放 Meta 廣告的門店老闆 還是需要同時檢視多家分店廣告帳戶的品牌團隊 都能用更短時間看懂廣告到底有沒有發揮作用",
      },
    ],
    faqs: [{ q: "luredash 要怎麼開始導入使用", a: "可以直接前往 luredash.lure.com.tw 查看 或透過 LINE 告訴我們你的廣告帳戶現況 由顧問協助導入" }],
    sort: 11,
  },
  {
    kind: "tool",
    slug: "lurechat",
    name: "lurechat",
    tagline: "解決私訊回不完漏接",
    summary: "集中收攏 Facebook 與 Instagram 私訊留言 由 AI 協助分類 草擬回覆並追蹤未處理詢問",
    seoTitle: "lurechat｜解決 FB IG 私訊回不完漏接的 AI 客服平台",
    seoDescription:
      "lurechat 是 LURE 吸引力自研的 Meta 私訊 AI 客服平台 統一管理 Facebook 與 Instagram 私訊留言 由 AI 分類 草擬回覆並追蹤未回覆訊息 避免美業客人流失",
    h1: "lurechat｜一忙就漏回私訊 讓 AI 幫你接住每一個 FB 與 IG 詢問",
    lead: "花錢打廣告好不容易帶來詢問 卻因為現場忙著操作沒即時回覆 客人轉頭就預約別家 lurechat 把 FB 與 IG 私訊留言集中管理 由 AI 分類 草擬回覆並提醒還沒處理的對話",
    externalUrl: "https://lurechat.zeabur.app/",
    items: [
      { name: "FB IG 訊息集中處理", description: "私訊與貼文留言統一收進同一個收件匣 不用反覆切換帳號" },
      { name: "AI 自動分類詢問", description: "先整理出預約 問價與常見問題 優先處理最有機會成交的客人" },
      { name: "AI 草擬回覆內容", description: "依對話情境產生回覆草稿 確認後即可送出 大幅減少重複打字" },
      { name: "未處理對話提醒", description: "標記還沒回覆的詢問 避免尖峰時段把客人晾在一旁" },
    ],
    sections: [
      {
        heading: "幫人手有限的美業門店接住每一波私訊高峰",
        body: "當櫃檯人手吃緊 或設計師必須同時服務現場與回訊息時 lurechat 能幫你穩住回覆品質與速度 不讓辛苦帶進來的流量在私訊這一關流失",
      },
    ],
    faqs: [
      {
        q: "lurechat 會不會亂回客人 造成溝通誤會",
        a: "lurechat 以協助為主 AI 會先分類訊息並草擬回覆 實際送出規則可依門店流程設定 導入前顧問會與你一起確認",
      },
    ],
    sort: 12,
  },
  {
    kind: "tool",
    slug: "lurebiz",
    name: "lurebiz",
    tagline: "解決在地搜尋找不到你",
    summary: "集中管理 Google 商家檔案 活動貼文與顧客評論回覆 強化附近搜尋與地圖能見度",
    seoTitle: "lurebiz｜解決附近搜尋找不到你的 Google 商家管理平台",
    seoDescription:
      "lurebiz 是 LURE 吸引力自研的 Google 商家管理平台 集中維護門店資訊 貼文與評論回覆 協助美業門店把握附近搜尋與 Google 地圖客源",
    h1: "lurebiz｜附近客人先看到隔壁店 把 Google 商家與評論一次顧好",
    lead: "附近的人在手機搜尋髮廊 美容 美甲或美睫時 Google 商家往往是他們第一個看到的門面 lurebiz 幫你集中維護檔案 更新貼文與回覆評論 不再放著評論生灰塵",
    externalUrl: "https://lurebiz.lure.com.tw/",
    items: [
      { name: "門店檔案集中維護", description: "營業時間 服務項目與門店作品照片統一管理 避免資訊過期誤導客人" },
      { name: "商家貼文定期發佈", description: "直接在 Google 商家更新檔期活動與最新消息 保持帳號活躍度" },
      { name: "顧客評論集中回覆", description: "統一查看與回覆每則評論 讓潛在客人看見品牌的細心與口碑" },
      { name: "在地搜尋曝光優化", description: "持續整理門店資訊與互動訊號 協助提升附近搜尋與地圖上的能見度" },
    ],
    sections: [
      {
        heading: "適合重視區域客源或擁有多家分店的美業品牌",
        body: "實體門店的客人多數來自周邊生活圈 透過 lurebiz 穩定維護單店或多間分店的商家檔案與評論 讓附近有需求的人更容易先認識你",
      },
    ],
    faqs: [{ q: "有多家分店的話 可以統一管理 Google 商家嗎", a: "可以 lurebiz 的核心就是集中管理門店檔案 分店數量與人員權限配置可透過 LINE 洽詢" }],
    sort: 13,
  },
  {
    kind: "tool",
    slug: "beautyos",
    name: "BeautyOS",
    tagline: "解決店務與抽成靠人工",
    summary: "把每日打單結帳 收支 設計師抽成薪資 營運報表 商品進銷存與店內活動整合在一套系統",
    seoTitle: "BeautyOS｜解決美業結帳 抽成與對帳耗時的店務管理系統",
    seoDescription:
      "BeautyOS 是 LURE 吸引力為美業打造的店務管理系統 解決紙本結帳 抽成難算 庫存混亂與月底熬夜對帳 讓門店營運數字清楚省力",
    h1: "BeautyOS｜月底算抽成對帳忙到半夜 一套系統管好整間美業門店",
    lead: "結帳寫在紙本 抽成規則散在試算表 商品庫存永遠對不起來 這些繁瑣行政最容易拖垮門店成長 BeautyOS 把美業店務收進同一套系統 讓每天收店與月底結算都清楚省力",
    externalUrl: null,
    items: [
      { name: "現場打單結帳", description: "快速完成每日收銀與收支紀錄 告別手寫單據遺漏與算錯" },
      { name: "抽成與薪資計算", description: "依門店制度設定設計師與助理抽成規則 薪資結算清楚透明" },
      { name: "營運報表分析", description: "即時掌握門店營收結構與服務表現 不用月底才回頭拼湊數字" },
      { name: "商品進銷存管理", description: "店販與店用耗材進貨 銷售與庫存同步紀錄 避免斷貨或囤積" },
      { name: "店內行銷活動支援", description: "配合門店檔期與熟客活動需求 結帳與營運紀錄一次串起來" },
    ],
    sections: [
      {
        heading: "只要店裡有多位設計師或美容師 就該把抽成與帳務交給系統",
        body: "靠人工核對每筆服務抽成與產品銷售不只耗時 更容易引發內部認知落差 透過 BeautyOS 建立透明一致的帳務紀錄 老闆與團隊都安心",
      },
    ],
    faqs: [{ q: "門店目前還在用紙本或試算表 導入 BeautyOS 會很困難嗎", a: "顧問會依門店現有的服務項目與抽成規則協助規劃導入步驟 歡迎透過 LINE 說明門店規模" }],
    sort: 14,
  },
  {
    kind: "tool",
    slug: "meimate",
    name: "Meimate",
    tagline: "解決預約靠私訊與爽約",
    summary: "讓客人 24 小時用手機自己預約 預約前自動提醒 搭配顧客紀錄 回訪推播與設計師專屬後台",
    seoTitle: "Meimate｜解決美業私訊喬預約與爽約的 24 小時線上預約系統",
    seoDescription:
      "Meimate 是 LURE 吸引力的美業線上預約系統 解決私訊來回喬時間 漏接半夜預約與顧客爽約 支援 24 小時手機預約 自動提醒 顧客管理與設計師專屬後台",
    h1: "Meimate｜預約靠私訊喬半天還常被放鳥 讓客人 24 小時自己完成預約",
    lead: "客人下班半夜才想預約 傳完訊息沒人回就忘記 白天又得一來一回確認時段 Meimate 讓客人 24 小時手機直接選空檔 系統於預約前自動提醒 設計師也能隨時掌握自己行程",
    externalUrl: null,
    items: [
      { name: "24 小時手機自助預約", description: "客人隨時查看可預約時段直接完成預訂 不再卡在私訊來回" },
      { name: "預約前自動提醒", description: "系統於到店前自動通知 有效降低客人忘記時間造成的空窗爽約" },
      { name: "客戶關係與來店紀錄", description: "整理客人基本資料與過往消費紀錄 熟客回訪更能給出貼心服務" },
      { name: "既有顧客回訪推播", description: "針對熟客發送活動與保養提醒 把一次客養成穩定回頭客" },
      { name: "設計師專屬行程後台", description: "每位設計師清楚管理自己的預約與排班 減少櫃檯反覆口頭確認" },
    ],
    sections: [
      {
        heading: "把重複喬時間的對話省下來 留給現場每一位客人",
        body: "無論是多人美業門店還是獨立接案的個人設計師 只要預約還在靠人工接單與手寫行事曆 Meimate 都能幫你建立更順暢不漏接的預約體驗",
      },
    ],
    faqs: [{ q: "Meimate 可以搭配我們原本在用的 LINE 一起運作嗎", a: "可以 Meimate 支援 LINE 生態圈常見的美業預約使用情境 實際串接細節歡迎透過 LINE 洽詢" }],
    sort: 15,
  },

  // ───────────── 課程 ─────────────
  {
    kind: "course",
    slug: "marketing",
    name: "行銷觀念",
    tagline: "解決做了很多行銷卻沒效",
    summary: "幫美業店主與團隊釐清客群 內容 廣告與轉換邏輯 不再盲目跟風花冤枉錢",
    seoTitle: "美業行銷觀念課｜解決花錢做行銷卻不知道哪裡出問題",
    seoDescription:
      "LURE 吸引力行銷觀念課 針對美業創業者與門店團隊 建立客群 內容 廣告與成交轉換的完整邏輯 知道每一步為什麼做 避免預算與時間白白浪費",
    h1: "行銷觀念課｜做了很多行銷卻沒效 先把找客到成交的邏輯一次理順",
    lead: "平台規則與工具一直在變 但客人為什麼選擇你的底層邏輯不會變 這門課帶美業店主與團隊看懂從曝光 詢問到成交每一步卡在哪裡 不再盲目亂試",
    items: [
      { name: "精準定義門店客群", description: "搞清楚誰最願意為你的技術買單 以及他們做決定前最在意什麼" },
      { name: "用內容建立品牌信任", description: "了解什麼樣的內容能讓人記住你 而不是發完就沉沒" },
      { name: "看懂廣告該扮演的角色", description: "釐清廣告能放大什麼 不能補救什麼 避免預算丟進無底洞" },
      { name: "拆解從詢問到成交的流失點", description: "檢視每一道轉換環節 找出客人為什麼問完就沒下文" },
    ],
    sections: [
      {
        heading: "適合剛起步或想整頓行銷方向的美業創業者與門店主管",
        body: "不管未來是自己執行還是交給團隊與外部夥伴 先具備正確的行銷判斷力 才能把每一分預算和人力花在真正有效的地方",
      },
    ],
    faqs: [{ q: "開課時間與費用怎麼查詢", a: "每期開課時間 上課形式與費用會依安排公告 歡迎透過 LINE 洽詢最新場次資訊" }],
    sort: 21,
  },
  {
    kind: "course",
    slug: "instagram",
    name: "IG 經營",
    tagline: "解決員工不會經營社群",
    summary: "帶設計師與門店夥伴學會版面規劃 貼文企劃 限動互動與預約導流 不再每天煩惱發什麼",
    seoTitle: "美業 IG 經營課｜解決版面雜亂 員工不知道發什麼與留不住客人",
    seoDescription:
      "LURE 吸引力 IG 經營課 專為美業設計師 店主與小編設計 學會視覺版面規劃 貼文企劃 限時動態互動與預約入口整理 把 IG 變成穩定帶客的品牌門面",
    h1: "IG 經營課｜版面亂又不知道發什麼 讓設計師自己就能經營會帶客的 IG",
    lead: "美業客人看你的 IG 就像先走進你的店 如果團隊總是靠靈感發文 版面風格不一致 就很難把陌生人變成預約 這門課帶你建立可長期運作的 IG 經營方法",
    items: [
      { name: "品牌作品牆版面規劃", description: "建立一致的視覺節奏 讓新客點進主頁一眼辨識你的專業風格" },
      { name: "可持續的內容企劃法", description: "整理美業日常就能取材的主題庫 解決每天想破頭不知道發什麼的困擾" },
      { name: "限時動態與粉絲互動", description: "用日常限動拉近距離 讓潛在客人從默默觀望變得願意主動私訊" },
      { name: "從追蹤走向預約的入口整理", description: "優化個人檔案 精選動態與預約連結 讓想預約的人一步到位" },
    ],
    sections: [
      {
        heading: "適合想自己把帳號做起來的設計師 店主與門店小編",
        body: "不需要等到外包排期 只要掌握正確的版面與企劃方法 門店裡每一位設計師都能把日常作品累積成會帶客的個人品牌資產",
      },
    ],
    faqs: [{ q: "團隊完全沒有社群經營經驗也聽得懂嗎", a: "可以 課程從實務基礎帶起 直接對應美業日常操作情境 最新場次請透過 LINE 洽詢" }],
    sort: 22,
  },
  {
    kind: "course",
    slug: "photography",
    name: "拍攝 攝影",
    tagline: "解決作品拍不出質感",
    summary: "從美業作品構圖 打光 修圖到短影音腳本與剪輯 用手機也能拍出讓人想預約的畫面",
    seoTitle: "美業拍攝攝影課｜解決作品照拍不出質感與不會拍短影音",
    seoDescription:
      "LURE 吸引力拍攝攝影課 教美業設計師與門店團隊掌握作品構圖 打光 後製修圖與短影音腳本拍攝剪輯 用手機就能拍出展現手藝質感的照片與影片",
    h1: "拍攝攝影課｜作品明明很美卻拍不出質感 用手機就能自己拍出好畫面",
    lead: "好手藝如果拍得灰暗凌亂 客人在螢幕上就感受不到價值 與其每次等攝影師檔期 不如讓團隊學會構圖 打光 修圖與短影音實拍 在店裡隨時都能拍出高級感",
    items: [
      { name: "作品構圖與店內打光", description: "學會善用現場光線與角度 清楚呈現髮絲光澤 膚質細節或美甲層次" },
      { name: "一致風格的基礎後製", description: "掌握乾淨自然的修圖方法 讓作品看起來真實有質感而不失真" },
      { name: "美業短影音腳本與分鏡", description: "把服務過程與前後變化整理成吸引目光的短片結構" },
      { name: "手機實拍與快速剪輯", description: "用隨手可得的手機就能完成拍攝與剪輯 下班不用再熬夜苦戰" },
    ],
    sections: [
      {
        heading: "讓設計師與店內夥伴隨時都能記錄最漂亮的作品瞬間",
        body: "美業作品完成當下就是最好的拍攝時機 學會這套實拍流程後 團隊不用依賴昂貴器材就能穩定產出高質感照片與短影音",
      },
    ],
    faqs: [{ q: "一定要買專業單眼相機才能上課嗎", a: "不一定 多數日常作品照與短影音都能直接用手機完成 器材建議與開課資訊歡迎透過 LINE 洽詢" }],
    sort: 23,
  },
  {
    kind: "course",
    slug: "ai",
    name: "AI 應用",
    tagline: "解決文案發想太耗時",
    summary: "把 AI 接進貼文文案 圖像素材 內容企劃與客服整理 幫人手有限的門店省下重複時間",
    seoTitle: "美業 AI 應用課｜解決文案發想 改圖與日常流程耗時",
    seoDescription:
      "LURE 吸引力 AI 應用課 帶美業店主 行銷人員與門店團隊把 AI 用在貼文文案 圖像素材 內容企劃與客服流程 省下重複耗時工作 專注服務客人",
    h1: "AI 應用課｜想用 AI 省時間卻不知從何開始 把 AI 真正用進美業日常",
    lead: "美業團隊人力本來就精簡 下班還要硬擠文案 改圖與整理流程最容易疲乏 這門課不講空泛理論 直接帶你把 AI 接進文案 素材 企劃與客服工作流",
    items: [
      { name: "AI 貼文與廣告文案協作", description: "快速產出貼近品牌語氣的文案草稿 告別盯著空白螢幕發呆" },
      { name: "AI 行銷圖像與素材調整", description: "善用 AI 工具加速日常活動圖卡與視覺輔助素材準備" },
      { name: "AI 內容企劃與排程發想", description: "依季節與門店主打項目快速整理出整月發文方向" },
      { name: "AI 客服話術與工作流程整理", description: "認識如何用 AI 輔助回覆常見詢問與梳理重複性行政流程" },
    ],
    sections: [
      {
        heading: "專為想省下重複工時的店主 小編與門店團隊設計",
        body: "AI 不是要取代美業人的溫度與手藝 而是把耗時的草稿整理與發想交給工具 讓團隊把時間留給現場服務與真正重要的品牌創意",
      },
    ],
    faqs: [{ q: "完全沒有科技背景或不會寫程式也能學嗎", a: "可以 課程全程以美業日常會用到的實際操作為主 不需要寫程式 開課資訊歡迎透過 LINE 洽詢" }],
    sort: 24,
  },
];

export type OverviewCopy = { seoTitle: string; seoDescription: string; h1: string; lead: string; faqs: Faq[] };

export const overviews: Record<PageKind, OverviewCopy> = {
  service: {
    seoTitle: "美業代操服務｜解決廣告沒預約 社群沒起色與網路找不到",
    seoDescription:
      "LURE 吸引力專為美業商家提供廣告投放 社群經營與網站製作代操 解決沒時間做行銷 預算燒掉沒預約與網路找不到門面的痛點",
    h1: "美業行銷代操｜解決找客沒預約 社群沒起色與網路找不到",
    lead: "每天忙著顧現場與帶團隊 根本沒時間兼顧廣告 社群和網站 告訴我們你目前最卡關的那一段 由熟悉美業生意的團隊替你直接執行",
    faqs: [
      { q: "一定要全部一起委託嗎 可以只解決其中一個痛點嗎", a: "可以 廣告投放 社群經營與網站製作都能依你現在最急迫的問題單獨合作 也能在需要時逐步整合" },
      { q: "合作流程會不會很複雜", a: "不會 先透過 LINE 或表單聊聊門店目前的瓶頸 顧問會先找出卡關點再提出對應建議與報價 確認後由專屬團隊執行並定期回報" },
    ],
  },
  tool: {
    seoTitle: "LURE AI 工具｜解決私訊漏接 預約混亂與店務對帳耗時",
    seoDescription:
      "lure ai 是 LURE 吸引力從美業現場痛點出發開發的工具 包含 luredash 廣告分析 lurechat 私訊客服 lurebiz Google 商家 BeautyOS 店務與 Meimate 預約系統",
    h1: "LURE AI 工具｜解決私訊漏接 預約混亂與月底熬夜對帳",
    lead: "每一套 lure ai 工具都不是憑空發想 而是為了替美業門店解決最耗神的人工瑣事 從廣告監控 私訊回覆 Google 商家到結帳抽成與 24 小時預約 都能按需求導入",
    faqs: [
      { q: "lure ai 目前能幫門店解決哪些日常問題", a: "涵蓋 Meta 廣告成效判讀 luredash FB IG 私訊承接 lurechat Google 商家維護 lurebiz 店務結帳抽成 BeautyOS 與 24 小時線上預約 Meimate" },
      { q: "可以先導入最急著解決的那一套嗎", a: "可以 每套工具都能單獨導入使用 顧問會依你的門店人數與目前最痛的環節給出合適建議" },
    ],
  },
  course: {
    seoTitle: "美業實戰課程｜解決員工不會拍 不會發 每次都要等外包",
    seoDescription:
      "LURE 吸引力美業實戰課程 涵蓋行銷觀念 IG 經營 拍攝攝影與 AI 應用 把代操現場做法教給你的團隊 自己就能穩定產出會帶客的好內容",
    h1: "美業實戰課程｜解決團隊不會拍 不會發 每次都要等外包",
    lead: "不是每一篇貼文和每一張作品都要靠外包排期 我們把美業代操現場驗證過的方法整理成實戰訓練 讓設計師與夥伴自己就做得出來",
    faqs: [{ q: "課程怎麼安排上課時間與形式", a: "每期開課時間 地點與上課方式會依規劃公告 歡迎透過 LINE 洽詢最新場次或門店團隊訓練需求" }],
  },
};

export type FaqData = { page: string; question: string; answer: string; sort: number };
export const faqs: FaqData[] = [
  {
    page: "home",
    question: "我不確定門店現在最該先改哪一塊 可以先聊聊嗎",
    answer:
      "可以 很多美業老闆同時遇到客源 私訊與店務問題 先透過 LINE 或諮詢表單告訴我們目前狀況 顧問會先幫你抓出最先該處理的瓶頸 不會硬推不需要的項目",
    sort: 1,
  },
  {
    page: "home",
    question: "LURE 吸引力可以幫美業商家解決哪些問題",
    answer:
      "我們專注在美髮 美容 美甲 美睫等美業商家的成長與營運痛點 依你的卡關點提供廣告社群網站代操 luredash lurechat lurebiz BeautyOS Meimate 等 AI 工具 以及團隊實戰課程",
    sort: 2,
  },
  {
    page: "home",
    question: "一定要代操 工具 課程全部一起買嗎",
    answer:
      "完全不用 你可以只針對當下最痛的一個問題開始 例如先解決私訊漏接 先調整廣告投放 或先幫團隊補強拍攝與 IG 經營能力",
    sort: 3,
  },
  {
    page: "home",
    question: "諮詢跟報價流程怎麼進行",
    answer:
      "加入 LURE 吸引力 LINE 官方帳號或填寫網站諮詢表單 我們會在上班時間與你聯繫 先了解門店規模與目標 再提供對應做法與報價",
    sort: 4,
  },
];

export const announcements = [
  { text: "美業商家找客 私訊 預約或店務卡關嗎 歡迎預約 LURE 吸引力免費諮詢", href: LINE_URL, active: true, sort: 1 },
];
