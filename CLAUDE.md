# CLAUDE.md

給 AI agent 的工作規則。先讀 `README.md`，了解架構。風格規則在 `STYLE.md`，背景與決策在 `MEMORY.md`，多語系計畫在 `I18N.md`。

## 網站是什麼

- 純靜態 HTML/CSS/原生 JS，沒有 build step。HTML 檔就是上線的檔案。
- 部署在 Railway，部署 main 分支。
- **每次改動都要開 PR，檢查通過後直接 squash merge 到 main**（使用者的長期授權）。不要直接推送到 main。
- repo 根目錄的每個檔案都會公開，只有 `Caddyfile` 擋掉的除外。`Caddyfile` 擋掉所有 `*.md` 和它自己。
  不要把機密或內部資料放進 repo。新增的內部文件要用 `.md` 格式。

- **LINE 官方帳號 @622mpcjb 的 bot 在 main 的 `line-webhook/`**（Bun + Postgres，Railway 服務 `line-webhook`，Root Directory `/line-webhook`，分支 main）。
  `Caddyfile` 擋掉 `line-webhook/`，官網不會提供這些檔案。bot 的 PR 也開到 main。
  改了價格或方案文字，也要檢查 bot 的 `data/copy.json`、`data/flex/*.json` 和 `assets/` 價目圖。
  改了 bot，就在 `line-webhook/` 執行 `bun test`。

## 一定要遵守的規則

1. **價格的唯一來源是 `assets/subscriptions.js`。**
   不要直接改 HTML 裡的價格、方案上限或「暫定」之類的標記。
   改 `assets/subscriptions.js`，再執行 `node scripts/sync-subscriptions.cjs`。
2. **不在 catalog 裡的文案寫在產生器裡。**
   例如定價頁的方案說明，寫在 `scripts/pricing-page.cjs`。
   HTML 裡由產生器輸出的區塊，不要手動改，否則下次 sync 會被蓋掉。
3. **改了頁面，就更新英文版、sitemap 和 Lulu 知識檔**：`node scripts/i18n.cjs && node scripts/sitemap.cjs && node scripts/lulu-knowledge.cjs`。
   如果中文頁有新段落，`node scripts/i18n.cjs --check` 會失敗；用 `--missing` 列出要翻的段落，翻好寫進 `i18n/en/`。
   Lulu（官網右下角）用 `lulu.txt` 回答訪客。後端在 `line-webhook/src/lulu.ts`（Claude Haiku，key 是 Railway 的 `ANTHROPIC_API_KEY`）。
4. **commit 前，跑完所有檢查**：

```bash
node scripts/sync-subscriptions.cjs --check && node scripts/subscriptions.test.cjs && node scripts/site.test.cjs && node scripts/funnel.test.cjs
```

5. **不要加 framework、bundler 或 npm 依賴。** 網站刻意保持零依賴。
6. **網站上的文案以繁體中文為原文。** 英文版（`/en/`）由 `scripts/i18n.cjs` 從中文頁和 `i18n/en/*.json` 翻譯檔產生，不要手動改 `en/` 裡的檔案。
   用語寫在 `i18n/GLOSSARY.md`，匯率在 `i18n/rates.json`。日、韓、越文還沒做，計畫寫在 `I18N.md`。

## 測試在檢查什麼

- `subscriptions.test.cjs`：價格 catalog 的規則。
- `site.test.cjs`：沒有壞掉的連結、sitemap 正確、title 和 description 的長度、OG、結構化資料、標題層級、頁尾電話與公司地址隱私。
- `funnel.test.cjs`（需要 Playwright）：訪客走到 LINE 詢問的路徑、LINE 草稿裡的來源代碼、UTM 歸因、404 頁、首頁延後載入 logo。

不要在頁尾、正文、結構化資料、翻譯或 Lulu 知識檔公開公司地址。保留電話和 LINE 聯絡方式。

## 新增頁面時

1. 照現有頁面的結構寫：`<head>` 的 meta、OG、JSON-LD、breadcrumb、footer。
2. OG 圖片放在 `assets/og/`。
3. 如果頁面有價格，就接進 `scripts/sync-subscriptions.cjs`。
4. 執行 `node scripts/sitemap.cjs`，再跑測試。

## Commit 訊息

- 用英文，一行，祈使句，寫出讀者看得到的結果。
- 範例：`Remove the provisional label from the lurebot Solo LINE group limit`
