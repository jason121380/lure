# lure.ai 官網設計與文案指南

**先讓訪客看懂三個選擇。** 自己經營就用 AI 工具，需要專人執行就選數位行銷代操，管理預約與店務就看 meimate。保留黑白灰主體、品牌橘、產品識別色與 Lulu。

本指南適用於 `lure.com.tw` 的公開頁面。下列色碼、尺寸與動畫時間取自現有程式。最後的驗收清單供改版時使用。

## 先找對檔案

| 要修改的內容 | 先查看 |
| --- | --- |
| 共用色彩、字型、導覽、按鈕、對話框 | [components.css](assets/components.css)、[components.js](assets/components.js)、[字型設定](assets/type/fonts.css) |
| 首頁首屏、數據、品牌牆與產品輪播 | [首頁](index.html)、[home.css](assets/home.css)、[style.css](style.css)、[workflows.css](assets/workflows.css)、[main.js](main.js) |
| 產品介紹、桌機與手機截圖 | [landing.css](assets/landing.css)、[產品效益](assets/value.css)、[產品方案](assets/product-plans.css)、[門市端](assets/store.css) |
| 卡片、間距、頁尾與跨頁覆寫 | [cards.css](assets/cards.css)、[motion.js](assets/motion.js) |
| 價格、互動體驗、Lulu 與 LINE 諮詢 | [pricing.css](assets/pricing.css)、[demo.css](assets/demo.css)、[engagement.css](assets/engagement.css)、[consult.css](assets/consult.css) |

改樣式前，先查目標 HTML 的載入順序和瀏覽器實際套用的規則。首頁載入 `style.css`，最後載入 `assets/cards.css`。[舊產品目錄](directory/index.html) 另用 [styles.css](styles.css)。不要將兩個檔案混用。

## 品牌與色彩

沿用 [共用色彩變數](assets/components.css)。暖白底用 `--background`（`#FAFAF9`），白色面板用 `--surface`，淺灰區塊用 `--surface-soft`（`#F4F4F2`）。主文字用 `#101010`、內文用 `#626262`、輔助文字用 `#757575`。細框用 `#E8E8E6`。

| 品牌字標 | 識別色 | 使用位置 |
| --- | --- | --- |
| [lure.ai](assets/lure-ai.svg) | `#FF640E` | 品牌句點、重點符號與數據後綴 |
| [luredash](assets/luredash.svg) | `#F76210` | 廣告分析與管理 |
| [lurebiz](assets/lurebiz.svg) | `#8254DE` | Google 商家與評論管理 |
| [lurechat](assets/lurechat.svg) | `#3168DF` | 私訊客服 |
| [lurebot](assets/lurebot.svg) | `#0A9E83` | LINE 私人群組與顧客管理 |
| [meimate](assets/meimate.svg) | `#FF6B75` | 門市、設計師與顧客三端 |

- 在產品區塊指定既有 `data-product`，讓 `--accent`、`--tint` 和 `--glow` 同步切換。價格頁另有 `--plan-color` 與 `--plan-tint`，更動時一併比對。
- 七個產品介紹頁左上角放該產品字標，點擊回官網首頁。保留 SVG 原始比例與可辨識的替代文字。深色頁尾使用 [反白字標](assets/lure-ai-light.svg)。
- 對外名稱一律用 **meimate**。[門市端](beautyos/index.html) 保留原路徑。設計師端與顧客端分別見 [meimate-b](meimate-b/index.html) 和 [meimate-c](meimate-c/index.html)。
- [meimate 圖示](assets/icons)只使用置中的小寫 m。門市用黑底白字，設計師用純粉底白字，顧客用白底黑字。不要加上標字母或漸層。

## 版面與文字

- **字型**　依序使用 DM Sans、Noto Sans CJK TC、PingFang TC、Microsoft JhengHei 與系統無襯線字型。專案提供 400 和 700 兩種字重。中文檔案分字集載入。加新字後，檢查字形、缺字與換行。
- **首屏**　保留兩行「為你的美業，」「打造一支 AI 團隊。」及橘色句點。主標字重 700、行高 1.17、字距 `-0.035em`。桌機字級為 `clamp(46px, 5.24vw, 79px)`。寬度 850px 以下改為 `clamp(32px, 10.38vw, 46px)`，355px 以下用 `10.25vw`。
- **內文**　根字級 16px，行高 1.7。用繁體中文與正常標點。中文和英文、數字之間留半形空格。保留品牌拼法。用 CSS 控制間距，避免全形空格和單獨換行的標點。[數位行銷頁](marketing/index.html) 主標的問號沿用黑色。
- **留白**　桌機預設內容寬度為 `min(84.2%, 1260px)`。590px 以下左右各留 20 至 24px。一般卡片沿用 `--card-gap` 和 `--card-pad`。圓角依序為 12、18、24、32px。
- **層次**　產品展示可用柔和陰影。一般功能用細框或淺灰底。數據、品牌牆、文字及 FAQ 優先用留白分組。保留價格表的欄列關係，避免整頁重複白卡及長分隔線。首頁的深色展示集中在 `#ai-demo`。

## 內容與操作

1. 首屏保留「自己經營」「交給我們」兩個入口與「免費美業健檢」。四款 AI 的主要動作用「申請試用」，次要動作用「查看價格」。沿用 `.pill` 和 `.pill.outline`，保留原有來源與產品屬性。
2. 用顧客會問的句子寫標題。先說使用者能完成的工作，再說限制。lurebot 要說清楚能在既有 LINE 私人群組協作，顧客不必先加入官方帳號。
3. 金額使用 `NT$1,490` 這類格式。清楚標示每月、每人、每店或每品牌等計費單位。以 [價目設定](assets/subscriptions.js) 為準。修改產生器管理的文案時，先看 [同步腳本](scripts/sync-subscriptions.cjs) 使用哪些標籤和屬性。
4. 使用目前產品介面與虛構資料製作示範。截圖放在各產品的 `shots/`，保留尺寸與有意義的 `alt`。參考 [luredash](luredash/index.html) 的桌機及手機圖。使用範例頭像，去除真實聯絡資訊。沒有合適截圖時，用扁平示意動畫或省略圖片。不要加情境照。
5. [互動體驗](assets/demo.js) 要標示本機生成或規則模擬。保留個資提醒、錯誤訊息與試用入口。不要把示範數字當成真實成效。合作品牌用已獲授權的去背圖，保留原比例和品牌名稱。

## 動態與無障礙

共用時間來自 [components.css](assets/components.css)。按下 120ms、按鈕 180ms、卡片 280ms、對話框 320ms、分頁 350ms、捲動進場 550ms、產品切換 600ms、首屏主標 800ms。沿用 `--ease-standard`、`--ease-out`、`--ease-spring`。

- 首屏主標分行進場，第二行延遲 100ms。橘色句點最後輕跳一次。避免逐字打字效果。一般內容首次進入畫面才播放進場動畫。
- [輪播](main.js) 依序展示 luredash 10 秒、lurebiz 8 秒、lurechat 8 秒、lurebot 10 秒。保留左右滑動、鍵盤切換、進度與播放控制。滑鼠停留時暫停，手動切換後由訪客恢復播放。切換產品時環境光以 800ms 過渡，工作視窗維持白底。
- 數據進場一次，遞增 1,200ms，每組錯開 80ms。品牌牆兩排反向移動，每輪 60 秒與 64 秒。桌機懸停暫停。觸控裝置可手動左右滑動，停止捲動約 2.2 秒後恢復。複製的品牌列保留 `aria-hidden`。
- [Lulu](assets/engagement.js) 固定右下角，按下才展開。保留底部操作列與安全區間距。按 Escape 關閉並將焦點還給入口。新互動需支援鍵盤、可見焦點與明確的選取狀態。
- 尊重 `prefers-reduced-motion: reduce` 和首頁的 `.still`。停用動畫後仍要看得到最終數字、文案和控制項。不可只靠滑鼠懸停或顏色傳達資訊。

## 改版驗收清單

- [ ] 用瀏覽器檢查桌機、平板及 320、375、390、430px。確認主標、Logo、按鈕與頁尾沒有裁切。
- [ ] 在手機左右滑動產品和品牌列。確認網頁仍可垂直捲動。[價格比較](pricing/index.html) 可橫向閱讀，第一欄固定，頁面本身沒有水平溢出。
- [ ] 用鍵盤操作導覽、產品切換、FAQ、Lulu 和諮詢視窗。再啟用減少動態效果，重測主要流程。
- [ ] 檢查底部固定按鈕、Lulu、輸入鍵盤與安全區是否重疊。確認試用與價格入口對應正確產品。測試時停在訊息草稿。
- [ ] 留存測試的裝置、寬度、最後網址及畫面。分開記錄本機、預覽和正式站的結果。
