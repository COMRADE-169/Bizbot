"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import {
  BarChart3,
  Bot,
  CreditCard,
  LayoutGrid,
  Loader2,
  LogOut,
  Menu,
  Plus,
  X,
} from "lucide-react";

import { PixelBot } from "@/components/landing/pixel-bot";
import { useAuth } from "@/components/providers/auth-provider";
import { SetupScreen } from "@/components/setup/setup-screen";
import { getFirebase } from "@/lib/firebase/client";
import { getProfile } from "@/lib/firebase/data";
import { initials } from "@/lib/firebase/format";
import { planDefinition, type Plan } from "@/lib/firebase/types";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard/bots", label: "My Bots", icon: Bot },
  { href: "/dashboard/bots/new", label: "Create Bot", icon: Plus },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard/billing", label: "Billing", icon: CreditCard },
];

const planStyles: Record<Plan, string> = {
  starter: "border-white/25 text-[#d8d2e9]",
  growth: "border-[#8ef0c8]/50 text-[#8ef0c8]",
  scale: "border-[#ffd166]/60 text-[#ffd166]",
};

function isActivePath(pathname: string, href: string): boolean {
  if (href === "/dashboard/bots") return pathname === "/dashboard/bots";
  return pathname === href;
}

function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-[#070510] px-5 py-10">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="h-8 w-40 animate-pulse bg-white/5" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-48 animate-pulse border-2 border-white/10 bg-white/5"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user, loading, configured } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [profilePlan, setProfilePlan] = useState<Plan>("starter");
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!configured || loading || user) return;
    const next = encodeURIComponent(pathname);
    router.replace(`/login?next=${next}`);
  }, [configured, loading, user, pathname, router]);

  useEffect(() => {
    const firebase = getFirebase();
    if (!firebase || !user) return;

    let active = true;
    void getProfile(firebase.db, user.uid)
      .then((profile) => {
        if (active && profile) setProfilePlan(profile.plan);
      })
      .catch(() => null);

    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  if (!configured) return <SetupScreen />;
  if (loading || !user) return <DashboardSkeleton />;

  const displayName = user.displayName?.trim() || user.email || "Your account";
  const plan = planDefinition(profilePlan);

  async function handleSignOut() {
    if (signingOut) return;
    const firebase = getFirebase();
    if (!firebase) return;

    setSigningOut(true);
    try {
      await signOut(firebase.auth);
      router.replace("/");
    } finally {
      setSigningOut(false);
    }
  }

  const nav = (
    <nav className="flex flex-col gap-1" aria-label="Dashboard">
      {navItems.map(({ href, label, icon: Icon }) => {
        const active = isActivePath(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 border-2 px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "border-[#ffd166]/60 bg-[#ffd166]/10 text-[#ffd166]"
                : "border-transparent text-[#c9c1e2] hover:border-white/10 hover:bg-white/5 hover:text-white"
            )}
          >
            <Icon className="size-4" strokeWidth={2.2} />
            {label}
          </Link>
        );
      })}
    </nav>
  );

  const account = (
    <div className="border-t-2 border-white/10 pt-4">
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center border-2 border-white/15 bg-[#0d0a1e] font-pixel text-[10px] text-[#ffd166]">
          {initials(displayName)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">
            {displayName}
          </p>
          <p className="truncate font-mono text-[10px] uppercase tracking-[0.12em] text-[#8c84a6]">
            {user.email}
          </p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <span
          className={cn(
            "border px-2 py-1 font-mono text-[9px] uppercase tracking-[0.16em]",
            planStyles[profilePlan]
          )}
        >
          {plan.name} plan
        </span>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#a89fc6] transition-colors hover:text-[#ff8a65] disabled:opacity-60"
        >
          {signingOut ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <LogOut className="size-3.5" />
          )}
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen bg-[#070510] text-[#f4f1ff]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 pixel-grid opacity-60"
      />
      <div
        aria-hidden="true"
        className="scanlines pointer-events-none fixed inset-0 z-0 opacity-20"
      />

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r-2 border-white/10 bg-[#0b0818]/95 px-4 py-5 backdrop-blur md:flex">
        <Link
          href="/dashboard/bots"
          className="flex items-center gap-2.5 px-1"
          aria-label="BizBot dashboard"
        >
          <span className="flex size-9 items-center justify-center border-2 border-white/15 bg-[#0d0a1e] pixel-shadow-sm">
            <PixelBot className="size-6" />
          </span>
          <span className="font-pixel text-[14px] text-white">BizBot</span>
        </Link>

        <div className="mt-7 flex-1">{nav}</div>

        <Link
          href="/"
          className="mb-4 flex items-center gap-2 px-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#8c84a6] transition-colors hover:text-[#ffd166]"
        >
          <LayoutGrid className="size-3.5" />
          View site
        </Link>

        {account}
      </aside>

      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b-2 border-white/10 bg-[#070510]/90 px-4 backdrop-blur md:hidden">
        <Link
          href="/dashboard/bots"
          className="flex items-center gap-2.5"
          aria-label="BizBot dashboard"
        >
          <span className="flex size-9 items-center justify-center border-2 border-white/15 bg-[#0d0a1e]">
            <PixelBot className="size-6" />
          </span>
          <span className="font-pixel text-[13px] text-white">BizBot</span>
        </Link>
        <button
          type="button"
          onClick={() => setMenuOpen((value) => !value)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          className="flex size-10 items-center justify-center border-2 border-white/15 bg-[#0d0a1e] text-white"
        >
          {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </header>

      {menuOpen && (
        <div className="fixed inset-x-0 top-16 z-20 border-b-2 border-white/10 bg-[#0b0818] px-4 pb-5 pt-4 md:hidden">
          {nav}
          <div className="mt-4">{account}</div>
        </div>
      )}

      <div className="relative z-10 md:pl-64">
        <main className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}