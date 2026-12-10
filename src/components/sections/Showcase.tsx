/**
 * 首頁動態橫幅與精簡建築數字列：
 * - Marquee：純黑白灰對比字標滾動，無毛邊空心字描邊，離開視窗即暫停。
 * - Stats：瑞士建築極簡細線格線，不堆疊笨重白卡片。
 */
export function Marquee({ items }: { items: string[] }) {
  const row = (hidden?: boolean) => (
    <ul
      className="marquee-row"
      aria-hidden={hidden || undefined}
      aria-label={hidden ? undefined : "LURE 吸引力的服務 工具與課程"}
    >
      {items.map((t) => (
        <li key={t} className="marquee-item">
          {t}
        </li>
      ))}
    </ul>
  );

  return (
    <section className="marquee bg-white" data-marquee>
      <div className="marquee-track">
        {row()}
        {row(true)}
      </div>
    </section>
  );
}

export function Stats({ items }: { items: { n: number; unit: string; label: string }[] }) {
  return (
    <section className="border-y border-line bg-white" aria-label="LURE 吸引力的服務架構">
      <div className="container-x">
        <dl className="grid grid-cols-2 divide-x divide-line md:grid-cols-4">
          {items.map((s, i) => (
            <div
              key={s.label}
              className={`py-7 md:py-9 ${i >= 2 ? "border-t border-line md:border-t-0" : ""} ${
                i % 2 === 0 ? "pr-4 md:px-6 md:first:pl-0" : "pl-5 md:px-6 md:last:pr-0"
              }`}
              data-reveal
              style={{ ["--d" as string]: `${i * 70}ms` }}
            >
              <dt className="text-[13px] font-medium text-muted">{s.label}</dt>
              <dd className="mt-2 flex items-baseline gap-1.5">
                <span
                  className="text-[40px] font-light leading-none tracking-tight text-lure tabular-nums md:text-[52px]"
                  data-count={s.n}
                  data-pad="2"
                >
                  {s.n < 10 ? `0${s.n}` : s.n}
                </span>
                <span className="text-[16px] font-normal text-ink">{s.unit}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
