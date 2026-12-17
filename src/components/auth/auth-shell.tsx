import Image from "next/image";
import Link from "next/link";

import { PixelBot } from "@/components/landing/pixel-bot";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#070510] px-5 py-8 text-[#f4f1ff]">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
        <Image
          src="/landscape.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="pixelated object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#070510]/78" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070510]/92 via-[#070510]/55 to-[#070510]/95" />
        <div className="scanlines absolute inset-0 opacity-40" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-md flex-col justify-center">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2.5 self-center"
          aria-label="BizBot home"
        >
          <span className="flex size-9 items-center justify-center border-2 border-white/15 bg-[#0d0a1e] pixel-shadow-sm">
            <PixelBot className="size-6" />
          </span>
          <span className="font-pixel text-[14px] tracking-tight text-white">
            BizBot
          </span>
        </Link>

        <div className="border-2 border-white/15 bg-[#0b0818]/95 p-6 pixel-shadow sm:p-8">
          {children}
        </div>

        <p className="mt-6 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-[#8c84a6]">
          Accounts secured by Firebase Authentication
        </p>
      </div>
    </div>
  );
}