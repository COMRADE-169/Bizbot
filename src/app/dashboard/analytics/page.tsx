import type { Metadata } from "next";

import { AnalyticsView } from "@/components/dashboard/analytics-view";

export const metadata: Metadata = {
  title: "Analytics — BizBot",
};

export default function AnalyticsPage() {
  return <AnalyticsView />;
}
