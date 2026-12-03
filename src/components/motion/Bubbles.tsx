/**
 * 大光暈背景（取代條狀光帶、Aurora 與小泡泡球）。
 * 3–5 團超大（螢幕 50–120% 寬）的柔邊橘色光暈：沒有邊緣、沒有高光，透明度低。
 * 全用 radial-gradient 多段漸淡做出極度模糊的樣子，不用 filter: blur（省效能）。
 * 純 HTML／CSS：SSR 就畫好，不擋 LCP。漂移與呼吸是 CSS 動畫（只在 html.motion 時），
 * 桌機輕微跟著滑鼠、手機跟著手指／陀螺儀，由 engine 寫 translate。
 *
 * - variant="hero"：首頁主視覺 4 團，避開正中央，讓橘色大標維持清楚
 * - variant="ambient"：全站固定在畫面邊緣的 3 團，更淡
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
  { l: "60%", t: "70%", vw: 60, max: 900, depth: -40, dur: 22, o: 0.35, fx: -40, fy: -40, tone: "deep" },
];

const AMBIENT: Glow[] = [
  { l: "-50%", t: "-40%", vw: 120, max: 1600, depth: -24, dur: 34, o: 0.22, fx: 60, fy: 50, tone: "deep" },
  { l: "60%", t: "45%", vw: 100, max: 1400, depth: 30, dur: 38, o: 0.2, fx: -60, fy: -50 },
  { l: "10%", t: "85%", vw: 70, max: 1000, depth: -20, dur: 30, o: 0.14, fx: 40, fy: -40, tone: "soft" },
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
