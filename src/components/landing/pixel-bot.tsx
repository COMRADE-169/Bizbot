import { cn } from "@/lib/utils";

export function PixelBot({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      shapeRendering="crispEdges"
      className={cn("size-8", className)}
    >
      <rect x="6" y="0" width="4" height="1" fill="#ff8a65" />
      <rect x="7" y="1" width="2" height="1" fill="#0b0818" />
      <rect x="1" y="3" width="14" height="10" fill="#0b0818" />
      <rect x="0" y="6" width="2" height="4" fill="#0b0818" />
      <rect x="14" y="6" width="2" height="4" fill="#0b0818" />
      <rect x="2" y="4" width="12" height="8" fill="#ffd166" />
      <rect x="1" y="6" width="1" height="3" fill="#ffd166" />
      <rect x="15" y="6" width="1" height="3" fill="#ffd166" />
      <rect x="4" y="6" width="3" height="3" fill="#0b0818" />
      <rect x="9" y="6" width="3" height="3" fill="#0b0818" />
      <rect x="4" y="6" width="1" height="1" fill="#8ef0c8" />
      <rect x="9" y="6" width="1" height="1" fill="#8ef0c8" />
      <rect x="6" y="10" width="4" height="1" fill="#0b0818" />
      <rect x="3" y="12" width="2" height="1" fill="#0b0818" />
      <rect x="11" y="12" width="2" height="1" fill="#0b0818" />
    </svg>
  );
}