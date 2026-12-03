/**
 * 高解析極簡建築攝影視覺（WebP 1264x848）：
 * 服務與課程各有一張專屬極簡建築攝影，純黑白灰與單一 LURE 橘光色點綴，不疊字、不蓋暗遮罩。
 */
import Image from "next/image";

type Plate = { src: string; alt: string };

const SERVICE_PLATES: Record<string, Plate> = {
  ads: {
    src: "/images/editorial/service-ads.webp",
    alt: "廣告投放視覺 極簡霧面稜鏡折射 LURE 橘色精準光束",
  },
  social: {
    src: "/images/editorial/service-social.webp",
    alt: "社群經營視覺 霧黑陶瓷器皿與純白作品卡片搭配橘色書籤",
  },
  web: {
    src: "/images/editorial/service-web.webp",
    alt: "網站製作視覺 黑白極簡建築模組與精準網格結構",
  },
};

const COURSE_PLATES: Record<string, Plate> = {
  marketing: {
    src: "/images/editorial/course-marketing.webp",
    alt: "行銷觀念課視覺 極簡階梯建築幾何與橘色核心方塊",
  },
  instagram: {
    src: "/images/editorial/course-instagram.webp",
    alt: "IG 經營課視覺 九宮格純白與霧黑作品方塊與自然光影",
  },
  photography: {
    src: "/images/editorial/course-photography.webp",
    alt: "拍攝攝影課視覺 霧黑電影定焦鏡頭與俐落橘色輪廓光",
  },
  ai: {
    src: "/images/editorial/course-ai.webp",
    alt: "AI 應用課視覺 霧面光學圓柱與柔和橘色核心光暈",
  },
};

export function ServiceArt({
  slug,
  className = "",
  sizes = "(min-width: 1024px) 36vw, (min-width: 768px) 50vw, 100vw",
  priority = false,
}: {
  slug: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const plate = SERVICE_PLATES[slug];
  if (!plate) return null;
  return (
    <div className={`relative aspect-[3/2] w-full overflow-hidden rounded-[16px] bg-surface ${className}`}>
      <Image
        src={plate.src}
        alt={plate.alt}
        width={1264}
        height={848}
        sizes={sizes}
        priority={priority}
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
      />
    </div>
  );
}

export function CourseArt({
  slug,
  className = "",
  sizes = "(min-width: 1024px) 44vw, (min-width: 640px) 50vw, 100vw",
  priority = false,
}: {
  slug: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const plate = COURSE_PLATES[slug];
  if (!plate) return null;
  return (
    <div className={`relative aspect-[3/2] w-full overflow-hidden rounded-[16px] bg-surface ${className}`}>
      <Image
        src={plate.src}
        alt={plate.alt}
        width={1264}
        height={848}
        sizes={sizes}
        priority={priority}
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
      />
    </div>
  );
}

export function BrandStudioArt({
  className = "",
  sizes = "(min-width: 1024px) 52vw, 100vw",
}: {
  className?: string;
  sizes?: string;
}) {
  return (
    <div className={`relative aspect-[3/2] w-full overflow-hidden rounded-[20px] bg-surface ${className}`}>
      <Image
        src="/images/editorial/brand-studio.webp"
        alt="LURE 吸引力極簡設計空間 黑白建築光影與橘色雕塑器皿"
        width={1264}
        height={848}
        sizes={sizes}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
