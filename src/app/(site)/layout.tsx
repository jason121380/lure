import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/stone/Reveal";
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
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        跳到主要內容
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer content={content} />
      <Reveal />
    </>
  );
}
