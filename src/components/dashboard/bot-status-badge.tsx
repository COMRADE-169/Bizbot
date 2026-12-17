import { cn } from "@/lib/utils";
import type { BotStatus } from "@/lib/firebase/types";

const styles: Record<BotStatus, { label: string; className: string }> = {
  draft: {
    label: "Draft",
    className: "border-white/25 text-[#d8d2e9]",
  },
  training: {
    label: "Training",
    className: "border-[#ffd166]/60 text-[#ffd166]",
  },
  ready: {
    label: "Live",
    className: "border-[#8ef0c8]/60 text-[#8ef0c8]",
  },
  paused: {
    label: "Paused",
    className: "border-[#ff8a65]/60 text-[#ff8a65]",
  },
};

export function BotStatusBadge({ status }: { status: BotStatus }) {
  const { label, className } = styles[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 border px-2 py-1 font-mono text-[9px] uppercase tracking-[0.16em]",
        className
      )}
    >
      <span
        className={cn(
          "size-1.5",
          status === "ready"
            ? "animate-blink bg-[#8ef0c8]"
            : status === "training"
              ? "animate-blink bg-[#ffd166]"
              : "bg-current"
        )}
      />
      {label}
    </span>
  );
}