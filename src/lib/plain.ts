/**
 * 全站去標點：可見文字不用標點符號，一律用空白分隔（Jason 第十二點）。
 *
 * 保留（不動）：
 * - 網址、網域、Email
 * - 電話（02-2522-3061）、數字裡的小數點／千分位／時間／日期（4.9、12,400、14:00、2026/12/03）
 * - 英文品牌名裡的連字號（lure-ai、Wi-Fi）
 * - {{待填:…}} 佔位
 * - keepBar 時保留「｜」（只給 h1：PageHead 用它切主標與副標，切完再去掉）
 *
 * 數字之間的範圍符號（09:00–18:00、1~2）改成「至」，其他標點一律換成一個半形空白。
 * 原始碼由 scripts/plain-copy.ts 一次改寫；執行時 getContent() 再過一次，擋住後台手動輸入的標點。
 */

/** 要拿掉的標點（全形與半形）；不含 $ % & + # @ 這類符號 */
const PUNCT = "，。、？！：；「」『』（）《》〈〉【】［］…—–‒―・·•｜|,.?!:;\"'“”‘’()[]／/～~";
const PUNCT_RE = new RegExp(`[${PUNCT.replace(/[\]\\^-]/g, "\\$&")}]`, "g");

const PROTECT: RegExp[] = [
  /\{\{待填:[^}]*\}\}/g,
  /https?:\/\/[^\s，。、）」』]+/g,
  /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g,
  /(?:[A-Za-z0-9-]+\.)+(?:com|tw|app|ai|io|net|org|dev|co)(?:\/[\w\-./]*)?/g,
  /\d+(?:-\d+){2,}/g, // 電話
  /\d+(?:[.,:/]\d+)+/g, // 小數、千分位、時間、日期
  /[A-Za-z0-9]+(?:-[A-Za-z0-9]+)+/g, // 英文連字號
];

const SEP = "\u0001";

export function plain(input: string, opts: { keepBar?: boolean; trim?: boolean } = {}): string {
  if (!input) return input;
  const kept: string[] = [];
  const hold = (m: string) => {
    kept.push(m);
    return `\u0002${kept.length - 1}\u0003`;
  };
  let s = input;
  // 數字範圍：09:00–18:00、1~2 → 至
  s = s.replace(/(\d)\s*[–—~～]\s*(\d)/g, "$1 至 $2");
  for (const re of PROTECT) s = s.replace(re, hold);
  if (opts.keepBar) s = s.replace(/｜/g, hold);
  // 單獨的半形連字號（前後是空白）也是分隔用的
  s = s.replace(/(^|\s)-(?=\s|$)/g, `$1${SEP}`);
  s = s.replace(PUNCT_RE, SEP);
  // 連續的標點／空白收成一個半形空白（不動原本的換行與縮排）
  s = s.replace(new RegExp(`[ \\u3000]*${SEP}[${SEP} \\u3000]*`, "g"), " ");
  s = s.replace(/\u0002(\d+)\u0003/g, (_, i) => kept[Number(i)]);
  return opts.trim === false ? s : s.trim();
}

/** 字串裡還有沒有要拿掉的標點（扣掉保留項目），給檢查腳本用 */
export function leftoverPunct(text: string): string[] {
  let s = text;
  for (const re of PROTECT) s = s.replace(re, " ");
  s = s.replace(/(\d)\s*[–—~～]\s*(\d)/g, "$1 $2");
  return s.match(PUNCT_RE) ?? [];
}
