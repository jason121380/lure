/**
 * 網站內容的「單一真實來源」：
 * - 本機或資料庫連不上時，網站直接用這份資料（build 不會失敗）
 * - scripts/seed.ts 也用這份資料灌進 Railway Postgres
 *
 * 事實（數字、價格、客戶、案例、地址）全部取自舊站 legacy-static/，未新增任何客戶或數字。
 * 無法從舊站證實的說法列在 /workspace/lure-site-notes/report.md「待 Jason 確認」。
 */
import type { ContentSection, Faq, PlanFeature, ServiceItem } from "@/db/schema";

export const LINE_URL = "https://lin.ee/DGhde7E";
export const LINE_PLANS_URL = "https://lin.ee/Z39KUUN";
export const LANDING_URL = "https://landing.lure.com.tw/";

export type Brand = {
  name: string;
  legalName: string;
  alternateNames: string[];
  slogan: string;
  description: string;
  taxId: string;
  phone: string;
  email?: string;
  address: {
    street: string;
    locality: string;
    region: string;
    postalCode: string;
    country: string;
    full: string;
  };
  geo: { lat: number; lng: number };
  hours: { days: string[]; opens: string; closes: string; label: string };
  lineUrl: string;
  linePlansUrl: string;
  instagram: string;
  partners: string[];
};

export type Stat = { value: string; label: string; note?: string };

export type HomeCopy = {
  h1Lines: string[];
  lead: string;
  brandStory: string[];
  designerPitch: { title: string; body: string; points: string[] };
};

export const brand: Brand = {
  name: "LURE 吸引力",
  legalName: "吸引力科技有限公司",
  alternateNames: ["LURE", "LURE 吸引力", "LURE AI", "lure ai", "LURE AI-Martech", "吸引力", "吸引力科技"],
  slogan: "美業 AI 數位行銷與科技",
  description:
    "LURE 吸引力（吸引力科技有限公司，lure ai）是專注美業的 AI 數位行銷公司，為美髮、美容、美睫、頭皮護理與 SPA 品牌提供 Meta／Google 廣告投放、社群經營、設計師一頁式網站與 LURE AI 自研系統。",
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
  linePlansUrl: LINE_PLANS_URL,
  instagram: "https://www.instagram.com/lure_marketing/",
  partners: ["Meta Business Partner", "Google Partner"],
};

export const stats: Stat[] = [
  { value: "1247+", label: "合作過的美業客戶" },
  { value: "252+", label: "長期服務的店家" },
  { value: "350%", label: "客戶平均業績成長" },
];

export const home: HomeCopy = {
  h1Lines: ["LURE 吸引力", "美業 AI 行銷科技", "讓對的客人主動上門"],
  lead:
    "LURE 吸引力是 Meta 與 Google 雙平台官方認證夥伴。我們只做美業：用廣告投放、社群內容、設計師一頁式網站與 lure ai 系統，把「被看見、被預約、再回訪」接成一條完整的路。",
  brandStory: [
    "LURE 吸引力由吸引力科技有限公司經營，總部在台北中山區。品牌名稱 LURE 就是「吸引」：我們相信好的行銷不是追著客人跑，而是讓店的專業被對的人看見，客人自己走進來。",
    "我們的團隊同時懂美業現場與數位工具。行銷端有廣告投放、社群代操、短影音與口碑經營；科技端有 lure ai 系列自研產品，涵蓋 Meta 廣告智能分析、Google 商家管理、AI 客服、Line 自動化、店務與預約系統。",
    "從單一設計師、獨立工作室到多店品牌，我們依照店型與階段配置方案，讓每一筆行銷預算都對得上預約數與營收。",
  ],
  designerPitch: {
    title: "設計師一頁式網站",
    body:
      "專為美髮、美容設計師打造的個人官網。作品、價目、評價與預約連結放在同一頁，搭配基礎 SEO，讓客人搜尋你的名字或「區域＋服務」時找得到你。",
    points: ["手機版優先的作品集版型", "後台自己改作品與價目，不必找工程師", "預約按鈕直連 LINE 或預約系統"],
  },
};

export type ServicePageData = {
  slug: string;
  name: string;
  summary: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  lead: string;
  items: ServiceItem[];
  sections: ContentSection[];
  faqs: Faq[];
  sort: number;
};

export const servicePages: ServicePageData[] = [
  {
    slug: "ads",
    name: "廣告投放",
    summary: "Meta、Google 認證夥伴代操美業廣告，預算花在會預約的客人身上。",
    seoTitle: "美業廣告代操｜Meta 臉書 IG 廣告與 Google 廣告投放",
    seoDescription:
      "LURE 吸引力為美髮、美容、美睫店家代操 Meta（Facebook、Instagram）與 Google 廣告。官方雙認證夥伴，搭配 lure ai 數據分析，追蹤每一筆預算帶來的詢問與預約。",
    h1: "美業廣告投放｜Meta 與 Google 雙認證代操",
    lead:
      "LURE 吸引力是 Meta Business Partner 與 Google Partner。我們替美業店家規劃 Facebook、Instagram 與 Google 廣告，從受眾、素材到私訊承接一起看，目標是預約數，不是點擊數。",
    items: [
      { name: "Meta 廣告代操", description: "Facebook、Instagram 廣告策略、受眾設定與素材測試，依淡旺季調整預算。" },
      { name: "Google 商家與搜尋曝光", description: "優化 Google 商家檔案與在地搜尋，讓附近的客人搜尋「區域＋服務」時看到你。" },
      { name: "私訊承接與回覆輔導", description: "廣告帶來的私訊有人接、接得好，才會變成預約。我們一起檢查回覆話術。" },
      { name: "成效週報與月報", description: "每週、每月檢視花費、詢問與預約，把數字攤開講清楚。" },
    ],
    sections: [
      {
        heading: "為什麼美業廣告要找懂美業的團隊",
        body:
          "美業的客人在意的是作品、信任與距離。同一筆預算，投給「附近、對這個服務有興趣、近期有需求」的人，和泛泛地投給大眾，帶來的預約差距非常大。我們長期只服務美業，熟悉美髮、美容、美睫、頭皮護理等不同服務的受眾與淡旺季節奏。",
      },
      {
        heading: "用 lure ai 看懂每一筆預算",
        body:
          "我們自研的 luredash（Meta AI 廣告智能平台）會整合廣告帳戶數據，用 AI 監控成效、判讀受眾表現並提出優化建議。你不需要自己研究後台，也能知道錢花到哪裡、帶來了什麼。",
      },
    ],
    faqs: [
      {
        q: "美業廣告代操費用怎麼計算？",
        a: "依方案而定。目前數位行銷方案與美髮設計師方案中，臉書廣告代操費以 20% 計，廣告預算另計；完整內容請見服務方案頁，或透過 LINE 由顧問依店況報價。",
      },
      {
        q: "LURE 吸引力有哪些官方認證？",
        a: "LURE 吸引力為 Meta Business Partner 與 Google Partner，兩個平台的官方認證夥伴。",
      },
      {
        q: "只有一位設計師也可以投廣告嗎？",
        a: "可以。我們有美髮設計師專屬方案，包含一對一顧問輔導、版面優化建議與廣告私訊回覆輔導，適合個人品牌起步。",
      },
    ],
    sort: 1,
  },
  {
    slug: "social",
    name: "社群經營與內容",
    summary: "社群代操、美編設計、IP 短影音與口碑經營，讓作品被記住。",
    seoTitle: "美業社群代操｜IG 經營、美編設計、短影音與口碑行銷",
    seoDescription:
      "LURE 吸引力提供美髮、美容、美睫店家社群代操：帳號健檢與定位、IG／FB 貼文、美編設計、IP 短影音、口碑文經營，從內容建立信任、帶動預約。",
    h1: "美業社群經營｜社群代操、短影音與口碑內容",
    lead:
      "客人預約前一定會先看你的 IG。LURE 吸引力從帳號定位開始，規劃貼文、設計視覺、拍攝短影音並經營線上口碑，讓第一次看到你的人就想預約。",
    items: [
      { name: "社群代操", description: "帳號健檢與市場定位，規劃每月貼文主題、文案與發佈節奏。" },
      { name: "美編設計", description: "貼文、Banner、海報與價目表設計，統一品牌視覺。" },
      { name: "IP 短影音", description: "店家介紹與設計師個人品牌短影音，從腳本、拍攝到剪輯。" },
      { name: "口碑經營", description: "論壇與社群口碑文規劃，讓客人搜尋時看到真實的討論。" },
    ],
    sections: [
      {
        heading: "先定位，再發文",
        body:
          "每個方案都從社群帳號健檢與市場定位開始：你的客人是誰、和附近同業差在哪、作品要怎麼呈現。方向對了，每一篇貼文才會累積成品牌。",
      },
      {
        heading: "短影音讓設計師變成品牌",
        body:
          "美業是人的生意。透過 IP 短影音呈現設計師的手藝與個性，比單張作品圖更容易建立信任，也更容易被演算法推薦給新客人。",
      },
    ],
    faqs: [
      {
        q: "社群代操一個月發幾篇？",
        a: "目前數位行銷方案包含社群貼文（靜態素材）每月 3 篇，進階方案另含 15 秒店家介紹短影音一支；可依需求加購。",
      },
      {
        q: "口碑文是什麼？",
        a: "在論壇與社群上規劃真實的討論內容，方案中以每季 1 篇（1 開文搭配 3 或 6 則回覆）為基礎，讓客人搜尋店名時看得到評價與討論。",
      },
    ],
    sort: 2,
  },
  {
    slug: "designer-website",
    name: "設計師官網與 SEO",
    summary: "設計師一頁式網站、品牌官網與電商網站，搭配 SEO 被搜尋到。",
    seoTitle: "設計師一頁式網站｜美髮設計師個人官網與美業網站 SEO",
    seoDescription:
      "LURE 吸引力的設計師一頁式網站，讓美髮、美容設計師擁有自己的作品集官網：手機優先、後台自己更新、預約直連 LINE，並做好基礎 SEO。另提供美業品牌官網與電商網站建置。",
    h1: "設計師一頁式網站｜美業官網與 SEO",
    lead:
      "IG 會改演算法，但你的網站永遠是你的。LURE 吸引力的設計師一頁式網站把作品、價目、評價與預約放在同一頁，讓客人搜尋你的名字或服務時，第一眼就找到你。",
    items: [
      { name: "設計師一頁式網站", description: "專為美髮與美容設計師打造的個人官網，含後台，可自行更新作品、服務項目與預約連結。", href: LANDING_URL },
      { name: "品牌一頁式網站", description: "店家活動頁與品牌介紹頁，為廣告導流與轉換設計。" },
      { name: "電商網站", description: "協助美業品牌建立線上銷售通路，販售商品、課程或票券。" },
      { name: "網站 SEO", description: "標題、結構化資料、在地關鍵字與 Google 商家串接，讓網站被搜尋到。" },
    ],
    sections: [
      {
        heading: "為什麼設計師需要自己的網站",
        body:
          "社群貼文會被洗下去，網站不會。一頁式網站能被 Google 收錄，客人搜尋「你的名字」「區域＋剪髮／染髮」時更容易找到你；作品、價目與預約連結也能一次說清楚，減少私訊來回。",
      },
      {
        heading: "不必找工程師，自己就能改",
        body:
          "網站附後台編輯介面，新作品、新價目、新的預約連結，自己用手機就能更新。版型以手機為優先設計，因為你的客人幾乎都在手機上看。",
      },
    ],
    faqs: [
      {
        q: "設計師一頁式網站在哪裡看範例？",
        a: "可以直接到 landing.lure.com.tw 瀏覽設計師一頁式網站與方案，或透過 LINE 詢問顧問。",
      },
      {
        q: "網站上線後可以自己修改內容嗎？",
        a: "可以。一頁式網站附後台編輯介面，作品、服務項目與預約連結都能自行更新，不需工程人員。",
      },
    ],
    sort: 3,
  },
  {
    slug: "ai-systems",
    name: "LURE AI 系統",
    summary: "lure ai 自研產品：廣告智能、AI 客服、Line 自動化、店務與預約系統。",
    seoTitle: "LURE AI 美業系統｜AI 客服、Line 機器人、店務與預約系統",
    seoDescription:
      "lure ai 是 LURE 吸引力為美業自研的產品線：luredash 廣告智能平台、lurebiz Google 商家管理、lurechat AI 客服、lurebot Line 自動化、BOS 店務系統與 Meimate 預約系統。",
    h1: "LURE AI｜為美業自研的 AI 系統",
    lead:
      "lure ai 是 LURE 吸引力的自研產品線。從獲客、溝通到店務管理，每一套都從美業現場的問題出發：私訊回不完、預約靠人工、數據看不懂。",
    items: [
      { name: "luredash｜Meta AI 廣告智能平台", description: "整合 Meta 廣告帳戶數據，AI 監控成效、判讀受眾並提出優化建議。" },
      { name: "lurebiz｜Google 商家管理平台", description: "集中管理 Google 商家檔案、貼文與評論回覆，優化在地搜尋排名。" },
      { name: "lurechat｜Meta AI 客服管理平台", description: "收攏 Facebook、Instagram 私訊與留言，AI 協助分類、草擬回覆與追蹤未處理訊息。" },
      { name: "lurebot｜Line AI 機器人自動化", description: "在 Line 官方帳號建立自動回覆、名單收集與追客提醒流程。" },
      { name: "BOS 店務系統", description: "打單結帳、收支、抽成薪資、報表、進銷存與行銷活動整合在一套系統。" },
      { name: "Meimate 預約系統", description: "24 小時手機線上預約、智能排程與自動提醒，設計師有專屬後台。" },
      { name: "AI 法律顧問", description: "智能法務諮詢，協助美業經營者即時了解常見法律問題、降低風險。" },
    ],
    sections: [
      {
        heading: "從私訊到預約，交給 AI 接手重複的事",
        body:
          "美業店家最常卡在溝通：廣告來了私訊，沒人即時回就流失。lurechat 與 lurebot 把 Facebook、Instagram 與 Line 的訊息集中處理，AI 協助分類與草擬回覆，讓人力回到服務現場。",
      },
      {
        heading: "店務、預約與數據在同一個地方",
        body:
          "BOS 店務系統處理結帳、抽成、薪資、庫存與報表；Meimate 預約系統讓客人 24 小時自己預約並自動提醒。營運數據清楚，決策才有依據。",
      },
    ],
    faqs: [
      {
        q: "lure ai 是什麼？",
        a: "lure ai 是 LURE 吸引力為美業自行研發的系統產品線，包含 luredash、lurebiz、lurechat、lurebot、BOS 店務系統、Meimate 預約系統等，涵蓋獲客、溝通到營運管理。",
      },
      {
        q: "不懂科技也能用 LURE AI 系統嗎？",
        a: "可以。系統以美業現場流程設計，導入時由顧問依照店型、人力與現況規劃合適的組合。",
      },
    ],
    sort: 4,
  },
  {
    slug: "consulting",
    name: "美業經營顧問",
    summary: "數位轉型、品牌策略、營運管理、人才培育、股權設計與數據分析。",
    seoTitle: "美業經營顧問｜數位轉型、品牌策略與營運管理輔導",
    seoDescription:
      "LURE 吸引力美業顧問服務：數位轉型、品牌策略、營運管理、人才培育、股權設計與數據分析，協助美髮、美容品牌建立制度、穩定成長。",
    h1: "美業經營顧問｜從品牌策略到營運制度",
    lead:
      "店做大之後，問題從「客人在哪」變成「制度、人才與股權」。LURE 吸引力的顧問團隊陪美業經營者把品牌、流程與數據整理清楚。",
    items: [
      { name: "數位轉型", description: "盤點現有流程，導入合適的數位工具，提升營運效率。" },
      { name: "品牌策略", description: "釐清品牌定位與差異，建立一致的對外形象。" },
      { name: "營運管理", description: "建立標準化流程與管理制度，讓店務不再只靠老闆一個人。" },
      { name: "人才培育", description: "設計培訓與發展機制，提升團隊專業與向心力。" },
      { name: "股權設計", description: "規劃合理的股權結構與激勵機制，支撐長期發展。" },
      { name: "數據分析", description: "用營運與行銷數據檢視決策，找出真正有效的做法。" },
    ],
    sections: [
      {
        heading: "顧問不只給建議，也一起落地",
        body:
          "我們同時有行銷團隊與自研系統，顧問提出的方向可以直接接上廣告、內容與 lure ai 工具執行，不會停在一份報告。",
      },
    ],
    faqs: [
      {
        q: "美業顧問服務適合什麼階段的店？",
        a: "從準備開店的創業者、成長中的工作室到多店品牌都適合。創業階段可搭配美業創業孵化器，成長階段則著重制度、人才與數據。",
      },
    ],
    sort: 5,
  },
  {
    slug: "courses",
    name: "美業行銷課程",
    summary: "網路行銷基礎、IG 版面、Google 商家、Line 經營、拍攝與剪輯。",
    seoTitle: "美業行銷課程｜IG 經營、Google 商家、Line 與拍攝剪輯教學",
    seoDescription:
      "LURE 吸引力美業行銷課程：網路行銷基礎、IG 版面規劃、Google 商家優化、Line 官方帳號經營、商業平面拍攝與影音剪輯，讓設計師與店家自己也會做。",
    h1: "美業行銷課程｜設計師自己也能經營",
    lead:
      "不是每件事都要外包。LURE 吸引力把實戰經驗整理成課程，讓設計師與店家學會經營 IG、Google 商家與 Line，自己拍出好作品照。",
    items: [
      { name: "網路行銷基礎", description: "從零認識網路行銷，建立品牌線上影響力的基本功。" },
      { name: "IG 版面規劃", description: "Instagram 視覺規劃與內容經營，打造一致的作品牆。" },
      { name: "Google 商家", description: "優化 Google 商家曝光，提升在地搜尋排名。" },
      { name: "Line 生態圈", description: "Line 官方帳號、貼文與貼圖的經營策略。" },
      { name: "平面拍攝", description: "商業攝影基礎：構圖、打光到後製，拍出作品的質感。" },
      { name: "影音剪輯", description: "從腳本、拍攝到剪輯，做出吸睛的短影音內容。" },
    ],
    sections: [
      {
        heading: "課程內容來自每天的代操現場",
        body:
          "課程主題都是我們在服務客戶時最常被問到的問題。學完可以直接用在自己的帳號上，也能和我們的代操服務搭配。",
      },
    ],
    faqs: [
      {
        q: "課程有包含在方案裡嗎？",
        a: "部分方案附贈 Google 商家課程乙堂（例如美髮設計師專屬方案、進階 Plus 與全方位達人方案），其他課程可透過 LINE 詢問開課資訊。",
      },
    ],
    sort: 6,
  },
];

export type PlanData = {
  groupSlug: string;
  groupName: string;
  name: string;
  summary: string;
  features: PlanFeature[];
  originalPrice: number | null;
  price: number;
  unit: string;
  note?: string | null;
  ctaUrl: string;
  highlight: boolean;
  active: boolean;
  sort: number;
};

export const plans: PlanData[] = [
  {
    groupSlug: "designer",
    groupName: "美髮設計師專屬方案",
    name: "設計師一對一顧問輔導",
    summary: "個人品牌起步：一對一陪你把帳號、私訊與在地曝光做好。",
    features: [
      { text: "專項經營評估與建議" },
      { text: "版面優化與特色化經營建議" },
      { text: "廣告私訊回覆輔導" },
      { text: "每週、每月定期網路成效分析" },
      { text: "基礎平面拍攝教學" },
      { text: "週期性臨店輔導" },
      { text: "Line 官方帳號經營攻略" },
      { text: "臉書廣告代操費 20%" },
      { text: "IG／FB 社群健檢", bonus: true },
      { text: "廣告私訊回覆健檢", bonus: true },
      { text: "Google 商家課程乙堂", bonus: true },
    ],
    originalPrice: 10000,
    price: 6000,
    unit: "月",
    ctaUrl: LINE_PLANS_URL,
    highlight: false,
    active: true,
    sort: 1,
  },
  {
    groupSlug: "digital-marketing",
    groupName: "數位行銷方案",
    name: "潛力新星方案",
    summary: "社群與廣告同時起步，適合剛開始經營線上的店家。",
    features: [
      { text: "社群帳號健檢與市場定位服務" },
      { text: "社群貼文（靜態素材）3 篇／月" },
      { text: "基礎口碑文代操 1 篇／季（1 開＋3 回）" },
      { text: "臉書廣告代操費 20%" },
      { text: "免費一小時專人一對一諮詢", bonus: true },
      { text: "Google 商家廣告金 2,000／月", bonus: true },
    ],
    originalPrice: 20000,
    price: 12000,
    unit: "月",
    ctaUrl: LINE_PLANS_URL,
    highlight: false,
    active: true,
    sort: 2,
  },
  {
    groupSlug: "digital-marketing",
    groupName: "數位行銷方案",
    name: "進階 Plus 方案",
    summary: "加入短影音與更多口碑，讓品牌被記住。",
    features: [
      { text: "社群帳號健檢與市場定位服務" },
      { text: "社群貼文（靜態素材）3 篇／月" },
      { text: "基礎口碑文代操 1 篇／季（1 開＋6 回）" },
      { text: "短影音 15 秒店家介紹乙支" },
      { text: "臉書廣告代操費 20%" },
      { text: "免費一小時專人一對一諮詢", bonus: true },
      { text: "Google 商家廣告金 2,000／月", bonus: true },
      { text: "Google 商家課程乙堂", bonus: true },
    ],
    originalPrice: 25000,
    price: 15000,
    unit: "月",
    ctaUrl: LINE_PLANS_URL,
    highlight: true,
    active: true,
    sort: 3,
  },
  {
    groupSlug: "digital-marketing",
    groupName: "數位行銷方案",
    name: "全方位達人方案",
    summary: "社群、短影音、SEO 與設計一次到位。",
    features: [
      { text: "社群帳號健檢與市場定位服務" },
      { text: "社群貼文（靜態素材）3 篇／月" },
      { text: "基礎口碑文代操 1 篇／季（1 開＋6 回）" },
      { text: "短影音 15 秒店家介紹乙支" },
      { text: "部落格 SEO 介紹文 1 篇／季" },
      { text: "臉書廣告代操費 20%" },
      { text: "免費一小時專人一對一諮詢", bonus: true },
      { text: "Google 商家廣告金 3,000／月", bonus: true },
      { text: "Google 商家課程乙堂", bonus: true },
      { text: "Banner／海報設計乙式", bonus: true },
    ],
    originalPrice: 35000,
    price: 20000,
    unit: "月",
    ctaUrl: LINE_PLANS_URL,
    highlight: false,
    active: true,
    sort: 4,
  },
  // 舊站 service-plans.html 中被註解掉（未上線）的系統方案：保留在資料庫但預設不顯示
  {
    groupSlug: "systems",
    groupName: "系統方案",
    name: "BOS 店務管理系統",
    summary: "打單結帳、抽成薪資、報表、庫存與行銷活動。",
    features: [
      { text: "每日打單結帳、收支管理" },
      { text: "各式抽成設定、薪資管理" },
      { text: "各式報表、數據分析" },
      { text: "商品進銷存、庫存管理" },
      { text: "行銷、活動功能" },
    ],
    originalPrice: 2000,
    price: 1500,
    unit: "月",
    note: "年繳優惠",
    ctaUrl: LINE_PLANS_URL,
    highlight: false,
    active: false,
    sort: 5,
  },
  {
    groupSlug: "systems",
    groupName: "系統方案",
    name: "Meimate 預約系統",
    summary: "手機預約、推播與客戶關係管理。",
    features: [
      { text: "手機預約系統" },
      { text: "行銷推播功能" },
      { text: "客戶關係管理" },
      { text: "Line 生態圈" },
      { text: "設計師專屬後台" },
    ],
    originalPrice: 600,
    price: 400,
    unit: "月",
    note: "年繳優惠",
    ctaUrl: LINE_PLANS_URL,
    highlight: false,
    active: false,
    sort: 6,
  },
];

export type CaseData = {
  slug: string;
  name: string;
  category: string;
  metricValue: string;
  metricLabel: string;
  services: string[];
  description: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  alt: string;
  sort: number;
};

export const cases: CaseData[] = [
  {
    slug: "sweeskin",
    name: "SWEESKIN",
    category: "美容 SPA",
    metricValue: "837%",
    metricLabel: "月預約提升",
    services: ["社群代操", "廣告代操"],
    description: "淡季也能穩住客量：社群與廣告同步調整，月預約數成長 837%。",
    image: "/images/cases/Sweeskin.webp",
    imageWidth: 1080,
    imageHeight: 1080,
    alt: "SWEESKIN 皮膚美學管理中心品牌標誌",
    sort: 1,
  },
  {
    slug: "museher",
    name: "MUSEHER",
    category: "除毛與護膚",
    metricValue: "322%",
    metricLabel: "月預約提升",
    services: ["社群代操", "廣告代操", "短影音"],
    description: "用短影音打進年輕族群，月預約數成長 322%。",
    image: "/images/cases/Museher.webp",
    imageWidth: 960,
    imageHeight: 960,
    alt: "MUSEHER 除毛護膚店內光圈招牌",
    sort: 2,
  },
  {
    slug: "aiyang-lash",
    name: "愛漾美睫",
    category: "美睫紋繡",
    metricValue: "450%",
    metricLabel: "詢問度提升",
    services: ["社群優化", "廣告投放", "線上口碑"],
    description: "社群優化加上線上口碑，詢問度提升 450%，客單價同步提高。",
    image: "/images/cases/愛漾美睫.webp",
    imageWidth: 678,
    imageHeight: 678,
    alt: "愛漾美睫紋繡品牌形象",
    sort: 3,
  },
  {
    slug: "duojia-scalp",
    name: "多加頭皮",
    category: "頭皮護理",
    metricValue: "780%",
    metricLabel: "預約率提升",
    services: ["社群代操", "廣告投放", "顧問輔導"],
    description: "行銷與顧問輔導並行，預約率提升 780%。",
    image: "/images/cases/多加頭皮.webp",
    imageWidth: 659,
    imageHeight: 658,
    alt: "多加頭皮護理品牌形象",
    sort: 4,
  },
  {
    slug: "eg-room",
    name: "EG ROOM",
    category: "美髮沙龍",
    metricValue: "500%",
    metricLabel: "討論度提升",
    services: ["社群企劃", "廣告投放", "線上口碑"],
    description: "社群企劃帶動話題，討論度提升 500%、詢問度跟著上升。",
    image: "/images/cases/eg room.webp",
    imageWidth: 1080,
    imageHeight: 1080,
    alt: "EG ROOM 美髮沙龍品牌形象",
    sort: 5,
  },
  {
    slug: "hair-garden",
    name: "HAIR GARDEN",
    category: "美髮沙龍",
    metricValue: "430%",
    metricLabel: "詢問度提升",
    services: ["社群企劃", "廣告投放", "線上口碑"],
    description: "線上口碑與廣告雙管齊下，詢問度提升 430%。",
    image: "/images/cases/Hair Garden.webp",
    imageWidth: 869,
    imageHeight: 869,
    alt: "HAIR GARDEN 美髮沙龍品牌形象",
    sort: 6,
  },
];

const clientNames = [
  "VERSATILE",
  "MET.N",
  "POLY.ALI",
  "TATA HAIR SALON",
  "DAONE HAIR SALON",
  "BOTH X HAIR",
  "采立軒 KALEY XUAN",
  "JEAN CARE",
  "AT HAIR DESIGN",
  "BROTHERHOOD MEN'S HAIR",
  "mercii hair studio",
  "LIFE ART",
  "The Holy Barber",
  "MOJI HAIR STUDIO",
  "空气概念髮舍 AIR & HAIR",
  "1997's HAIR SALON",
  "envy studio",
  "Vera Studio",
  "FLOW HAIR SPACE",
  "Swee Skin Aesthetic",
  "PS HAIR DESIGN",
  "美人圈 Beauty House",
  "JOETSU 上越髮型",
  "MINGLIU 名留髮型",
];

export type ClientData = { name: string; logo: string; sort: number };
export const clients: ClientData[] = clientNames.map((name, i) => ({
  name,
  logo: `/images/client/${i + 1}.webp`,
  sort: i + 1,
}));

export type ProductData = {
  category: string;
  name: string;
  tagline: string;
  description: string;
  url: string;
  sort: number;
};

export const products: ProductData[] = [
  {
    category: "行銷獲客",
    name: "luredash",
    tagline: "Meta AI 廣告智能平台",
    description: "整合 Meta 廣告帳戶數據，以 AI 監控成效、判讀受眾表現並提出優化建議，讓廣告預算花在真正會進店的客人身上。",
    url: "https://luredash.lure.com.tw/",
    sort: 1,
  },
  {
    category: "行銷獲客",
    name: "lurebiz",
    tagline: "Google 商家管理平台",
    description: "集中管理 Google 商家檔案、貼文與評論回覆，優化在地搜尋排名，讓附近的客人搜尋美業服務時第一個看到你。",
    url: "https://lurebiz.lure.com.tw/",
    sort: 2,
  },
  {
    category: "行銷獲客",
    name: "設計師一頁式網站",
    tagline: "前後台系統",
    description: "專為美髮與美容設計師打造的一頁式官網，含後台編輯介面，可自行更新作品、服務項目與預約連結，不需工程人員。",
    url: LANDING_URL,
    sort: 3,
  },
  {
    category: "顧客溝通",
    name: "lurechat",
    tagline: "Meta AI 客服管理平台",
    description: "統一收攏 Facebook、Instagram 的私訊與留言，由 AI 協助分類、草擬回覆與追蹤未處理訊息，避免詢問客人流失。",
    url: "https://lurechat.zeabur.app/",
    sort: 4,
  },
  {
    category: "顧客溝通",
    name: "lurebot",
    tagline: "Line AI 機器人自動化平台",
    description: "在 Line 官方帳號上建立 AI 自動化流程，從自動回覆、名單收集到追客提醒，把重複的溝通交給機器人，讓人力專注在服務現場。",
    url: "https://lurebot.lure.com.tw/",
    sort: 5,
  },
  {
    category: "營運管理",
    name: "lurefin",
    tagline: "專案管理平台",
    description: "統一追蹤專案任務、負責人與進度節點，讓行銷、設計與顧問團隊在同一份時程上協作，交付進度一目瞭然。",
    url: "https://lurefin.lure.com.tw/",
    sort: 6,
  },
  {
    category: "營運管理",
    name: "luresign",
    tagline: "線上合約簽署平台",
    description: "線上發送、簽署與保存合約，客戶用手機即可完成簽名，省去列印與往返寄送，合約紀錄集中留存好調閱。",
    url: "https://luresign.lure.com.tw/",
    sort: 7,
  },
  {
    category: "學習成長",
    name: "lurespeak",
    tagline: "美髮語言學習工具",
    description: "針對美髮現場情境設計的語言學習工具，從洗剪染燙的專業用語到接待對話，協助設計師自信服務外語客人。",
    url: "https://lurespeak.lure.com.tw/",
    sort: 8,
  },
];

export type IncubatorFeatureData = { title: string; description: string; icon: string; sort: number };
export const incubatorFeatures: IncubatorFeatureData[] = [
  { title: "品牌策略", description: "品牌定位、視覺設計、商標註冊、市場分析", icon: "crown", sort: 1 },
  { title: "行銷導客", description: "數位行銷、社群經營、廣告投放、客戶經營", icon: "target", sort: 2 },
  { title: "科技系統", description: "預約系統、POS 系統、會員管理、數據分析", icon: "laptop", sort: 3 },
  { title: "人力資源", description: "人才招募、教育訓練、績效管理、團隊建立", icon: "users", sort: 4 },
  { title: "商品採購", description: "供應商管理、庫存管理、成本控制、產品規劃", icon: "package", sort: 5 },
  { title: "財務分析", description: "財務規劃、現金流管理、稅務規劃、投資報酬", icon: "pie", sort: 6 },
  { title: "行政法務", description: "公司設立、合約審查、法規遵循、風險管理", icon: "scale", sort: 7 },
  { title: "教育資源", description: "創業課程、技術培訓、經營管理、業界交流", icon: "graduation", sort: 8 },
  { title: "AI 數據分析", description: "行銷洞察、顧客分析、營運指標、決策優化", icon: "sparkles", sort: 9 },
];

export type FaqData = { page: string; question: string; answer: string; sort: number };
export const faqs: FaqData[] = [
  {
    page: "home",
    question: "LURE 吸引力是什麼樣的公司？",
    answer:
      "LURE 吸引力（吸引力科技有限公司）是專注美業的 AI 數位行銷公司，也是 Meta 與 Google 雙平台官方認證夥伴，提供廣告投放、社群經營、設計師一頁式網站、美業顧問與 lure ai 自研系統。",
    sort: 1,
  },
  {
    page: "home",
    question: "lure ai 有哪些產品？",
    answer:
      "lure ai 產品線包含 luredash（Meta AI 廣告智能平台）、lurebiz（Google 商家管理）、lurechat（Meta AI 客服）、lurebot（Line AI 機器人）、BOS 店務系統、Meimate 預約系統與設計師一頁式網站等。",
    sort: 2,
  },
  {
    page: "home",
    question: "LURE 吸引力服務哪些類型的店家？",
    answer: "我們專注美業：美髮沙龍、美容 SPA、美睫紋繡、頭皮護理、除毛護膚等，從個人設計師到多店品牌都有合作。",
    sort: 3,
  },
  {
    page: "home",
    question: "合作費用大概多少？",
    answer:
      "美髮設計師專屬方案每月 6,000 元起；數位行銷方案每月 12,000 元至 20,000 元。實際內容可依店況調整，完整項目請見服務方案頁。",
    sort: 4,
  },
  {
    page: "home",
    question: "要怎麼開始諮詢？",
    answer: "加入 LURE 吸引力 LINE 官方帳號或填寫網站上的諮詢表單，顧問會依照你的店型與目標建議合適的方案。",
    sort: 5,
  },
];

export const announcements = [
  {
    text: "LURE 吸引力已成為 Meta 與 Google 雙平台官方認證夥伴，立即諮詢領取新年專屬優惠",
    href: LINE_URL,
    active: true,
    sort: 1,
  },
];

export const staticSettings = { brand, stats, home } as const;
