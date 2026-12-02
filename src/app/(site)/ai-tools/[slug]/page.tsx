import { DetailPage, detailMetadata, detailParams } from "@/components/sections/KindPages";

export const revalidate = 300;
export const dynamicParams = true;

export function generateStaticParams() {
  return detailParams("tool");
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return detailMetadata("tool", (await params).slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <DetailPage kind="tool" slug={(await params).slug} />;
}
