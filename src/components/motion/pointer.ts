/**
 * 全站共用的指標狀態（滑鼠、觸控、陀螺儀都寫進這裡）。
 * tx/ty：目標位置（視窗比例 0–1），由 engine 的輸入來源更新。
 * LightBand 等元件自行用 lerp 追這個目標，不必互相引用。
 */
export const pointer = {
  tx: 0.5,
  ty: 0.5,
  /** 最後一次輸入來源；"none" 表示還沒有互動，各效果維持預設位置 */
  source: "none" as "none" | "mouse" | "touch" | "gyro",
};
