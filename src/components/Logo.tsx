import Image from "next/image";

export function Logo({ light = false, className = "" }: { light?: boolean; className?: string }) {
  return light ? (
    <Image src="/images/logo2.webp" alt="LURE 吸引力" width={351} height={146} sizes="96px" className={className} />
  ) : (
    <Image src="/images/logo.webp" alt="LURE 吸引力" width={561} height={244} sizes="(min-width: 768px) 80px, 68px" className={className} priority />
  );
}
