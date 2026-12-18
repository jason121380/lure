// Flex 組件：逐行移植自 /workspace/lure-2027/line-oa/interactive-v2/build-flex.mjs，
// 讓動態畫面（店型卡、工具功能卡、健檢結果卡、需求摘要卡…）與設計稿 flex/*.json 結構一致。

export const COL = {
  bg: "#FAFAF9", ink: "#101010", body: "#626262", sub: "#757575", line: "#E8E8E6", soft: "#F4F4F2",
  orange: "#FF640E", white: "#FFFFFF",
  lurechat: "#3168DF", lurebot: "#0A9E83", lurebiz: "#8254DE", luredash: "#F76210", meimate: "#FF6B75",
} as const;

export const OG = (n: string) => "https://www.lure.com.tw/assets/og/" + n + ".png";
export const SITE = (p: string, c: string) =>
  "https://www.lure.com.tw/" + p + "?utm_source=line&utm_medium=social&utm_campaign=" + c;

export type Msg = Record<string, any>;

export const pb = (label: string, data: string, displayText?: string) =>
  ({ type: "postback", label, data, ...(displayText ? { displayText } : {}) });
export const uri = (label: string, u: string) => ({ type: "uri", label, uri: u });

export function hero(url: string, ratio = "1.91:1") {
  return { type: "image", url, size: "full", aspectRatio: ratio, aspectMode: "cover" };
}
export function btn(action: any, primary = false, color?: string) {
  return { type: "button", style: primary ? "primary" : "secondary", height: "sm", action, ...(primary ? { color: color || COL.ink } : {}) };
}

export function bubble({ image, ratio, kicker, kickerColor, title, lines = [], accent, buttons = [], size = "kilo", footerNote }: {
  image?: string; ratio?: string; kicker?: string; kickerColor?: string; title: string; lines?: any[];
  accent?: string; buttons?: any[]; size?: string; footerNote?: string;
}) {
  const body: any[] = [];
  if (kicker) body.push({ type: "text", text: kicker, size: "xs", color: kickerColor || COL.orange, weight: "bold" });
  body.push({ type: "text", text: title, weight: "bold", size: "lg", color: COL.ink, wrap: true, margin: kicker ? "sm" : "none" });
  for (const l of lines) {
    if (typeof l === "string") body.push({ type: "text", text: l, size: "sm", color: COL.body, wrap: true, margin: "md" });
    else body.push(l);
  }
  const b: any = {
    type: "bubble", size,
    ...(image ? { hero: hero(image, ratio) } : {}),
    body: { type: "box", layout: "vertical", backgroundColor: COL.white, paddingAll: "18px", contents: body },
  };
  if (accent) b.body.contents.unshift(
    { type: "box", layout: "vertical", contents: [], height: "3px", width: "36px", backgroundColor: accent, margin: "none" },
    { type: "box", layout: "vertical", contents: [], height: "10px" },
  );
  if (buttons.length) {
    b.footer = { type: "box", layout: "vertical", spacing: "sm", backgroundColor: COL.white, paddingAll: "14px", paddingTop: "4px", contents: buttons };
  }
  if (footerNote) b.footer.contents.push({ type: "text", text: footerNote, size: "xxs", color: COL.sub, align: "center", margin: "sm", wrap: true });
  return b;
}

export const kv = (k: string, v: string) => ({ type: "box", layout: "horizontal", margin: "sm", contents: [
  { type: "text", text: k, size: "sm", color: COL.sub, flex: 3 },
  { type: "text", text: v, size: "sm", color: COL.ink, flex: 5, wrap: true, weight: "bold" },
] });

export const flex = (altText: string, contents: any, quickReply?: any): Msg =>
  ({ type: "flex", altText, contents, ...(quickReply ? { quickReply } : {}) });
export const text = (t: string, quickReply?: any): Msg => ({ type: "text", text: t, ...(quickReply ? { quickReply } : {}) });
export const carousel = (bubbles: any[]) => ({ type: "carousel", contents: bubbles });

export function navQR(nav: { back: string; restart: string; menu: string; human: string }, extra: [string, string][] = []) {
  return { items: [
    ...extra.map(([label, data]) => ({ type: "action", action: pb(label, data, label) })),
    { type: "action", action: pb(nav.back, "v=2&act=back") },
    { type: "action", action: pb(nav.restart, "v=2&act=restart") },
    { type: "action", action: pb(nav.menu, "v=2&act=menu") },
    { type: "action", action: pb(nav.human, "v=2&act=human", nav.human) },
  ] };
}

export const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));
