# 風格指南

## 1. 視覺

### 設計 token（`assets/components.css`）

| Token | 值 | 用途 |
|---|---|---|
| `--background` | `#fafaf9` | 頁面底色 |
| `--surface` | `#fff` | 卡片 |
| `--surface-soft` | `#f4f4f2` | 次要區塊 |
| `--text-primary` | `#101010` | 標題、主要文字 |
| `--text-secondary` | `#626262` | 內文 |
| `--text-muted` | `#6b6b6b` | 輔助文字 |
| `--border` | `#e8e8e6` | 框線 |
| `--brand` | `#ff640e` | lure 品牌橘 |
| `--radius-sm/md/lg/xl` | 12 / 18 / 24 / 32px | 圓角 |

用 token，不要寫死色碼。動畫時間也用 token（例如 `--button-time`、`--card-time`）。

### 產品色（logo 的後半段字）

| 產品 | 色碼 |
|---|---|
| lurechat | `#3168df` 藍 |
| lurebot | `#0a9e83` 綠 |
| lurebiz | `#8254de` 紫 |
| luredash | `#f76210` 橘 |
| meimate | `#FF6B75` 粉 |

- 產品名一律小寫：lurechat、lurebot、lurebiz、luredash、meimate。
- logo 字的前半段是 `#121315`。

### 字型

- 拉丁字母用 DM Sans，中文用 Noto Sans CJK TC。
- 只用 400 和 700 兩個字重。
- 字型檔放在 repo 裡，不要改用外部 CDN。

### 圖片

- 照片和截圖用 WebP，向量圖用 SVG。
- 合作客戶 logo 用透明背景。
- 產品截圖放在 `<產品>/shots/`。

### 主標重點詞

- 每頁主標（`h1`）挑一個重點詞，用 `<mark class="key">重點詞</mark>` 包起來。網站會在詞下面畫螢光底線（樣式在 `assets/components.css`）。
- 底線顏色：7 個產品頁（lurechat、lurebot、lurebiz、luredash、meimate 三端）用該產品的主題色，systems 頁（meimate 總覽，`data-theme="meimate"`）用粉色；首頁、定價、服務頁和其他通用頁用橘色。
- 只標 1 個詞，最多 2 個（例如 systems 的「管預約」「管營運」）。
- 品牌名、案例名、404、知識庫、網站導覽這類主標不標。
- 定價頁的主標由 `scripts/pricing-page.cjs` 產生，要改那裡。

## 2. 文案

- 一律用繁體中文（台灣用語）。
- 句子短而具體。先說誰用、做什麼，再說價格。
- 價格格式：`NT$1,490`，加上單位，例如「每月」「每位設計師」「每間門市」。
- 價格標示為「月費」，不寫「測試月費」「測試價」「測試方案」。
- 不寫還沒確認的方案、數字或承諾。
- 主要的轉換行動是「LINE 詢問」。

## 3. 程式碼

- 原生 HTML/CSS/JS，零依賴。
- 程式碼註解用英文，句子短而清楚，說明「為什麼」。
- 測試名稱寫成一句話，說明訪客或搜尋引擎會看到什麼。
- 縮排、引號、命名照現有檔案的寫法。
