"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { AlertTriangle, Check, CreditCard, RefreshCw, Zap } from "lucide-react";

import { PageHeader } from "@/components/dashboard/page-header";
import { useAuth } from "@/components/providers/auth-provider";
import { getFirebase } from "@/lib/firebase/client";
import { countByUser, getProfile, listBots } from "@/lib/firebase/data";
import {
  PLANS,
  planDefinition,
  type Plan,
  type UserProfile,
} from "@/lib/firebase/types";
import { cn } from "@/lib/utils";

const planOrder: Plan[] = ["starter", "growth", "scale"];

const planBlurbs: Record<Plan, string> = {
  starter: "Kick the tires and build your first bot.",
  growth: "For teams handling real customer volume.",
  scale: "High-volume support with room to customise.",
};

const planExtras: Record<Plan, string[]> = {
  starter: ["Embeddable widget", "Community support"],
  growth: ["Remove BizBot branding", "Conversation analytics", "Email support"],
  scale: ["Custom domain & SSO", "Priority support with SLA", "White-label embeds"],
};

function UsageRow({
  label,
  used,
  limit,
}: {
  label: string;
  used: number;
  limit: number;
}) {
  const unlimited = limit === Infinity;
  const percent = unlimited ? 0 : Math.min(100, Math.round((used / limit) * 100));

  return (
    <div>
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em]">
        <span className="text-[#c9c1e2]">{label}</span>
        <span className="text-[#8c84a6]">
          {used.toLocaleString()} / {unlimited ? "∞" : limit.toLocaleString()}
        </span>
      </div>
      <div className="mt-2 h-2.5 w-full border border-white/15 bg-[#070510]">
        <div
          className="h-full bg-[#ffd166]"
          style={{ width: unlimited ? "12%" : `${percent}%` }}
        />
      </div>
    </div>
  );
}

export function BillingView() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [botCount, setBotCount] = useState(0);
  const [messages, setMessages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const firebase = getFirebase();
    if (!firebase || !user) return;

    setLoading(true);
    setError("");

    try {
      const [nextProfile, bots, nextMessages] = await Promise.all([
        getProfile(firebase.db, user.uid),
        listBots(firebase.db, user.uid),
        countByUser(firebase.db, "messages", user.uid),
      ]);

      setProfile(nextProfile);
      setBotCount(bots.length);
      setMessages(nextMessages);
    } catch {
      setError(
        "We couldn't load your billing details. Check your Firestore rules and connection, then retry."
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

  const current = planDefinition(profile?.plan);

  function handleUnavailable() {
    toast("Plan changes aren't enabled yet", {
      description: "Payments are coming soon. Contact hello@bizbot.app to move plans.",
    });
  }

  return (
    <div>
      <PageHeader
        eyebrow="Account"
        title="Billing & plans"
        description="Your current plan, what's included, and how much of it you're using."
        action={
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            className="inline-flex h-11 items-center justify-center gap-2 border-2 border-white/20 bg-white/5 px-4 text-sm font-semibold text-white transition-colors hover:border-[#ffd166]/60 hover:text-[#ffd166] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw className={cn("size-4", loading && "animate-spin")} />
            Refresh
          </button>
        }
      />

      {error && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-2.5 border-2 border-[#ff8a65]/40 bg-[#ff8a65]/10 px-3 py-2.5 text-sm text-[#ffd8cc]"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[#ff8a65]" />
          <p>{error}</p>
        </div>
      )}

      {loading ? (
        <div className="mt-8 space-y-6">
          <div className="h-52 animate-pulse border-2 border-white/10 bg-white/5" />
          <div className="grid gap-5 lg:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-80 animate-pulse border-2 border-white/10 bg-white/5"
              />
            ))}
          </div>
        </div>
      ) : (
        <>
          <section className="mt-8 border-2 border-[#ffd166]/40 bg-gradient-to-b from-[#1c1433]/95 to-[#0d0a1e]/95 p-5 pixel-shadow sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#ffd166]">
                  <CreditCard className="size-3.5" />
                  Current plan
                </div>
                <h2 className="mt-2 font-pixel-display text-3xl font-bold text-white">
                  {current.name}
                </h2>
                <p className="mt-1 text-sm text-[#a89fc6]">
                  {current.price === 0
                    ? "Free forever — no card on file."
                    : `$${current.price} per month`}
                </p>
              </div>
              <span className="border-2 border-[#8ef0c8]/50 bg-[#8ef0c8]/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#8ef0c8]">
                Active
              </span>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <UsageRow
                label="Bots"
                used={botCount}
                limit={current.botLimit}
              />
              <UsageRow
                label="Messages this month"
                used={messages}
                limit={current.messageLimit}
              />
            </div>

            <p className="mt-5 text-xs leading-relaxed text-[#8c84a6]">
              Payments aren&apos;t enabled in this build. To change plans, email{" "}
              <a
                href="mailto:hello@bizbot.app"
                className="font-semibold text-[#ffd166] underline decoration-[#ffd166]/40 underline-offset-4 hover:decoration-[#ffd166]"
              >
                hello@bizbot.app
              </a>
              .
            </p>
          </section>

          <section className="mt-8">
            <h2 className="font-pixel-display text-2xl font-bold text-white">
              Compare plans
            </h2>
            <div className="mt-4 grid items-stretch gap-5 lg:grid-cols-3">
              {planOrder.map((planId) => {
                const plan = PLANS[planId];
                const isCurrent = planId === current.id;

                return (
                  <article
                    key={planId}
                    className={cn(
                      "flex flex-col border-2 p-5 pixel-shadow-sm",
                      isCurrent
                        ? "border-[#ffd166] bg-[#0d0a1e]/95"
                        : "border-white/12 bg-[#0d0a1e]/85"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-pixel text-[10px] uppercase tracking-[0.12em] text-[#ffd166]">
                        {plan.name}
                      </h3>
                      {isCurrent && (
                        <span className="border border-[#8ef0c8]/50 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#8ef0c8]">
                          Current
                        </span>
                      )}
                    </div>

                    <div className="mt-4 flex items-end gap-1.5">
                      <span className="font-pixel-display text-4xl font-bold leading-none text-white">
                        {plan.price === 0 ? "$0" : `$${plan.price}`}
                      </span>
                      <span className="pb-1 font-mono text-[10px] uppercase tracking-wide text-[#8c84a6]">
                        {plan.price === 0 ? "forever" : "/ month"}
                      </span>
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-[#a89fc6]">
                      {planBlurbs[planId]}
                    </p>

                    <div className="my-4 border-t-2 border-dashed border-white/10" />

                    <ul className="space-y-2 text-xs text-[#d8d2e9]">
                      <li className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 size-3.5 shrink-0 text-[#8ef0c8]"
                          strokeWidth={3}
                        />
                        {plan.botLimit === Infinity
                          ? "Unlimited chatbots"
                          : `${plan.botLimit} chatbot${plan.botLimit === 1 ? "" : "s"}`}
                      </li>
                      <li className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 size-3.5 shrink-0 text-[#8ef0c8]"
                          strokeWidth={3}
                        />
                        {plan.messageLimit.toLocaleString()} messages / month
                      </li>
                      {planExtras[planId].map((feature) => (
                        <li key={feature} className="flex items-start gap-2">
                          <Check
                            className="mt-0.5 size-3.5 shrink-0 text-[#8ef0c8]"
                            strokeWidth={3}
                          />
                          {feature}
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      disabled={isCurrent}
                      onClick={handleUnavailable}
                      className={cn(
                        "mt-auto inline-flex h-10 items-center justify-center gap-2 border-2 px-4 text-xs font-bold transition-transform",
                        isCurrent
                          ? "mt-6 cursor-default border-white/15 bg-white/5 text-[#8c84a6]"
                          : "mt-6 border-[#0b0818] bg-[#ffd166] text-[#120d26] pixel-shadow-sm hover:-translate-y-0.5 active:translate-y-0 active:shadow-none"
                      )}
                    >
                      {isCurrent ? (
                        "Current plan"
                      ) : (
                        <>
                          <Zap className="size-3.5" />
                          Switch plan
                        </>
                      )}
                    </button>
                  </article>
                );
              })}
            </div>

            <p className="mt-6 text-center font-mono text-[10px] uppercase tracking-[0.12em] text-[#8c84a6]">
              Prices in USD ·{" "}
              <Link
                href="/dashboard/bots"
                className="text-[#ffd166] underline decoration-[#ffd166]/40 underline-offset-4 hover:decoration-[#ffd166]"
              >
                Back to your bots
              </Link>
            </p>
          </section>
        </>
      )}
    </div>
  );
}