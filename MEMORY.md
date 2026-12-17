# lure.ai 官網決策紀錄

**適用範圍為 `lure.com.tw` 的公開網站。** 核對日期為 2026-12-18（Asia/Taipei）。這份紀錄說明要保留的行為和理由。指令見 [README](README.md)，外觀見 [STYLE](STYLE.md)，修改與驗收見 [CLAUDE](CLAUDE.md)。

## 已確認的訪客流程

- [首頁](index.html)先回答誰負責執行。**自己經營**前往 AI 工具，**交給我們**前往數位行銷代操。店務與預約提供獨立的 meimate 入口。保留首頁的免費健檢與右下角 Lulu。
- [價格頁](pricing/index.html)依設計師、店家管理者、廣告主及連鎖企業分流。從首頁進來時保留身分。單訂起價取該身分可用的最低單品價，組合另列月費。切換身分時更新建議。網址指定單品時優先顯示該單品。
- **試用免綁卡。** 訪客檢查 LINE 草稿後自行送出。客服確認條件、安排開通及付款。網站不自動扣款，不提供年繳切換。既有客戶沿用原訂閱條件。取消及退款保留[客服與政策入口](security/index.html)。
- [健檢](audit/audit.js)用廣告費、私訊人數、預約人數、到店人數及平均客單價試算。依流失環節推薦工具。試算在瀏覽器內完成，提供 HTML 報告下載與列印。不要把輸入值放進追蹤事件或 LINE 草稿。
- [互動體驗](assets/demo.js)在瀏覽器中以規則整理範例，無須登入。四款共用每日 10 次，按 Asia/Taipei 換日。`lure:demo-usage` 只存日期與次數。儲存空間不可用時，僅在當頁計數。這項限制只用於示範。

## 七款產品怎麼介紹

| 產品 | 主要使用者 | 先講清楚的工作 | 計費單位 |
| --- | --- | --- | --- |
| [lurechat](lurechat/index.html) | 個人設計師 | 忙著接客時，整理私訊需求並擬好回覆 | Facebook 粉專 |
| [lurebot](lurebot/index.html) | 個人設計師與多群組團隊 | 沿用既有 LINE 私人群組，整理對話及待辦。客戶不用另外加官方帳號 | LINE 群組 |
| [lurebiz](lurebiz/index.html) | 店長、門市管理者及總部 | 集中處理多店 Google 評論與負評 | Google 商家檔案，按間數 |
| [luredash](luredash/index.html) | 廣告主、設計師、店長與行銷公司 | 分析成效、追蹤異常成本及比較廣告帳戶 | 廣告帳戶，媒體預算另計 |
| [meimate 店家端](beautyos/index.html) | 店長與管理者 | 預約、打帳單、結帳、管理報表及核薪。說明抽成級距、物料費和助理點數 | 每間門市 |
| [meimate 手機端](meimate-b/index.html) | 個人設計師 | 管理個人預約、排休、顧客紀錄與業績 | 每位設計師 |
| [meimate 顧客端](meimate-c/index.html) | 到店顧客 | 查看作品、選擇服務、預約時段及查詢卡券 | 搭配設計師端免費 |

meimate 沿用 `/beautyos/` 門市網址，保留舊書籤與搜尋連結。文案用 meimate。`meimate-b` 是設計師端，`meimate-c` 是顧客端。顧客免訂閱費，實際美業服務仍由店家收費。產品登入目的地以[首頁的登入選單](index.html)為準。lurechat 登入連到 [lurechat.lure.com.tw](https://lurechat.lure.com.tw/)。

## 計費決策與核對例

**[官網價目檔](assets/subscriptions.js)是唯一價格來源。** 下列金額是核對日的測試月費快照。改價時請重跑[同步與測試](README.md)，並更新受影響的例子。不要拿舊提案或截圖覆蓋現行設定。

| 主推方案 | 包含內容 | 月費 | 相對單訂 |
| --- | --- | ---: | ---: |
| Designer Pro | lurechat Solo、lurebot Solo、meimate 設計師端 | NT$2,990 | 省 NT$670 |
| Store Pro | meimate 店家端、lurebiz Solo。設計師端另計 | NT$3,290 | 省 NT$680 |
| Marketing Solo | luredash Solo，一個廣告帳戶 | NT$1,990 | 同單訂價 |

- **AI 單品**依序為 Solo、Starter、Pro、Business、Enterprise。一般前四級管理 1、3、8、25 個單位。lurebot 改為 3、10、30、100 群，Solo 的 3 群仍為暫定。luredash 的 NT$4,990 是 Starter，可管理 3 個廣告帳戶。Solo 的團隊功能、AI 分析與自動報告有限制。
- **方案計算**用 `monthly` 表示月費。`null` 表示專人報價，`0` 表示免費。`minimum` 代表方案下限。luredash Enterprise 帳戶數不限，標示起價。組合單訂總額減月費等於節省額。每日費用以月費除以 30 後四捨五入。
- **meimate** 每間門市 NT$1,980，每位設計師 NT$680。兩間店、三名設計師若都單訂，每月為 NT$6,000。顧客人數不影響這筆月費。
- **專人服務**的[社群經營](services/social/index.html)按品牌計費，每月 NT$12,000、NT$15,000 或 NT$20,000。[一對一陪跑](services/designer/index.html)每人每月 NT$9,800。另委託 Facebook 廣告代操時，代操費 20%，廣告預算另計。
- **[網站製作](services/web/index.html)**的一頁式網站每式 NT$9,800 起，每月維護另計。品牌官網每式 NT$36,000 起，電商網站依需求報價。陪跑和一頁式網站金額相同，計費週期不同。

## 流量及成效的判讀

[共用追蹤](assets/engagement.js)使用官網 GA4 評估 ID `G-E85LBBXENY`。`source` 是頁面內的操作位置，`campaign_source` 是活動來源。`source_page` 不帶查詢參數與頁面片段。UTM 用活動代碼，不放顧客識別資訊。

| 看哪一步 | 事件 | 怎麼解讀 |
| --- | --- | --- |
| 看產品及方案 | `page_view`、`view_product`、`view_pricing`、`select_plan` | 瀏覽、選擇，不等於已訂閱 |
| 操作展示 | `click_demo`、`start_demo`、`complete_demo` | 區分切換展示與實際完成體驗 |
| 做免費健檢 | `start_audit`、`complete_audit`、`download_report` | 下載事件表示啟動下載，無法證明已存檔 |
| 諮詢與試用 | `click_lulu`、`click_line`、`request_trial` | 試用點出 LINE 會同時計入後兩項，不能相加 |
| 實際業務結果 | `sign_up`、`start_trial`、`generate_lead`、`begin_checkout`、`purchase` | 只預留事件介面。須由負責系統確認結果，不能從點擊推算 |

[LINE 諮詢](assets/consult.js)使用 `@622mpcjb`。預填失敗時可複製草稿再開[官方短連結](https://lin.ee/DGhde7E)。官網客服入口和 lurebot 的私人群組功能分開。直接掃碼到 LINE 的流量不經過官網，不會觸發官網的 `click_line`。

## 保留的改版決策

| 來源 | 決定與原因 |
| --- | --- |
| [品牌圖示](https://github.com/jason121380/lure/commit/d88d64496618c56abede372c177a268e5591b9df) | meimate 三端只留置中小寫 m，靠底色辨識。設計師粉底、顧客白底、門市黑底。 |
| [產品視覺](https://github.com/jason121380/lure/commit/a13cf0043a455f4cf5cafac81e258c86599c1ca0) · [品牌去背](https://github.com/jason121380/lure/commit/aa0fb701232878fe562fa3f69922b1036c551d15) | 移除情境照。優先展示真實介面搭配虛構資料，其他位置用扁平動畫或留白。 |
| [依身分選購](https://github.com/jason121380/lure/commit/13ab7931c6c188d2840096fc3c55395613374912) · [方案調整](https://github.com/jason121380/lure/commit/69978ec4a63fde527675f4cb2df11c0ab7bee1eb) · [廣告方案](https://github.com/jason121380/lure/commit/63a29c20bc0a0b638f57d232fe60eb9bc0d09426) | 現行三個推薦方案取代早期整合構想。保留單訂比較與企業洽詢。 |
| [觸控品牌牆](https://github.com/jason121380/lure/commit/a094dd1b77b85207a6f058ef127180187623fc8b) · [店家視角標題](https://github.com/jason121380/lure/commit/d25dd28d3b6d705c237df7a2f99f8b08074f3da7) | 手機可手動滑動，兩排反向移動。`2027` 的合作品牌標題改從店家挑選夥伴切入。核對實際分支再引用。 |
| [既有網址](https://github.com/jason121380/lure/commit/395176863b99755c551b6e7b5590d5162f8f3a17) | 保留正式網域、舊目錄與舊方案轉址，避免舊連結失效。 |

## 待確認

- 商務團隊核准正式售價、額度、超額費、試用天數與合約條件。部分 Enterprise 下限與 Business 上限重疊，不能據此自行升級客戶。lurebiz 頁面列出試用預設值，實際額度仍依開通設定。
- 更新首頁的客戶數、店家數、廣告帳戶數及廣告投資報酬率前，核對統計期間、定義及授權。案例沒有成效證據時，只寫可公開的合作內容。
- 以部署紀錄、實際頁面、GA4 和 Search Console 分別驗證正式版本、收件和搜尋收錄。程式碼只能說明預期行為。
