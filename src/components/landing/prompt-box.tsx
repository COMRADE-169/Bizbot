"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowUp, Globe2, FileText, MessagesSquare } from "lucide-react";

import { useAuth } from "@/components/providers/auth-provider";
import { savePendingPrompt } from "@/lib/bot-prompt";

const sources = [
  { icon: Globe2, label: "Website" },
  { icon: FileText, label: "Docs & PDFs" },
  { icon: MessagesSquare, label: "Help desk" },
];

const suggestions = [
  "A support bot for my Shopify store",
  "A booking concierge for my hotel",
  "An onboarding bot for new hires",
];

export function PromptBox() {
  const router = useRouter();
  const { user } = useAuth();
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const prompt = value.trim();

    if (!prompt) {
      textareaRef.current?.focus();
      toast("Describe your bot first", {
        description: "Tell BizBot what it should do, who it helps, and where it lives.",
      });
      return;
    }

    savePendingPrompt(prompt);

    toast.success("Bot blueprint saved", {
      description: user
        ? "Opening the builder with your prompt filled in."
        : "Create your account and we'll carry this prompt into your first bot.",
    });

    if (user) {
      router.push("/dashboard/bots/new");
    } else {
      router.push(`/signup?next=${encodeURIComponent("/dashboard/bots/new")}`);
    }
  }

  return (
    <div id="get-started" className="w-full scroll-mt-28">
      <form
        onSubmit={handleSubmit}
        className="group relative mx-auto w-full max-w-2xl border-2 border-white/20 bg-[#0b0818]/95 text-left pixel-shadow-glow transition-colors focus-within:border-[#ffd166]/80"
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5">
          <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#8ef0c8]">
            <span className="size-1.5 animate-blink bg-[#8ef0c8]" />
            bot builder
          </span>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.15em] text-white/35 sm:inline">
            trained on your content
          </span>
        </div>

        <label htmlFor="bot-prompt" className="sr-only">
          Describe the bot you want
        </label>
        <textarea
          id="bot-prompt"
          ref={textareaRef}
          rows={3}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          placeholder="Describe the bot you want"
          className="min-h-[104px] w-full resize-none bg-transparent px-4 pt-4 text-base leading-relaxed text-white placeholder:text-[#9c94ba] focus:outline-none sm:text-lg"
        />

        <div className="flex flex-wrap items-center justify-between gap-3 px-3 pb-3 pt-1 sm:px-4 sm:pb-4">
          <div className="flex flex-wrap items-center gap-2">
            {sources.map(({ icon: Icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 border border-white/10 bg-white/5 px-2 py-1 font-mono text-[10px] uppercase tracking-wide text-[#c9c1e2]"
              >
                <Icon className="size-3 text-[#ffd166]" strokeWidth={2.2} />
                {label}
              </span>
            ))}
          </div>

          <button
            type="submit"
            aria-label="Generate bot"
            className="ml-auto flex size-11 items-center justify-center border-2 border-[#0b0818] bg-[#ffd166] text-[#120d26] pixel-shadow-sm transition-transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-none"
          >
            <ArrowUp className="size-5" strokeWidth={3} />
          </button>
        </div>
      </form>

      <div className="mt-4 flex flex-col items-center gap-2">
        <span className="text-[11px] uppercase tracking-[0.18em] text-[#a89fc6]">
          Try one of these
        </span>
        <div className="flex flex-wrap justify-center gap-2">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => {
                setValue(suggestion);
                textareaRef.current?.focus();
              }}
              className="border border-white/15 bg-[#0b0818]/70 px-3 py-1.5 text-xs text-[#d9d3ea] transition-colors hover:border-[#ffd166]/60 hover:text-[#ffd166]"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}