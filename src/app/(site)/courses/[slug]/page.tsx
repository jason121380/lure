import { DetailView, detailMetadata, detailParams } from "@/components/stone/KindViews";

export const revalidate = 300;
export const dynamicParams = true;

export function generateStaticParams() {
  return detailParams("course");
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return detailMetadata("course", (await params).slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <DetailView kind="course" slug={(await params).slug} />;
}
