/**
 * 課程主題插圖（自製 SVG）：黑灰線條＋橘色重點，和圖示同一套風格。沒有人臉、沒有照片。
 * 固定 viewBox＋寬高比，不會造成版面位移。
 */
const INK = "#111111";
const GRAY = "#d4d4d4";
const LURE = "#ff6b2c";

function Marketing() {
  return (
    <>
      <circle cx="62" cy="52" r="34" fill="none" stroke={GRAY} strokeWidth="1.5" />
      <circle cx="62" cy="52" r="22" fill="none" stroke={INK} strokeWidth="1.5" />
      <circle cx="62" cy="52" r="9" fill={LURE} />
      <path d="M118 18 L66 50" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M118 18 l-9 1 m9 -1 l-2 9" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
      <rect x="112" y="64" width="8" height="18" rx="2" fill={GRAY} />
      <rect x="124" y="56" width="8" height="26" rx="2" fill={GRAY} />
      <rect x="136" y="44" width="8" height="38" rx="2" fill={LURE} />
    </>
  );
}
function Instagram() {
  const cells = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  return (
    <>
      <rect x="54" y="8" width="52" height="86" rx="10" fill="none" stroke={INK} strokeWidth="1.5" />
      {cells.map((i) => (
        <rect key={i} x={60 + (i % 3) * 14} y={26 + Math.floor(i / 3) * 14} width="12" height="12" rx="2" fill={i === 4 ? LURE : GRAY} />
      ))}
      <circle cx="68" cy="17" r="4" fill="none" stroke={INK} strokeWidth="1.2" />
      <path d="M128 40c-4-6-13-3-11 4 1 4 11 11 11 11s10-7 11-11c2-7-7-10-11-4z" fill={LURE} />
      <path d="M22 70h20M22 78h14" stroke={GRAY} strokeWidth="3" strokeLinecap="round" />
    </>
  );
}
function Photography() {
  return (
    <>
      <rect x="40" y="30" width="80" height="54" rx="10" fill="none" stroke={INK} strokeWidth="1.5" />
      <path d="M62 30l6-10h24l6 10" fill="none" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="80" cy="57" r="17" fill="none" stroke={INK} strokeWidth="1.5" />
      <circle cx="80" cy="57" r="9" fill={LURE} />
      <circle cx="108" cy="40" r="2.5" fill={INK} />
      <path d="M136 22l8-6M140 34h10M136 46l8 6" stroke={LURE} strokeWidth="2" strokeLinecap="round" />
      <path d="M14 84h20" stroke={GRAY} strokeWidth="3" strokeLinecap="round" />
    </>
  );
}
function Ai() {
  return (
    <>
      <path d="M30 22h70a10 10 0 0 1 10 10v28a10 10 0 0 1-10 10H58l-16 12V70H30a10 10 0 0 1-10-10V32a10 10 0 0 1 10-10z" fill="none" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M34 38h52M34 48h40M34 58h28" stroke={GRAY} strokeWidth="3" strokeLinecap="round" />
      <path d="M128 26l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill={LURE} />
      <path d="M142 62l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill={INK} />
    </>
  );
}

const ART: Record<string, { el: () => React.ReactElement; label: string }> = {
  marketing: { el: Marketing, label: "行銷觀念課插圖 靶心與成長長條圖" },
  instagram: { el: Instagram, label: "IG 經營課插圖 手機裡的九宮格版面" },
  photography: { el: Photography, label: "拍攝攝影課插圖 相機與打光" },
  ai: { el: Ai, label: "AI 應用課插圖 對話框與 AI 星芒" },
};

export function CourseArt({ slug, className = "" }: { slug: string; className?: string }) {
  const a = ART[slug];
  if (!a) return null;
  const El = a.el;
  return (
    <div className={`relative overflow-hidden rounded-[20px] bg-chip ${className}`}>
      <svg viewBox="0 0 160 100" width="160" height="100" role="img" aria-label={a.label} className="block h-auto w-full">
        <El />
      </svg>
    </div>
  );
}
