import Image from "next/image";
import Link from "next/link";
import type { HomeCopy } from "@/content/data";

export function BrandIntro({ home }: { home: HomeCopy }) {
  return (
    <section className="shell grid gap-12 pb-20 pt-32 md:grid-cols-12 md:pb-32 md:pt-44" aria-labelledby="about-title">
      <div className="md:col-span-5">
        <h2 id="about-title" className="t-h2" data-reveal="lines">
          <span className="line"><span>LURE 吸引力</span></span>
          <span className="line text-stone" style={{ ["--i" as string]: 1 }}><span>不追著客人跑，</span></span>
          <span className="line text-stone" style={{ ["--i" as string]: 2 }}><span>讓客人自己走進來。</span></span>
        </h2>
        <div className="relative mt-12 hidden md:block" data-reveal style={{ ["--d" as string]: "150ms" }}>
          <Image
            src="/images/badge.webp"
            alt="LURE 吸引力 Meta Business Partner 與 Google Partner 官方認證標章"
            width={1957}
            height={666}
            sizes="(min-width: 1360px) 520px, 40vw"
            className="w-full max-w-[30rem] rounded-card border border-hairline bg-paper shadow-float"
          />
        </div>
      </div>
      <div className="md:col-span-6 md:col-start-7 md:pt-24">
        <div className="prose-zh t-lead text-stone">
          {home.brandStory.map((p, i) => (
            <p key={i} data-reveal style={{ ["--d" as string]: `${i * 90}ms` }}>
              {p}
            </p>
          ))}
        </div>
        <Image
          src="/images/badge.webp"
          alt=""
          width={1957}
          height={666}
          sizes="90vw"
          className="mt-10 w-full rounded-card border border-hairline shadow-float md:hidden"
        />
        <Link href="/about" className="link-u mt-10 inline-block text-[15px] font-medium">
          認識 LURE 吸引力
        </Link>
      </div>
    </section>
  );
}
