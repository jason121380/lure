# MEMORY

這個專案已確認的事實與決策。新的決策寫在最上面。

## 決策紀錄

- **2026-12-18**：Lulu 可以直接對話。訪客在 Lulu 面板輸入問題，`line-webhook` 的 `POST /lulu` 用 Claude Haiku（`claude-haiku-5-5`）回答。
  知識來源是 `lulu.txt`（`scripts/lulu-knowledge.cjs` 從全站頁面和價格 catalog 產生），後端每小時重讀一次。
  只接受 lure.com.tw 來的請求；每個 IP 每 10 分鐘 20 次，全站每天 3000 次。不記錄問題和回答內容。
- **2026-12-18**：每頁主標的重點詞加上螢光橘底線（`<mark class="key">`，規則在 STYLE.md）。
- **2026-12-18**：AI 頁「其他工具」的 4 張卡片（lurevid、luremusic、luresign、lureline）拿掉連結。
- **2026-12-18**：定價頁和首頁新增「代理商方案」，按鈕是「洽詢真人客服」（LINE 草稿：「您好，我想了解代理商方案，請真人客服與我聯繫。」）。
  定價頁：第 5 個身分按鈕「我是代理商」、`#agency` 區塊（產生器在 `scripts/pricing-page.cjs`）。首頁：`#contact` 裡的 `.agency-cta`。
  方案內容、價格和合作條件還沒有提供，所以頁面上沒有寫。
- **2026-12-18**：LINE bot（`2027` 分支的 `line-webhook/`）也移除「測試月費」和「暫定」，包括 4 張價目圖（PR #14）。
- **2026-12-18**：所有程式統一放在 main。bot 從 `2027` 分支搬回 main 的 `line-webhook/`，Railway 的 `line-webhook` 服務改成部署 main，Root Directory 是 `/line-webhook`。`2027` 分支不再使用。
  bot 的「正式價格由客服確認」「正式報價請洽客服」沒有改。
- **2026-12-18**：全站把「測試月費」「測試價格」「測試價」「測試方案」改成「月費」，或直接刪掉這個標籤。
  定價頁仍然寫「僅開放試用申請與諮詢」，這句沒有改。
- **2026-12-18**：使用者授權：每次改動都要開 PR，然後自動 squash merge 到 main。merge 後，Railway 自動部署。
- **2026-12-18**：移除 lurebot Solo 方案「3 個 LINE 群組」的「暫定」字樣。
  - 做法：刪除 `assets/subscriptions.js` 裡的 `provisional = true`。
  - 定價頁的說明改成「開通前請確認可用群組和自動回覆範圍。」（寫在 `scripts/pricing-page.cjs`）
- **2026-12-18**：確認網站部署在 Railway，不是 GitHub Pages。Railpack 用 Caddy 提供檔案（線上 header 和 Railpack 的預設 Caddyfile 相同）。
- **2026-12-18**：加入根目錄的 `Caddyfile`。內容是 Railpack 的預設設定，再加上一條規則：`*.md` 和 `Caddyfile` 回傳 404。
- **2026-12-18**：後台改成 luredash design2 外殼（左側選單）。規劃 5 個階段：1 外殼（完成）、2 Lulu 對話紀錄（完成）、3 官方 OA 對話紀錄（完成）、4 進站流量（官網自己記錄，存 Postgres，不用 GA；流量頁和 GSC 關鍵字程式完成，GSC 待使用者在 Railway 設定 GSC_CREDENTIALS）、5 潛在／後續客戶追蹤（完成，之後使用者要求刪除；資料表 `oa_leads` 留在資料庫沒有刪）。選單改成：潛在客戶、收件夾（LINE／官網 AI 分頁）、官網流量、後台設定。Lulu 對話紀錄永久保留，對話框不顯示提示（使用者決定）。
  原因：Railway 會公開 repo 裡的所有檔案（例如 `/scripts/site.test.cjs` 回傳 200）。
  `scripts/` 和 `CNAME` 仍然公開。
- 免費健檢的結果用 LINE 傳出。LINE 訊息會帶上來源代碼（頁面和按鈕），用來追蹤詢問的來源。
- 首頁的區塊名稱是「合作客戶」。Lulu 按鈕是圓形的。

## 目前的價格（月費）

| 產品 | Solo 起價 | 計費單位 |
|---|---|---|
| lurechat | NT$1,490 | Facebook 粉專 |
| lurebot | NT$1,490 | LINE 群組（Solo 3 個） |
| lurebiz | NT$1,990 | Google 商家 |
| luredash | NT$1,990 | Meta 廣告帳戶 |
| meimate 手機端 | NT$680 | 每位設計師 |
| meimate 店家端 | NT$1,980 | 每間門市 |
| meimate 顧客端 | 免費 | — |
| Designer Pro / Store Pro | NT$2,990 / NT$3,290 | 組合方案 |

確切的數字一律以 `assets/subscriptions.js` 為準。這張表只是摘要，可能會過期。

## 背景

- 目標客群：個人設計師、店長和門市管理者、廣告主、連鎖企業。
- LINE 官方帳號：`@622mpcjb`（`assets/consult.js`）。
- `style.css`、`styles.css`、`script.js`、`main.js` 看起來是舊檔案，但還有頁面引用它們。不要刪除。
- `service-plans.html` 沒有其他檔案連到它。刪除前先確認舊連結是否還需要它。
- `directory/` 刻意不列在選單上。
- **2026-12-18**：使用者決定官網做多語系（英、日、韓、越），用靜態翻譯頁、全站 36 頁、價格加當地幣別約略金額、LINE bot 維持中文、Lulu 用訪客語言回答。計畫在 `I18N.md`，還沒開始實作。
- **2026-12-18**：正式網址改成 `https://www.lure.com.tw/`（canonical、sitemap、OG、JSON-LD、robots.txt）。原因：沒有 www 的 `lure.com.tw` 由網域商的轉址服務提供（AWS IP 15.197.225.128／3.33.251.168），只把首頁轉到 www，其他路徑都是 404。Lulu 的 CORS 仍接受兩個網址。待辦（使用者）：在 Google Search Console 重新提交 sitemap；可在網域商把轉址改成「保留路徑」轉到 www。
- **2026-12-18**：Caddyfile 加 301：`/service-plans.html` → `/pricing/`、`/services`(`/`) → `/marketing/`（保留網址參數），取代原本的 JavaScript 轉址，讓搜尋排名跟著轉移。也加了 `lure.com.tw`（不帶 www）→ `https://www.lure.com.tw{同路徑}` 的 301，只在不帶 www 的網域接到 Railway 網站服務時才會生效；目前不帶 www 的網域仍由 GoDaddy 轉址（只轉首頁）。定價頁把舊錨點 #ai-system、#digital-marketing、#consulting 轉到 #products、#services。
