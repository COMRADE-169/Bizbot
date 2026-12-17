"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";

import { PixelBot } from "@/components/landing/pixel-bot";
import { useAuth } from "@/components/providers/auth-provider";

const links = [
  { href: "#features", label: "Features" },
  { href: "#pricing", label: "Pricing" },
];

function focusPrompt() {
  const el = document.getElementById("bot-prompt");
  el?.scrollIntoView({ behavior: "smooth", block: "center" });
  window.setTimeout(() => el?.focus({ preventScroll: true }), 500);
}

export function SiteHeader() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  const accountHref = user ? "/dashboard/bots" : "/login";
  const accountLabel = user ? "Dashboard" : "Login";

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#070510]/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <a
          href="#top"
          className="group flex items-center gap-2.5"
          aria-label="BizBot home"
        >
          <span className="flex size-9 items-center justify-center border-2 border-white/15 bg-[#0d0a1e] pixel-shadow-sm transition-colors group-hover:border-[#ffd166]/60">
            <PixelBot className="size-6" />
          </span>
          <span className="font-pixel text-[14px] tracking-tight text-white">
            BizBot
          </span>
          <span className="hidden border border-[#8ef0c8]/40 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-widest text-[#8ef0c8] sm:inline">
            beta
          </span>
        </a>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Main">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#d6d0ea] transition-colors hover:text-[#ffd166]"
            >
              {link.label}
            </a>
          ))}
          <Link
            href={accountHref}
            className="text-sm font-medium text-[#d6d0ea] transition-colors hover:text-[#ffd166]"
          >
            {accountLabel}
          </Link>
          <button
            type="button"
            onClick={focusPrompt}
            className="inline-flex h-10 items-center gap-2 border-2 border-[#0b0818] bg-[#ffd166] px-4 text-sm font-bold text-[#120d26] pixel-shadow-sm transition-transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-none"
          >
            Get Started
            <ArrowRight className="size-4" strokeWidth={2.5} />
          </button>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="flex size-10 items-center justify-center border-2 border-white/15 bg-[#0d0a1e] text-white md:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/10 bg-[#080614]/98 px-5 pb-6 pt-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="border-b border-white/5 py-3 text-base font-medium text-[#e6e1f4]"
              >
                {link.label}
              </a>
            ))}
            <Link
              href={accountHref}
              onClick={() => setOpen(false)}
              className="border-b border-white/5 py-3 text-left text-base font-medium text-[#e6e1f4]"
            >
              {accountLabel}
            </Link>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                focusPrompt();
              }}
              className="mt-4 inline-flex h-11 items-center justify-center gap-2 border-2 border-[#0b0818] bg-[#ffd166] px-4 text-sm font-bold text-[#120d26] pixel-shadow-sm"
            >
              Get Started
              <ArrowRight className="size-4" strokeWidth={2.5} />
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}