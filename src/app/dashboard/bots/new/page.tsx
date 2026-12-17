import type { Metadata } from "next";

import { NewBotView } from "@/components/dashboard/new-bot-view";

export const metadata: Metadata = {
  title: "Create Bot — BizBot",
};

export default function NewBotPage() {
  return <NewBotView />;
}
