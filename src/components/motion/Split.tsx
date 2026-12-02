/**
 * 首屏標題的逐字揭露（伺服器端就切好字，CSS 動畫，不必等 JS）。
 * 只動 transform／filter、不動 opacity：字從第一幀就畫出來，不拖慢 LCP。
 * 英數字連在一起不斷行（LURE、AI 不會被拆到兩行）。
 * 外層請放 aria-label 給讀屏軟體，逐字的 span 都是 aria-hidden 的裝飾。
 */
const TOKEN = /[A-Za-z0-9][A-Za-z0-9.'’-]*|\s+|./gu;

export function Split({ text, from = 0 }: { text: string; from?: number }) {
  let i = from;
  const out: React.ReactNode[] = [];
  for (const tok of text.match(TOKEN) ?? []) {
    if (/^\s+$/.test(tok)) {
      out.push(tok);
      continue;
    }
    const chars = [...tok].map((ch) => (
      <span key={i} className="ch" style={{ ["--i" as string]: i++ }}>
        {ch}
      </span>
    ));
    out.push(
      chars.length > 1 ? (
        <span key={`w${i}`} className="whitespace-nowrap">
          {chars}
        </span>
      ) : (
        chars
      ),
    );
  }
  return <>{out}</>;
}

/** 字數（給後面的元素接續 delay 用） */
export const splitLength = (text: string) => [...text.replace(/\s+/g, "")].length;
