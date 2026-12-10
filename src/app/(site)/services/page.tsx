import { OverviewView, overviewMetadata } from "@/components/stone/KindViews";

export const revalidate = 300;
export const metadata = overviewMetadata("service");

export default function Page() {
  return <OverviewView kind="service" />;
}
