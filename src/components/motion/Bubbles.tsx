/**
 * 大光暈背景（取代條狀光帶、Aurora 與小泡泡球）。
 * 2–3 團超大（螢幕 60–120% 寬）的柔邊橘色光暈：沒有邊緣、沒有高光，透明度低。
 * 全用預先寫好的 radial-gradient 多段漸淡做出極度模糊的樣子，不用 filter: blur／backdrop-filter。
 * 純 HTML／CSS：SSR 就畫好，不擋 LCP。漂移＋呼吸是單一 transform CSS 動畫（只在 html.motion 時，
 * 畫面外或分頁在背景時暫停）。桌機另外輕微跟著滑鼠（engine 寫 translate）；手機不跟隨。
 *
 * - variant="hero"：首頁主視覺 3 團，避開正中央，讓橘色大標維持清楚
 * - variant="ambient"：全站固定在畫面邊緣的 2 團，更淡
 */
type Glow = {
  l: string;
  t: string;
  /** 寬度（螢幕寬的百分比，另有上限） */
  vw: number;
  max: number;
  depth: number;
  dur: number;
  o: number;
  fx: number;
  fy: number;
  /** 偏暖（#FF6B2C）或偏淺（#FF9A5C） */
  tone?: "deep" | "soft";
};

const HERO: Glow[] = [
  { l: "-55%", t: "-35%", vw: 110, max: 1500, depth: -30, dur: 26, o: 0.55, fx: 60, fy: 40, tone: "deep" },
  { l: "55%", t: "10%", vw: 95, max: 1300, depth: 40, dur: 30, o: 0.5, fx: -70, fy: -50 },
  { l: "-35%", t: "55%", vw: 80, max: 1100, depth: 24, dur: 24, o: 0.4, fx: 50, fy: -60, tone: "soft" },
];

const AMBIENT: Glow[] = [
  { l: "-50%", t: "-40%", vw: 120, max: 1600, depth: -24, dur: 34, o: 0.22, fx: 60, fy: 50, tone: "deep" },
  { l: "60%", t: "45%", vw: 100, max: 1400, depth: 30, dur: 38, o: 0.2, fx: -60, fy: -50 },
];

export function Bubbles({ variant }: { variant: "hero" | "ambient" }) {
  const list = variant === "hero" ? HERO : AMBIENT;
  return (
    <div aria-hidden="true" className={`bubbles ${variant === "ambient" ? "bubbles-fixed" : ""}`} data-bubbles={variant}>
      {list.map((g, i) => (
        <i
          key={i}
          className={`bubble bubble-glow ${g.tone === "soft" ? "glow-soft" : g.tone === "deep" ? "glow-deep" : ""}`}
          data-bubble={variant === "ambient" ? "fixed" : ""}
          data-depth={g.depth}
          style={{
            left: g.l,
            top: g.t,
            width: `min(${g.vw}vw, ${g.max}px)`,
            ["--o" as string]: g.o,
            ["--dur" as string]: `${g.dur}s`,
            ["--delay" as string]: `${-(i * 5.3).toFixed(1)}s`,
            ["--fx" as string]: `${g.fx}px`,
            ["--fy" as string]: `${g.fy}px`,
          }}
        >
          <b />
        </i>
      ))}
    </div>
  );
}
