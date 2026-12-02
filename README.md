# LURE 吸引力 官網 v2（lure.com.tw）

Next.js 16（App Router）＋ TypeScript ＋ Tailwind CSS v4 ＋ Drizzle ORM ＋ Railway Postgres。

## 本機開發

```bash
npm install
npm run dev            # 沒有 DATABASE_URL 時自動使用 src/content/data.ts 的內建內容
npm run build && npm start
```

## 資料庫

```bash
export DATABASE_URL=postgres://...
npm run db:migrate     # 套用 drizzle/ 的 SQL migration
npm run db:seed        # 只補空的資料表（安全）
npm run db:seed:reset  # 清空內容表後重灌（不動 leads）
npm run db:generate    # 修改 src/db/schema.ts 後產生新 migration
```

## 部署（Railway）

- 使用 `Dockerfile`（railway.json 已指定），健康檢查 `/api/health`。
- 啟動指令 `npm run start:prod`：migration → 空表時 seed → `next start -p $PORT`。
- 環境變數見 `.env.example`。

## 後台

`/admin`，以 `ADMIN_PASSWORD` 登入。可編輯公告、服務頁、方案、案例、logo、產品目錄、孵化器、FAQ、全站設定，並查看／匯出諮詢名單。儲存後立即重新產生頁面。

## 舊站

舊靜態站原始檔保留在 `legacy-static/`（僅供對照，不會被部署）；圖片移至 `public/images`、`public/favicon`，舊圖片網址不變。
