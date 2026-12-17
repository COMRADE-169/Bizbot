"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  AlertTriangle,
  CalendarDays,
  Globe2,
  Loader2,
  MessageSquareQuote,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";

import { BotStatusBadge } from "@/components/dashboard/bot-status-badge";
import { PageHeader } from "@/components/dashboard/page-header";
import { TrainingPanel } from "@/components/dashboard/training-panel";
import { PixelBot } from "@/components/landing/pixel-bot";
import { useAuth } from "@/components/providers/auth-provider";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { getFirebase } from "@/lib/firebase/client";
import { deleteBot, listBots, updateBotStatus } from "@/lib/firebase/data";
import { formatDate } from "@/lib/firebase/format";
import type { BotRecord } from "@/lib/firebase/types";

function domainOf(url: string | null): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function BotsSkeleton() {
  return (
    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="h-56 animate-pulse border-2 border-white/10 bg-white/5"
        />
      ))}
    </div>
  );
}

export function BotsView() {
  const { user } = useAuth();
  const [bots, setBots] = useState<BotRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BotRecord | null>(null);

  const load = useCallback(async (silent = false) => {
    const firebase = getFirebase();
    if (!firebase || !user) return;

    if (!silent) setLoading(true);
    setError("");

    try {
      setBots(await listBots(firebase.db, user.uid));
    } catch {
      setError(
        "We couldn't load your bots. Check your Firestore rules and connection, then retry."
      );
    } finally {
      if (!silent) setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

  async function toggleStatus(bot: BotRecord) {
    const firebase = getFirebase();
    if (!firebase || busyId) return;

    const next = bot.status === "ready" ? "paused" : "ready";
    setBusyId(bot.id);

    try {
      await updateBotStatus(firebase.db, bot.id, next);
      setBots((current) =>
        current.map((item) =>
          item.id === bot.id ? { ...item, status: next } : item
        )
      );
      toast.success(next === "ready" ? "Bot is now live" : "Bot paused");
    } catch {
      toast.error("Couldn't update that bot. Try again.");
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const firebase = getFirebase();
    if (!firebase) return;

    const target = deleteTarget;
    setBusyId(target.id);

    try {
      await deleteBot(firebase.db, target.id);
      setBots((current) => current.filter((item) => item.id !== target.id));
      setDeleteTarget(null);
      toast.success(`${target.name} deleted`);
    } catch {
      toast.error("Couldn't delete that bot. Try again.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Workspace"
        title="My Bots"
        description="Every chatbot you've built, with its status, source site and welcome message."
        action={
          <Link
            href="/dashboard/bots/new"
            className="inline-flex h-11 items-center justify-center gap-2 border-2 border-[#0b0818] bg-[#ffd166] px-4 text-sm font-bold text-[#120d26] pixel-shadow-sm transition-transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-none"
          >
            <Plus className="size-4" strokeWidth={2.6} />
            New bot
          </Link>
        }
      />

      {error && (
        <div
          role="alert"
          className="mt-6 flex flex-col gap-3 border-2 border-[#ff8a65]/40 bg-[#ff8a65]/10 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5 text-sm text-[#ffd8cc]">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[#ff8a65]" />
            <p>{error}</p>
          </div>
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-2 border-2 border-[#ff8a65]/50 px-3 text-xs font-semibold text-[#ffd8cc] transition-colors hover:bg-[#ff8a65]/10"
          >
            <RefreshCw className="size-3.5" />
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <BotsSkeleton />
      ) : bots.length === 0 && !error ? (
        <div className="mt-8 flex flex-col items-center justify-center border-2 border-dashed border-white/15 bg-[#0d0a1e]/60 px-6 py-16 text-center">
          <PixelBot className="size-16" />
          <h2 className="mt-5 font-pixel-display text-2xl font-bold text-white">
            No bots yet
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[#a89fc6]">
            Describe what your assistant should do and BizBot will draft the
            name, instructions and welcome message for you.
          </p>
          <Link
            href="/dashboard/bots/new"
            className="mt-6 inline-flex h-11 items-center justify-center gap-2 border-2 border-[#0b0818] bg-[#ffd166] px-5 text-sm font-bold text-[#120d26] pixel-shadow-sm transition-transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-none"
          >
            <Plus className="size-4" strokeWidth={2.6} />
            Create your first bot
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {bots.map((bot) => {
            const domain = domainOf(bot.websiteUrl);
            const busy = busyId === bot.id;

            return (
              <article
                key={bot.id}
                className="flex flex-col border-2 border-white/12 bg-[#0d0a1e]/90 p-5 pixel-shadow transition-colors hover:border-[#ffd166]/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-pixel-display text-xl font-semibold leading-snug text-white">
                    {bot.name}
                  </h2>
                  <BotStatusBadge status={bot.status} />
                </div>

                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#c9c1e2]">
                  {bot.welcomeMessage}
                </p>

                <dl className="mt-4 space-y-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#8c84a6]">
                  {domain && (
                    <div className="flex items-center gap-1.5">
                      <Globe2 className="size-3 text-[#ffd166]" />
                      <dd className="truncate normal-case tracking-normal text-[#b3aacb]">
                        {domain}
                      </dd>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5">
                    <CalendarDays className="size-3 text-[#8ef0c8]" />
                    <dd className="normal-case tracking-normal text-[#b3aacb]">
                      Created {formatDate(bot.createdAt)}
                    </dd>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MessageSquareQuote className="size-3 text-[#8ef0c8]" />
                    <dd className="normal-case tracking-normal text-[#b3aacb]">
                      {bot.instructions.length} characters of instructions
                    </dd>
                  </div>
                </dl>

                <TrainingPanel botId={bot.id} onStatusChange={() => void load(true)} />

                <div className="mt-auto flex items-center gap-2 pt-5">
                  <button
                    type="button"
                    onClick={() => void toggleStatus(bot)}
                    disabled={busy}
                    className="inline-flex h-9 flex-1 items-center justify-center gap-2 border-2 border-white/20 bg-white/5 text-xs font-semibold text-white transition-colors hover:border-[#8ef0c8]/60 hover:text-[#8ef0c8] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {busy ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : bot.status === "ready" ? (
                      <Pause className="size-3.5" />
                    ) : (
                      <Play className="size-3.5" />
                    )}
                    {bot.status === "ready" ? "Pause" : "Go live"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(bot)}
                    disabled={busy}
                    aria-label={`Delete ${bot.name}`}
                    className="flex size-9 items-center justify-center border-2 border-white/20 bg-white/5 text-[#a89fc6] transition-colors hover:border-[#ff8a65]/60 hover:text-[#ff8a65] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent className="border-2 border-white/15 bg-[#0d0a1e]">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-pixel-display text-2xl text-white">
              Delete this bot?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[#a89fc6]">
              {deleteTarget
                ? `“${deleteTarget.name}” and its embed setup will be removed. This can't be undone.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-2 border-white/20 bg-transparent text-white hover:bg-white/5">
              Keep bot
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                void confirmDelete();
              }}
              className="border-2 border-[#0b0818] bg-[#ff8a65] text-[#120d26] hover:bg-[#ff9d7c]"
            >
              Delete bot
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}