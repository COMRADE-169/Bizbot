"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bot,
  MessageSquare,
  MessagesSquare,
  Plus,
  RefreshCw,
  Sparkles,
} from "lucide-react";

import { BotStatusBadge } from "@/components/dashboard/bot-status-badge";
import { PageHeader } from "@/components/dashboard/page-header";
import { useAuth } from "@/components/providers/auth-provider";
import { getFirebase } from "@/lib/firebase/client";
import { countByUser, getProfile, listBots } from "@/lib/firebase/data";
import { formatDate } from "@/lib/firebase/format";
import {
  planDefinition,
  type BotRecord,
  type UserProfile,
} from "@/lib/firebase/types";
import { cn } from "@/lib/utils";

function UsageBar({
  label,
  used,
  limit,
  color,
}: {
  label: string;
  used: number;
  limit: number;
  color: string;
}) {
  const unlimited = limit === Infinity;
  const percent = unlimited ? 0 : Math.min(100, Math.round((used / limit) * 100));

  return (
    <div>
      <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.12em]">
        <span className="text-[#c9c1e2]">{label}</span>
        <span className="text-[#8c84a6]">
          {used.toLocaleString()} / {unlimited ? "∞" : limit.toLocaleString()}
        </span>
      </div>
      <div className="mt-2 h-2.5 w-full border border-white/15 bg-[#070510]">
        <div
          className={cn("h-full", color)}
          style={{ width: unlimited ? "12%" : `${percent}%` }}
        />
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  accent,
}: {
  icon: typeof Bot;
  label: string;
  value: string;
  hint: string;
  accent: string;
}) {
  return (
    <div className="border-2 border-white/12 bg-[#0d0a1e]/90 p-5 pixel-shadow-sm">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#a89fc6]">
          {label}
        </span>
        <span
          className={cn(
            "flex size-8 items-center justify-center border-2",
            accent
          )}
        >
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-3 font-pixel-display text-4xl font-bold leading-none text-white">
        {value}
      </p>
      <p className="mt-2 text-[11px] leading-relaxed text-[#8c84a6]">{hint}</p>
    </div>
  );
}

export function AnalyticsView() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [bots, setBots] = useState<BotRecord[]>([]);
  const [conversations, setConversations] = useState(0);
  const [messages, setMessages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const firebase = getFirebase();
    if (!firebase || !user) return;

    setLoading(true);
    setError("");

    try {
      const [nextProfile, nextBots, nextConversations, nextMessages] =
        await Promise.all([
          getProfile(firebase.db, user.uid),
          listBots(firebase.db, user.uid),
          countByUser(firebase.db, "conversations", user.uid),
          countByUser(firebase.db, "messages", user.uid),
        ]);

      setProfile(nextProfile);
      setBots(nextBots);
      setConversations(nextConversations);
      setMessages(nextMessages);
    } catch {
      setError(
        "We couldn't load your analytics. Check your Firestore rules and connection, then retry."
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

  const definition = planDefinition(profile?.plan);

  return (
    <div>
      <PageHeader
        eyebrow="Insights"
        title="Analytics"
        description="Usage across your workspace. Conversation stats fill in as visitors chat with your bots."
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
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-32 animate-pulse border-2 border-white/10 bg-white/5"
              />
            ))}
          </div>
          <div className="h-56 animate-pulse border-2 border-white/10 bg-white/5" />
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              icon={Bot}
              label="Bots"
              value={String(bots.length)}
              hint={`${definition.name} plan allows ${
                definition.botLimit === Infinity
                  ? "unlimited"
                  : definition.botLimit
              }`}
              accent="border-[#ffd166]/40 bg-[#ffd166]/10 text-[#ffd166]"
            />
            <StatCard
              icon={MessagesSquare}
              label="Conversations"
              value={conversations.toLocaleString()}
              hint="Started by visitors on your widget"
              accent="border-[#8ef0c8]/40 bg-[#8ef0c8]/10 text-[#8ef0c8]"
            />
            <StatCard
              icon={MessageSquare}
              label="Messages"
              value={messages.toLocaleString()}
              hint={`${definition.messageLimit.toLocaleString()} included this month`}
              accent="border-[#ff8a65]/40 bg-[#ff8a65]/10 text-[#ff8a65]"
            />
            <StatCard
              icon={Sparkles}
              label="Plan"
              value={definition.name}
              hint={
                definition.price === 0
                  ? "Free forever"
                  : `$${definition.price} per month`
              }
              accent="border-white/25 bg-white/5 text-white"
            />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="border-2 border-white/12 bg-[#0d0a1e]/90 p-5 pixel-shadow-sm">
              <h2 className="font-pixel-display text-2xl font-bold text-white">
                Your bots
              </h2>
              {bots.length === 0 ? (
                <div className="mt-4 flex flex-col items-center border-2 border-dashed border-white/15 px-4 py-10 text-center">
                  <p className="text-sm text-[#a89fc6]">
                    Nothing to measure yet. Create a bot to start tracking.
                  </p>
                  <Link
                    href="/dashboard/bots/new"
                    className="mt-4 inline-flex h-10 items-center gap-2 border-2 border-[#0b0818] bg-[#ffd166] px-4 text-xs font-bold text-[#120d26]"
                  >
                    <Plus className="size-3.5" />
                    Create a bot
                  </Link>
                </div>
              ) : (
                <ul className="mt-4 divide-y-2 divide-white/5">
                  {bots.map((bot) => (
                    <li
                      key={bot.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">
                          {bot.name}
                        </p>
                        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8c84a6]">
                          Created {formatDate(bot.createdAt)}
                        </p>
                      </div>
                      <BotStatusBadge status={bot.status} />
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border-2 border-white/12 bg-[#0d0a1e]/90 p-5 pixel-shadow-sm">
              <h2 className="font-pixel-display text-xl font-bold text-white">
                This month
              </h2>
              <div className="mt-4 space-y-5">
                <UsageBar
                  label="Bots"
                  used={bots.length}
                  limit={definition.botLimit}
                  color="bg-[#ffd166]"
                />
                <UsageBar
                  label="Messages"
                  used={messages}
                  limit={definition.messageLimit}
                  color="bg-[#8ef0c8]"
                />
              </div>
              <p className="mt-5 text-xs leading-relaxed text-[#8c84a6]">
                Usage resets on the first of each month. Need more room?{" "}
                <Link
                  href="/dashboard/billing"
                  className="font-semibold text-[#ffd166] underline decoration-[#ffd166]/40 underline-offset-4 hover:decoration-[#ffd166]"
                >
                  Compare plans
                </Link>
                .
              </p>
              {conversations === 0 && (
                <div className="mt-5 border-2 border-[#8ef0c8]/25 bg-[#8ef0c8]/5 p-3 text-xs leading-relaxed text-[#c9c1e2]">
                  No conversations yet. Once you embed a bot, visitor chats will
                  appear here.
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}