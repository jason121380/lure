import { OverviewPage, overviewMetadata } from "@/components/sections/KindPages";

export const revalidate = 300;
export const metadata = overviewMetadata("service");

export default function Page() {
  return <OverviewPage kind="service" />;
}
