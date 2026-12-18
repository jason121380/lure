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

修改任何頁面後，更新 sitemap：

```bash
node scripts/sitemap.cjs
```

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

`funnel.test.cjs` 需要 Playwright 和 Chromium。其他測試不需要。

## 本機預覽

```bash
python3 -m http.server 8000
```

然後開啟 http://localhost:8000 。

## 相關文件

- `CLAUDE.md`：給 AI agent 的工作規則。
- `STYLE.md`：視覺、文案、程式碼風格。
- `MEMORY.md`：已確認的決策與背景。
