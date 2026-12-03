/**
 * 大而柔和的建築光暈背景（無線條感、無小顆尖銳泡泡、無 filter: blur）
 * 以 12 段高斯衰減 radial-gradient 達成極致柔和擴散，純白底維持明亮乾淨，
 * 光暈落於視覺側翼與地平線，讓粗體橘色大標與黑白內容層次分明。
 */
type Bloom = {
  l: string;
  t: string;
  vw: number;
  max: number;
  depth: number;
  dur: number;
  o: number;
  fx: number;
  fy: number;
};

const HERO: Bloom[] = [
  { l: "48%", t: "-36%", vw: 92, max: 1320, depth: 28, dur: 28, o: 0.32, fx: -52, fy: 36 },
  { l: "56%", t: "24%", vw: 78, max: 1120, depth: -22, dur: 32, o: 0.24, fx: 44, fy: -42 },
  { l: "-44%", t: "58%", vw: 72, max: 980, depth: 18, dur: 26, o: 0.16, fx: 38, fy: -32 },
];

const DARK: Bloom[] = [
  { l: "46%", t: "-24%", vw: 86, max: 1160, depth: 20, dur: 30, o: 0.28, fx: -40, fy: 32 },
  { l: "-34%", t: "48%", vw: 74, max: 960, depth: -18, dur: 34, o: 0.18, fx: 36, fy: -28 },
];

const AMBIENT: Bloom[] = [
  { l: "62%", t: "-38%", vw: 82, max: 1180, depth: 18, dur: 36, o: 0.12, fx: -40, fy: 32 },
];

export function Bubbles({ variant }: { variant: "hero" | "dark" | "ambient" }) {
  const list = variant === "hero" ? HERO : variant === "dark" ? DARK : AMBIENT;
  const stageClass =
    variant === "dark"
      ? "glow-stage glow-stage-dark"
      : variant === "ambient"
        ? "glow-stage !fixed !-z-10"
        : "glow-stage";

  return (
    <div aria-hidden="true" className={stageClass} data-glow-stage={variant}>
      {list.map((g, i) => (
        <span
          key={i}
          className="glow-bloom"
          data-bloom={variant}
          data-depth={g.depth}
          style={{
            left: g.l,
            top: g.t,
            width: `min(${g.vw}vw, ${g.max}px)`,
            ["--o" as string]: g.o,
            ["--dur" as string]: `${g.dur}s`,
            ["--delay" as string]: `${-(i * 6.4).toFixed(1)}s`,
            ["--fx" as string]: `${g.fx}px`,
            ["--fy" as string]: `${g.fy}px`,
          }}
        >
          <i />
        </span>
      ))}
    </div>
  );
}
