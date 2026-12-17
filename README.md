# lure.ai 美業官網

[**lure.com.tw**](https://lure.com.tw/) 讓美業工作者選擇自己用 AI 工具、委託團隊做數位行銷，或用 meimate 管理門市與預約。訪客可試操作、做免費健檢、查月費，再透過 LINE 詢問或申請試用。

這個儲存庫維護繁體中文靜態網站。登入連結前往各產品。開通、收款及合約由客服與各自的系統處理。官網不收信用卡資料。

| 想完成的工作 | 先讀 |
| --- | --- |
| 在本機看網站、找到頁面或更新價格 | 本頁的執行與維護步驟 |
| 改版面、文字、字型、品牌圖或動畫 | [STYLE.md](STYLE.md) |
| 查產品定位、計費規則、歷次決策及待確認事項 | [MEMORY.md](MEMORY.md) |
| 交給 Claude Code 或其他開發助手修改及驗收 | [CLAUDE.md](CLAUDE.md) |

## 在本機開啟

從儲存庫根目錄執行。網站直接提供 HTML、CSS 和原生 JavaScript，不需安裝 npm 套件。以下指令使用 Python 3 與 Node.js 24。

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

開啟 [本機首頁](http://127.0.0.1:8080/)。用 HTTP 測試根路徑、相對連結與轉址。按 Ctrl+C 停止服務。請用虛構資料，測試 LINE 時停在預填草稿。

## 從訪客需求找到檔案

| 訪客要做什麼 | 網址 | 維護入口 |
| --- | --- | --- |
| 選擇自己經營或委託團隊 | `/` | [首頁](index.html) · [四款工具展示及品牌牆](main.js) · [需求推薦](assets/solutions.js) |
| 看 AI 工具與顧客旅程 | `/ai/` | [AI 總覽](ai/index.html) · [產品切換](assets/team.js) · [旅程動畫](film.js) |
| 比較 AI 員工 | `/lurechat/`、`/lurebot/`、`/lurebiz/`、`/luredash/` | [私訊](lurechat/index.html) · [LINE 群組](lurebot/index.html) · [Google 商家](lurebiz/index.html) · [廣告](luredash/index.html) |
| 查店務及預約系統 | `/systems/`、`/beautyos/`、`/meimate-b/`、`/meimate-c/` | [總覽](systems/index.html) · [門市](beautyos/index.html) · [設計師](meimate-b/index.html) · [顧客](meimate-c/index.html) |
| 委託行銷或找顧問 | `/marketing/`、`/services/…/` | [服務總覽](marketing/index.html) · [整合行銷](services/marketing/index.html) · [廣告](services/ads/index.html) · [社群](services/social/index.html) · [網站](services/web/index.html) · [SEO](services/seo/index.html) · [陪跑](services/designer/index.html) |
| 評估效益並比較月費 | `/audit/`、`/pricing/` | [健檢](audit/index.html) · [試算與下載](audit/audit.js) · [價格頁](pricing/index.html) · [方案切換](assets/pricing.js) |
| 看實例與教學 | `/cases/`、`/blog/` | [合作案例](cases/index.html) · [知識庫](blog/index.html) |
| 找政策或站內連結 | `/security/`、`/sitemap/` | [安全與政策](security/index.html) · [網站導覽](sitemap/index.html) |

首頁 `#showcase` 是自動播放的工作示範。`#ai-demo` 是可操作的[瀏覽器模擬](assets/demo.js)。兩者的事件與用途不同。共用[導覽](assets/components.js)、[諮詢草稿](assets/consult.js)、[Lulu 與追蹤](assets/engagement.js)分別管理各自的互動。

## 更新價格

**先改 [assets/subscriptions.js](assets/subscriptions.js)。** 這是官網月費、數量上限、組合、服務費與計費單位的來源。瀏覽器讀取 `window.lurePricing`，Node.js 同步腳本載入同一個檔案。

1. 確認變動的是價格、數量上限、計費單位或方案組成。組合原價、節省額和每日換算由程式計算。
2. 若改動文案結構或 HTML 標記，同步檢查 [scripts](scripts) 中對應的產生規則。這些規則會比對既有標記與文字。
3. 只有要重新產生靜態內容時，才執行下一段。檢查差異，將來源與必要的靜態輸出一起提交。

```sh
node scripts/sync-subscriptions.cjs
git diff --stat
git diff --check
```

4. 執行下方唯讀檢查。抽查首頁、產品頁、方案卡、FAQ、健檢推薦、LINE 預填及搜尋引擎讀取的 JSON-LD。特別留意[月費文章](blog/ai-tools-monthly.html)與社群試算。文案改名後，舊比對規則可能找不到段落。

## 驗證變更

```sh
node scripts/sync-subscriptions.cjs --check
node --test scripts/subscriptions.test.cjs
git diff --check
```

[同步檢查](scripts/sync-subscriptions.cjs)會列出過期頁面。[三項測試](scripts/subscriptions.test.cjs)涵蓋靜態輸出、方案按鈕與結構化價格，以及身分連結、meimate 和組合差額。介面修改另依 [STYLE.md](STYLE.md) 進行瀏覽器驗收。

### 搜尋與導覽

- 新增公開頁時，檢查標題、摘要、唯一 H1、正式標準網址、分享圖、站內連結和結構化資料。同步檢查 [robots.txt](robots.txt)、[搜尋引擎網站地圖](sitemap.xml)及[訪客導覽](sitemap/index.html)。
- [舊產品目錄](directory/index.html)保留 `noindex, nofollow`。它另載入舊版追蹤碼。不要用它測試共用追蹤的隱私設定。
- [舊方案入口](service-plans.html)保留查詢參數，將 `#ai-system` 對應到 `/pricing/#products`，將 `#digital-marketing` 和 `#consulting` 對應到 `/pricing/#services`。不要移除舊書籤的轉址。

### 分支與發布

- [2027](https://github.com/jason121380/lure/tree/2027) 用於官網改版與預覽核對。[main](https://github.com/jason121380/lure/tree/main) 是預設分支。正式發布前先確認指定範圍，避免將尚待審閱的首頁改動一起帶入。
- 保留 [CNAME](CNAME) 的 `lure.com.tw` 與 [.nojekyll](.nojekyll)。這是公開儲存庫。不要加入金鑰、真實顧客資料或私有後台檔案。
- 分開記錄本機測試、GitHub 分支、預覽與正式網站的結果。回報上線前，要以瀏覽器開啟實際網址，核對最後網址和畫面。
