/**
 * 首頁的跑馬燈與數字。
 * - Marquee：CSS 無縫輪播（複製一份 aria-hidden），engine 會依捲動速度加速／反向
 * - Stats：伺服器端先輸出最終數字（無 JS、reduce-motion 都正確），進畫面時 engine 從 0 跑上來
 */
export function Marquee({ items }: { items: string[] }) {
  const row = (hidden?: boolean) => (
    <ul className="marquee-row" aria-hidden={hidden || undefined} aria-label={hidden ? undefined : "LURE 吸引力的服務 工具與課程"}>
      {items.map((t) => (
        <li key={t} className="marquee-item">
          {t}
        </li>
      ))}
    </ul>
  );
  return (
    <section className="marquee relative pb-14 md:pb-20" data-marquee>
      <div className="marquee-track">
        {row()}
        {row(true)}
      </div>
    </section>
  );
}

export function Stats({ items }: { items: { n: number; unit: string; label: string }[] }) {
  return (
    <section className="container-x pb-20 md:pb-32" aria-label="LURE 吸引力的服務規模">
      <dl className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
        {items.map((s, i) => (
          <div key={s.label} className="card px-6 py-7 md:px-8 md:py-9" data-reveal="scale" data-spotlight data-tilt style={{ ["--d" as string]: `${i * 90}ms` }}>
            <dt className="relative text-[14px] text-muted">{s.label}</dt>
            <dd className="relative mt-2 flex items-baseline gap-1">
              <span className="text-flow text-[52px] font-bold leading-none tracking-tight tabular-nums md:text-[64px]" data-count={s.n}>
                {s.n}
              </span>
              <span className="text-lg font-medium text-body">{s.unit}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
