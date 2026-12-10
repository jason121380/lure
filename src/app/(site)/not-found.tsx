import Link from "next/link";
import { kindMeta } from "@/content/data";
import { pillars } from "@/content/pillars";

export default function NotFound() {
  return (
    <section className="border-b border-line">
      <div className="g12 gap-y-10 py-[clamp(64px,14vh,160px)]">
        <p className="idx col-span-12 min-[861px]:col-span-2 min-[861px]:pt-4">
          <span className="dot" aria-hidden />
          <span className="num">404</span>
        </p>
        <h1 className="t-page stair col-span-12 min-[861px]:col-span-7" aria-label="這一頁不在結構裡 從下面的入口重新開始">
          <span>
            <em>這一頁</em>
          </span>
          <span>
            <em>不在結構裡</em>
          </span>
        </h1>
        <div className="col-span-12 min-[861px]:col-span-3 min-[861px]:self-end">
          <span className="bronze-rule" aria-hidden />
          <p className="mt-4 text-[15px] leading-[2] text-stone">從下面的入口重新開始</p>
        </div>
        <ul className="link-rows col-span-12 min-[861px]:col-span-10 min-[861px]:col-start-2">
          <li>
            <Link href="/" className="link-row">
              <span className="num text-[16px] text-stone">00</span>
              <span className="f-serif text-[20px] tracking-[0.08em]">首頁</span>
              <span className="ar" aria-hidden>
                →
              </span>
            </Link>
          </li>
          {pillars.map((pl) => (
            <li key={pl.kind}>
              <Link href={kindMeta[pl.kind].base} className="link-row">
                <span className="num text-[16px] text-stone">{pl.n}</span>
                <span className="f-serif text-[20px] tracking-[0.08em]">{pl.title}</span>
                <span className="ar" aria-hidden>
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
