import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { MotionBoot } from "@/components/motion/MotionBoot";
import { getContent } from "@/lib/content";
import { localBusinessLd, organizationLd, websiteLd } from "@/lib/jsonld";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const content = await getContent();
  return (
    <>
      <JsonLd data={organizationLd(content.brand)} />
      <JsonLd data={websiteLd()} />
      <JsonLd data={localBusinessLd(content.brand)} />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        跳到主要內容
      </a>
      {content.announcements[0] && <AnnouncementBar {...content.announcements[0]} />}
      <Header lineUrl={content.brand.lineUrl} />
      <main id="main">{children}</main>
      <Footer content={content} />
      <MotionBoot />
    </>
  );
}
