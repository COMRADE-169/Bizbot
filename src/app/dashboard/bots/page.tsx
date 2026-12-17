import type { Metadata } from "next";

import { BotsView } from "@/components/dashboard/bots-view";

export const metadata: Metadata = {
  title: "My Bots — BizBot",
};

export default function BotsPage() {
  return <BotsView />;
}
