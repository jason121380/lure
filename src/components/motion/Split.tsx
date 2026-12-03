/**
 * 標題逐行遮罩揭露（純 CSS transform、不動 opacity 保護 LCP、無 filter: blur 卡頓）。
 * 外層提供語意標題，每行由 overflow: clip 容器俐落升起。
 */
export function SplitLine({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <span className={`line-mask ${className}`}>
      <span className="line-inner" style={{ ["--d" as string]: `${delay}ms` }}>
        {children}
      </span>
    </span>
  );
}
