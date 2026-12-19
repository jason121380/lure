# lure.ai 官網

lure.ai 的公開官網，網址是 https://www.lure.com.tw 。
網站介紹美業 AI 訂閱產品、meimate 店務系統，以及數位行銷代操服務。

## 架構

| 項目 | 內容 |
|---|---|
| 類型 | 純靜態網站（multi-page） |
| 語言 | HTML、CSS、原生 JavaScript。沒有框架，沒有 bundler |
| 工具腳本 | Node.js（`scripts/*.cjs`）。不需要安裝任何套件 |
| 部署 | Railway，部署 main 分支。Railpack 偵測為靜態網站，用 Caddy 提供檔案。伺服器設定在根目錄的 `Caddyfile` |
| 網域 | `CNAME` = `lure.com.tw` |
| 字型 | 字型檔放在 repo 裡（`assets/type/`）：DM Sans、Noto Sans CJK TC，字重 400 和 700 |

## 目錄

| 路徑 | 內容 |
|---|---|
| `index.html` | 首頁 |
| `pricing/` | 方案與價格 |
| `ai/` | 4 位 AI 員工的比較頁 |
| `lurechat/` `lurebot/` `lurebiz/` `luredash/` | AI 產品頁。截圖放在各自的 `shots/` |
| `systems/` `meimate-b/` `meimate-c/` `beautyos/` | meimate 總覽、手機端、顧客端、店家端 |
| `marketing/` `services/*` | 行銷代操：廣告、社群、SEO、網站、設計師陪跑 |
| `audit/` | 免費美業健檢試算，結果用 LINE 傳出 |
| `cases/` `blog/` | 客戶案例、文章 |
| `industries/` | 依店型選擇的美業經營指南 |
| `tools/` | 免費試算與評論回覆，來源為 `scripts/tools.cjs` 與 `assets/tools.js` |
| `about/` | 公司、服務、內容說明與聯絡方式 |
| `security/` | 資料安全與隱私中心 |
| `directory/` | 不在選單上的產品目錄 |
| `assets/` | 共用的 CSS、JS、logo、OG 圖、字型 |
| `scripts/` | 產生器和測試 |

## 常用指令

修改價格後，同步所有頁面：

```bash
node scripts/sync-subscriptions.cjs
```

檢查頁面上的價格是否過期（只檢查，不改檔案）：

```bash
node scripts/sync-subscriptions.cjs --check
```

修改頁面後，更新相關檔案

```bash
node scripts/tools.cjs
node scripts/i18n.cjs
node scripts/sitemap.cjs
node scripts/lulu-knowledge.cjs
```

全站主選單由 `scripts/navigation.cjs` 維護，英文選單文字集中在 `i18n/en/navigation.json`。更新選單後，依上面的順序重建工具頁和中英文頁面。若目的頁還沒有英文版，英文選單會標示 ZH 並連到繁中頁面。

產品頁和健檢頁的「本頁導覽」保留在各自的繁中 HTML。新增頁內捷徑時，在 `#nav` 內加入 `<a href="#段落ID">段落名稱</a>`，並在該頁的翻譯檔補上英文。

執行測試：

```bash
node scripts/subscriptions.test.cjs
```

```bash
node scripts/site.test.cjs
```

```bash
node scripts/funnel.test.cjs
```

`funnel.test.cjs`、`navigation.test.cjs`、`tools-browser.test.cjs` 與製作分享預覽圖的 `share-cards.cjs` 需要 Playwright 和 Chromium。可用 `CHROMIUM_PATH` 指定 Chromium 路徑。其他網站測試只需 Node 和 Git。

```bash
node scripts/tools.cjs --check
node scripts/tools.test.cjs
node scripts/tools-browser.test.cjs
node scripts/navigation.test.cjs
node scripts/guides.test.cjs
```

測試站內連結、舊網址及語言轉址時，先啟動 `PORT=4169 caddy run --config Caddyfile`。另開終端機執行 `node scripts/check-routes.cjs`。部署後用 `node scripts/check-routes.cjs --live` 比對正式站。裸網域須在網域商保留路徑與參數，或直接接到這個服務，Caddy 才能處理舊連結。

每 28 天用後台「官網流量」查看非品牌搜尋字詞對應的頁面，優先找曝光多且排名 4–20 的字詞，核對搜尋意圖、實際案例和下一步。官網的來源估算可能包含沒有標記的廣告。LINE 詢問的 `via-google/` 等代碼只在訪客送出草稿後才會出現在對話中。不要把點擊當成付費訂單。

## 本機預覽

```bash
python3 -m http.server 8000
```

然後開啟 http://localhost:8000 。

## 相關文件

- `CLAUDE.md`：給 AI agent 的工作規則。
- `STYLE.md`：視覺、文案、程式碼風格。
- `MEMORY.md`：已確認的決策與背景。
