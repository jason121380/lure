import { OverviewPage, overviewMetadata } from "@/components/sections/KindPages";

export const revalidate = 300;
export const metadata = overviewMetadata("tool");

export default function Page() {
  return <OverviewPage kind="tool" />;
}
