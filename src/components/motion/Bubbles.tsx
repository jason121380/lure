/**
 * 泡泡光暈背景（取代 Orrery 條狀光帶與 Aurora）。
 * 純 HTML／CSS：SSR 就畫好，不擋 LCP。漂浮與呼吸是 CSS 動畫（只在 html.motion 時），
 * 滑鼠輕推、手指／陀螺儀跟隨與景深由 engine 寫 translate。
 *
 * - variant="hero"：首頁主視覺，泡泡多、比較飽和；避開中間的文字區
 * - variant="ambient"：全站固定在畫面邊緣的少量淡光暈，背景仍以白為主
 */
type B = {
  k: "glow" | "ball";
  l: string;
  t: string;
  s: string;
  depth: number;
  dur: number;
  o: number;
  fx?: number;
  fy?: number;
  blur?: number;
  mobile?: false;
  desktop?: false;
};

const HERO: B[] = [
  { k: "glow", l: "-14%", t: "-10%", s: "min(64vw, 720px)", depth: -30, dur: 16, o: 0.6, fx: 30, fy: -20 },
  { k: "glow", l: "66%", t: "26%", s: "min(58vw, 640px)", depth: 40, dur: 19, o: 0.55, fx: -26, fy: -34 },
  { k: "glow", l: "-6%", t: "66%", s: "min(40vw, 420px)", depth: 24, dur: 14, o: 0.35, fx: 18, fy: -18, mobile: false },
  { k: "ball", l: "9%", t: "54%", s: "clamp(84px, 11vw, 176px)", depth: -70, dur: 9, o: 0.9, fx: 16, fy: -30, blur: 2, mobile: false },
  { k: "ball", l: "80%", t: "10%", s: "clamp(64px, 8.5vw, 136px)", depth: 60, dur: 11, o: 0.85, fx: -14, fy: -24, blur: 3 },
  { k: "ball", l: "74%", t: "68%", s: "clamp(40px, 5vw, 84px)", depth: -110, dur: 7.5, o: 0.9, fx: 10, fy: -20, mobile: false },
  { k: "ball", l: "6%", t: "70%", s: "48px", depth: -60, dur: 9, o: 0.85, fx: 10, fy: -18, desktop: false },
  { k: "ball", l: "20%", t: "16%", s: "clamp(26px, 3.2vw, 54px)", depth: 90, dur: 8, o: 0.8, fx: -8, fy: -16 },
  { k: "ball", l: "47%", t: "86%", s: "clamp(48px, 5.5vw, 92px)", depth: -50, dur: 10, o: 0.7, fx: 12, fy: -22, blur: 6, mobile: false },
  { k: "ball", l: "90%", t: "46%", s: "clamp(22px, 2.4vw, 40px)", depth: 120, dur: 6.5, o: 0.75, fx: -6, fy: -14, mobile: false },
  { k: "ball", l: "33%", t: "4%", s: "clamp(18px, 2vw, 34px)", depth: -90, dur: 7, o: 0.6, fx: 8, fy: -12, blur: 4, mobile: false },
];

const AMBIENT: B[] = [
  { k: "glow", l: "-22%", t: "-18%", s: "min(72vw, 760px)", depth: -24, dur: 22, o: 0.2, fx: 30, fy: 24 },
  { k: "glow", l: "80%", t: "60%", s: "min(62vw, 640px)", depth: 30, dur: 26, o: 0.18, fx: -30, fy: -24 },
  { k: "ball", l: "93%", t: "16%", s: "clamp(36px, 4.5vw, 80px)", depth: 70, dur: 12, o: 0.45, fx: -10, fy: -22, blur: 3 },
  { k: "ball", l: "3%", t: "80%", s: "clamp(26px, 3.2vw, 56px)", depth: -60, dur: 10, o: 0.4, fx: 10, fy: -18 },
];

export function Bubbles({ variant }: { variant: "hero" | "ambient" }) {
  const list = variant === "hero" ? HERO : AMBIENT;
  return (
    <div aria-hidden="true" className={`bubbles ${variant === "ambient" ? "bubbles-fixed" : ""}`} data-bubbles={variant}>
      {list.map((b, i) => (
        <i
          key={i}
          className={`bubble bubble-${b.k} ${b.mobile === false ? "hidden md:block" : b.desktop === false ? "md:hidden" : ""}`}
          data-bubble={variant === "ambient" ? "fixed" : ""}
          data-depth={b.depth}
          data-blur={b.blur ? "" : undefined}
          style={{
            left: b.l,
            top: b.t,
            width: b.s,
            ["--o" as string]: b.o,
            ["--dur" as string]: `${b.dur}s`,
            ["--delay" as string]: `${-(i * 1.7).toFixed(1)}s`,
            ["--fx" as string]: `${b.fx ?? 12}px`,
            ["--fy" as string]: `${b.fy ?? -20}px`,
            ["--blur" as string]: `${b.blur ?? 0}px`,
          }}
        >
          <b />
        </i>
      ))}
    </div>
  );
}
