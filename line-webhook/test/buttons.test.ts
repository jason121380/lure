// LINE 只把按鈕的 data 送給 bot；對話紀錄要顯示顧客實際看到的字，才能分析顧客走過的路徑。
import { describe, expect, test } from "bun:test";
import { buttonRecord, learnButtons } from "../src/buttons";

describe("按鈕在對話紀錄裡的字", () => {
  test("設計稿裡有 displayText 的按鈕：照顧客在 LINE 聊天室看到的字記下，不加［按鈕］", () => {
    expect(buttonRecord("v=2&act=audit&tab=home&src=welcome")).toBe("免費健檢");
    expect(buttonRecord("v=2&act=human")).toBe("找真人");
  });

  test("bot 實際送出的按鈕：送出後再被按，記下按鈕上的字", () => {
    learnButtons([{ type: "flex", contents: { footer: { contents: [{ type: "button", action: { type: "postback", label: "下一題", data: "v=2&act=audit_next&tool=chat" } }] } } }]);
    expect(buttonRecord("v=2&act=audit_next&tool=chat")).toBe("［按鈕］下一題");
  });

  test("圖文選單的分頁和按鈕：程式裡沒有字，也要記成人看得懂的話，不是 tab、chat 這種代碼", () => {
    expect(buttonRecord("v=1&act=tab&tab=tools")).toBe("［按鈕］切換到「工具」分頁");
    expect(buttonRecord("v=1&act=chat&tab=tools")).toBe("［按鈕］lurechat");
    expect(buttonRecord("v=1&act=tab&tab=tools")).not.toContain("tab");
  });
});
