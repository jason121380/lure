/**
 * LURE 官方高解析向量字標（直接採用 public/images/logo.svg 原廠幾何路徑），
 * 4K 與 Retina 螢幕任意縮放皆銳利無失真，不產生額外圖片網路請求。
 */
export function Logo({ light = false, className = "h-6 w-auto" }: { light?: boolean; className?: string }) {
  return (
    <svg
      viewBox="137 181 276 108"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="LURE 吸引力"
      className={className}
    >
      <g fill={light ? "var(--color-on-dark)" : "var(--color-ink)"}>
        <path d="M151.2,272.6v-90.8h-14.1v104h58v-13.2h-43.9,0Z" />
        <path d="M309.8,249.9c17.9-2.8,28.4-17.1,28.4-34s-16.9-34.1-40.3-34.1h-30v66.6c0,17.2-7.9,27.4-23.6,27.4s-24-10.3-24-27.4v-66.6h-14.1v66.6c0,24.9,14.3,39.7,38.1,39.7s37.7-14.7,37.7-39.7v-53.6h12.7c19.5,0,29.4,6.4,29.4,21.2s-11.4,24.6-31.9,24.4l-4.4,5.9,38.7,39.4h18.9l-35.7-36v.2h0Z" />
        <path d="M412.9,195.1v-13.2h-56.9v104h56.9v-13.2h-42.8v-33.2h39v-13h-39v-31.3h42.8Z" />
      </g>
    </svg>
  );
}
