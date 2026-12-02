import Image from "next/image";
import type { ClientData } from "@/content/data";

function Row({ items, reverse, dur }: { items: ClientData[]; reverse?: boolean; dur: string }) {
  const render = (dup: boolean) =>
    items.map((c) => (
      <li key={`${dup ? "d" : "o"}-${c.name}`} className={`shrink-0 px-6 md:px-10 ${dup ? "marquee-dup" : ""}`} aria-hidden={dup || undefined}>
        <Image
          src={encodeURI(c.logo)}
          alt={dup ? "" : `${c.name} 品牌標誌`}
          width={768}
          height={432}
          sizes="200px"
          className="h-20 w-auto opacity-60 grayscale transition-[opacity,filter] duration-500 hover:opacity-100 hover:grayscale-0 md:h-24"
        />
      </li>
    ));
  return (
    <div className={`marquee overflow-hidden ${reverse ? "marquee-reverse" : ""}`}>
      <ul className="marquee-track" style={{ ["--dur" as string]: dur }}>
        {render(false)}
        {render(true)}
      </ul>
    </div>
  );
}

export function ClientMarquee({ clients }: { clients: ClientData[] }) {
  const half = Math.ceil(clients.length / 2);
  return (
    <section className="py-20 md:py-28" aria-labelledby="clients-title">
      <div className="shell flex flex-wrap items-end justify-between gap-4">
        <h2 id="clients-title" className="t-h2" data-reveal="mask">
          與 LURE 合作的美業品牌
        </h2>
        <p className="text-stone">{clients.length} 個品牌，從個人工作室到多店沙龍。</p>
      </div>
      <div className="mt-12 space-y-2 [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
        <Row items={clients.slice(0, half)} dur="70s" />
        <Row items={clients.slice(half)} dur="80s" reverse />
      </div>
    </section>
  );
}
