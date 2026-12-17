# lure.ai 官網開發指引

本檔供 Claude Code 與其他開發助手使用。範圍是 `jason121380/lure` 的靜態官網。先讀 [README.md](README.md) 找到頁面，再依 [STYLE.md](STYLE.md) 維持設計，依 [MEMORY.md](MEMORY.md) 查核產品用語及歷次決策。

## 開始之前

1. 先讀使用者最新要求。確認要改的網址、功能與分支。執行 `git status -sb`、`git branch --show-current`、`git log -1 --oneline`。保留原有未提交的修改。
2. 官網改版以 `2027` 為工作分支。發布至 `main` 時依當次指定範圍處理。先比較兩個分支，避免把其他待審閱的變更帶入。GitHub 提交、預覽更新與正式發布分別查核。
3. 不跨專案修改產品、後台或正式帳本。保留 [CNAME](CNAME)、[.nojekyll](.nojekyll)、舊連結與索引設定。任何提交內容都可能公開，禁止放入憑證、客戶名單、真實私訊或未去識別的截圖。
4. 使用現有靜態 HTML、原生 JavaScript、CSS 和 Node.js 腳本。先查對應 HTML 實際載入哪些檔案。這個分支沒有 `package.json`，無須執行 `npm install` 或 `npm run build`。

## 依任務修改

| 任務 | 主要來源 | 同步檢查 |
| --- | --- | --- |
| 首頁、品牌牆、產品輪播 | [index.html](index.html)、[main.js](main.js)、[首頁樣式](assets/home.css) | [共用覆寫](assets/cards.css)、觸控、暫停、減少動態及鍵盤操作 |
| 導覽、登入選單、頁尾 | 各頁靜態 HTML、[共用行為](assets/components.js) | 各層相對網址、產品字標、登入目的地、政策及網站導覽。改一頁不會自動改其他頁 |
| 月費、計費單位、組合 | [價目檔](assets/subscriptions.js)、[同步入口](scripts/sync-subscriptions.cjs) | [首頁](scripts/home.cjs)、[價格](scripts/pricing-page.cjs)、[產品](scripts/product-pages.cjs)、[meimate](scripts/meimate.cjs)、[服務](scripts/services.cjs)與知識庫 |
| 示範、效益與健檢 | [互動示範](assets/demo.js)、[效益試算](assets/value.js)、[健檢](audit/audit.js) | 檢查輸入、無資料、零分母、推薦、價格連結及報告。範例要標示為模擬 |
| LINE、Lulu、GA4 | [諮詢](assets/consult.js)、[互動追蹤](assets/engagement.js)、[詢問選項](assets/inquiries.js) | 先載入價目檔，諮詢腳本在共用追蹤之前。保留無 JavaScript 時可用的短連結 |
| 文章、案例、SEO | [知識庫](blog/index.html)、[案例](cases/index.html)、[網站地圖](sitemap.xml) | 核對標準網址、標題、摘要、分享圖、JSON-LD、麵包屑及內部連結 |

### 價目與連結

- 只有需要更新靜態價目時才跑 `node scripts/sync-subscriptions.cjs`。先改正確的來源與產生規則，再檢查輸出。不要全站替換同一個金額。不同服務可能恰好同價。
- 保留 `/pricing/?role=designer#recommendations`。另外測試 `store`、`ads`、`enterprise`。確認重新整理及瀏覽器上一頁、下一頁能回到原選擇。單品連結例如 `/pricing/#luredash`，必須展開正確表格。
- 單品按鈕用 `data-product` 和 `data-plan` 記錄代碼。組合用 `data-product="bundle"` 與組合 ID。顯示名稱放 `data-plan-label`，入口放 `data-source`。用 `data-trial` 或 `data-consult` 區分申請與洽詢。自訂 `data-message` 會優先取代自動草稿，改價時要一併查。
- 新增對外內容時先確認可公開的來源。未核實的案例、心得、效益、AI 額度或退款承諾先留待確認。知識庫每篇處理一個搜尋問題，給讀者可操作的例子及相關服務入口。不承諾排名。

### 隱私與追蹤

- 共用追蹤只在 HTTPS 的 `lure.com.tw` 與 `www.lure.com.tw` 載入 Google 標籤。本機及預覽檢查 `window.dataLayer`。GPC、DNT 或停用旗標生效時不送追蹤。舊 [directory](directory/index.html) 有獨立標籤，不套用這項推論。
- 只開啟、編輯、複製或關閉草稿時，應無 `click_line`。點出試用連結才記 `request_trial` 和 `click_line`。一般諮詢點出只記 `click_line`。測試可攔截對外導向並檢查本機事件，不要送出真實訊息。
- 不把完整預填網址、私訊內容、聯絡資料、健檢數字或任意查詢參數傳進 GA4。保留已允許的活動代碼。不要用按鈕點擊觸發註冊、開通或付款成功。
- 若調整報表事件，同時檢查 [MEMORY.md](MEMORY.md) 的判讀規則。確認 `product`、`plan`、`source_page`、`source` 與訪客當下的選擇相符。

## 驗收與交付

在儲存庫根目錄執行唯讀檢查。只改文件也要核對相對連結、檔名大小寫與實際指令。

```sh
node scripts/sync-subscriptions.cjs --check
node --test scripts/subscriptions.test.cjs
git diff --check
git diff --cached --check
git status --short
```

- **介面**　自己開啟瀏覽器。檢查桌機、平板和 320、375、390、430px 手機寬度。依 [設計驗收清單](STYLE.md) 檢查實際畫面。確認導覽、產品切換、價格表和 Lulu 不互相遮擋。
- **健檢範例**　依序填廣告費 10,000、私訊 100、預約 30、到店 20、客單價 1,500。預期新客成本 NT$500、預估營收 NT$30,000、廣告投資報酬率 3 倍。另測預約大於私訊與到店大於預約的錯誤提示。
- **搜尋**　比對 [sitemap.xml](sitemap.xml) 的網址和各頁 canonical。人工[網站導覽](sitemap/index.html)、舊目錄和[舊方案轉址](service-plans.html)的用途不同，不要以 HTML 檔案總數決定收錄數量。
- **交付**　只提交指定檔案，核對目標儲存庫與分支。需要推送時比對遠端提交編號。不得強制覆寫。若改變執行方式、設計規則或長期決策，同步更新相關文件。
- **回報**　用繁體中文，先寫結論，再分「已確認」「待確認」「我替你決定了什麼」。附測試結果與可查驗來源，時間使用 Asia/Taipei。未開啟正式頁面並核對最終網址前，不宣稱已上線。
