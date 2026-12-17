"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowLeft,
  Loader2,
  MessageSquareQuote,
  Sparkles,
} from "lucide-react";

import { PageHeader } from "@/components/dashboard/page-header";
import { useAuth } from "@/components/providers/auth-provider";
import {
  clearPendingPrompt,
  deriveBotDraft,
  readPendingPrompt,
} from "@/lib/bot-prompt";
import { getFirebase } from "@/lib/firebase/client";
import { createBot, getProfile, listBots } from "@/lib/firebase/data";
import { planDefinition, type Plan } from "@/lib/firebase/types";

type FormState = {
  name: string;
  websiteUrl: string;
  welcomeMessage: string;
  instructions: string;
};

const EMPTY_FORM: FormState = {
  name: "",
  websiteUrl: "",
  welcomeMessage: "",
  instructions: "",
};

function normalizeUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const url = new URL(withScheme);
    if (!url.hostname.includes(".")) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function NewBotView() {
  const { user } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [sourcePrompt, setSourcePrompt] = useState<string | null>(null);
  const [plan, setPlan] = useState<Plan>("starter");
  const [botCount, setBotCount] = useState(0);
  const [checking, setChecking] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const prompt = readPendingPrompt();
    if (!prompt) return;

    const draft = deriveBotDraft(prompt);
    setSourcePrompt(prompt);
    setForm((current) => ({
      ...current,
      name: draft.name,
      welcomeMessage: draft.welcomeMessage,
      instructions: draft.instructions,
    }));
  }, []);

  useEffect(() => {
    const firebase = getFirebase();
    if (!firebase || !user) return;

    let active = true;

    Promise.all([
      getProfile(firebase.db, user.uid),
      listBots(firebase.db, user.uid),
    ])
      .then(([profile, bots]) => {
        if (!active) return;
        setPlan(profile?.plan ?? "starter");
        setBotCount(bots.length);
      })
      .catch(() => null)
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  const definition = planDefinition(plan);
  const limitReached =
    definition.botLimit !== Infinity && botCount >= definition.botLimit;

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function startBlank() {
    clearPendingPrompt();
    setSourcePrompt(null);
    setForm(EMPTY_FORM);
    setError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const firebase = getFirebase();
    if (!firebase || !user) {
      setError("Firebase isn't connected yet. Add your web app values to .env.");
      return;
    }

    if (limitReached) {
      setError(
        `The ${definition.name} plan includes ${definition.botLimit} bot. Upgrade to add more.`
      );
      return;
    }

    const name = form.name.trim();
    const instructions = form.instructions.trim();
    const welcomeMessage = form.welcomeMessage.trim();

    if (name.length < 2 || name.length > 60) {
      setError("Give your bot a name between 2 and 60 characters.");
      return;
    }

    if (welcomeMessage.length < 2 || welcomeMessage.length > 300) {
      setError("Write a welcome message between 2 and 300 characters.");
      return;
    }

    if (instructions.length < 10 || instructions.length > 5000) {
      setError("Add at least 10 characters of instructions for your bot.");
      return;
    }

    let websiteUrl: string | null = null;
    if (form.websiteUrl.trim()) {
      websiteUrl = normalizeUrl(form.websiteUrl);
      if (!websiteUrl) {
        setError("That website address doesn't look valid. Try example.com.");
        return;
      }
    }

    setError("");
    setSaving(true);

    try {
      await createBot(firebase.db, user.uid, {
        name,
        instructions,
        welcomeMessage,
        websiteUrl,
      });
      clearPendingPrompt();
      toast.success("Bot created", {
        description: `${name} is saved as a draft. Set it live when you're ready.`,
      });
      router.push("/dashboard/bots");
    } catch {
      setError(
        "Couldn't save your bot. Check that your Firestore rules are published, then try again."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Create"
        title="Create a bot"
        description="Describe the assistant and where it should get its answers. You can refine everything later."
        action={
          <Link
            href="/dashboard/bots"
            className="inline-flex h-11 items-center justify-center gap-2 border-2 border-white/20 bg-white/5 px-4 text-sm font-semibold text-white transition-colors hover:border-[#ffd166]/60 hover:text-[#ffd166]"
          >
            <ArrowLeft className="size-4" />
            Back to bots
          </Link>
        }
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <form
          onSubmit={handleSubmit}
          className="border-2 border-white/12 bg-[#0d0a1e]/90 p-5 pixel-shadow sm:p-6"
        >
          {sourcePrompt && (
            <div className="mb-6 border-2 border-[#8ef0c8]/30 bg-[#8ef0c8]/5 p-3">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#8ef0c8]">
                <Sparkles className="size-3.5" />
                Drafted from your landing prompt
              </div>
              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#d8d2e9]">
                “{sourcePrompt}”
              </p>
              <button
                type="button"
                onClick={startBlank}
                className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#a89fc6] underline underline-offset-4 transition-colors hover:text-white"
              >
                Start blank instead
              </button>
            </div>
          )}

          <div className="grid gap-5">
            <div>
              <label
                htmlFor="bot-name"
                className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#c9c1e2]"
              >
                Bot name
              </label>
              <input
                id="bot-name"
                value={form.name}
                onChange={(event) => update("name", event.target.value)}
                maxLength={60}
                required
                placeholder="Support Bot"
                className="mt-1.5 h-11 w-full border-2 border-white/15 bg-[#070510] px-3 text-base text-white placeholder:text-[#6f6788] outline-none transition-colors focus:border-[#ffd166]"
              />
              <p className="mt-1 text-[11px] text-[#8c84a6]">
                {form.name.trim().length}/60 characters
              </p>
            </div>

            <div>
              <label
                htmlFor="bot-site"
                className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#c9c1e2]"
              >
                Website URL <span className="normal-case text-[#8c84a6]">(optional)</span>
              </label>
              <input
                id="bot-site"
                value={form.websiteUrl}
                onChange={(event) => update("websiteUrl", event.target.value)}
                inputMode="url"
                placeholder="example.com"
                className="mt-1.5 h-11 w-full border-2 border-white/15 bg-[#070510] px-3 text-base text-white placeholder:text-[#6f6788] outline-none transition-colors focus:border-[#ffd166]"
              />
              <p className="mt-1 text-[11px] text-[#8c84a6]">
                The site your bot will be trained on first.
              </p>
            </div>

            <div>
              <label
                htmlFor="bot-welcome"
                className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#c9c1e2]"
              >
                Welcome message
              </label>
              <input
                id="bot-welcome"
                value={form.welcomeMessage}
                onChange={(event) =>
                  update("welcomeMessage", event.target.value)
                }
                maxLength={300}
                required
                placeholder="Hi! How can I help today?"
                className="mt-1.5 h-11 w-full border-2 border-white/15 bg-[#070510] px-3 text-base text-white placeholder:text-[#6f6788] outline-none transition-colors focus:border-[#ffd166]"
              />
              <p className="mt-1 text-[11px] text-[#8c84a6]">
                {form.welcomeMessage.length}/300 characters
              </p>
            </div>

            <div>
              <label
                htmlFor="bot-instructions"
                className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#c9c1e2]"
              >
                Instructions
              </label>
              <textarea
                id="bot-instructions"
                value={form.instructions}
                onChange={(event) =>
                  update("instructions", event.target.value)
                }
                maxLength={5000}
                required
                rows={10}
                placeholder="You are a helpful assistant for…"
                className="mt-1.5 min-h-48 w-full resize-y border-2 border-white/15 bg-[#070510] px-3 py-2.5 text-sm leading-relaxed text-white placeholder:text-[#6f6788] outline-none transition-colors focus:border-[#ffd166]"
              />
              <p className="mt-1 text-[11px] text-[#8c84a6]">
                {form.instructions.length}/5000 characters
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 border-2 border-[#ff8a65]/40 bg-[#ff8a65]/10 px-3 py-2.5 text-xs leading-relaxed text-[#ffd8cc]"
            >
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[#ff8a65]" />
              <p>{error}</p>
            </div>
          )}

          <div className="mt-6 flex flex-col-reverse gap-3 border-t-2 border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-end">
            <Link
              href="/dashboard/bots"
              className="inline-flex h-11 items-center justify-center border-2 border-white/20 bg-transparent px-4 text-sm font-semibold text-white transition-colors hover:bg-white/5"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving || checking || limitReached}
              className="inline-flex h-11 items-center justify-center gap-2 border-2 border-[#0b0818] bg-[#ffd166] px-5 text-sm font-bold text-[#120d26] pixel-shadow-sm transition-transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-none disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
            >
              {saving ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Saving bot…
                </>
              ) : (
                "Create bot"
              )}
            </button>
          </div>
        </form>

        <aside className="space-y-4">
          {checking ? (
            <div className="h-28 animate-pulse border-2 border-white/10 bg-white/5" />
          ) : limitReached ? (
            <div className="border-2 border-[#ffd166]/40 bg-[#ffd166]/10 p-4">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#ffd166]">
                <AlertTriangle className="size-3.5" />
                Plan limit reached
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#f4f1ff]">
                {definition.name} includes {definition.botLimit} bot
                {definition.botLimit === 1 ? "" : "s"} and you&apos;re using{" "}
                {botCount}. Upgrade to create more.
              </p>
              <Link
                href="/dashboard/billing"
                className="mt-3 inline-flex h-9 items-center justify-center border-2 border-[#0b0818] bg-[#ffd166] px-3 text-xs font-bold text-[#120d26]"
              >
                View plans
              </Link>
            </div>
          ) : (
            <div className="border-2 border-white/12 bg-[#0d0a1e]/90 p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8ef0c8]">
                {definition.name} plan
              </p>
              <p className="mt-2 font-pixel-display text-2xl font-bold text-white">
                {botCount} / {definition.botLimit} bots
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#8c84a6]">
                New bots start as drafts. Set them live from My Bots whenever
                you&apos;re ready.
              </p>
            </div>
          )}

          <div className="border-2 border-white/12 bg-[#0d0a1e]/90 p-4">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#ffd166]">
              <MessageSquareQuote className="size-3.5" />
              What makes a good bot
            </div>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#c9c1e2]">
              <li>Say who it helps and what it should never guess.</li>
              <li>Point it at one website so answers stay focused.</li>
              <li>Keep the welcome message short and friendly.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}