"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  FileText,
  Globe2,
  Link2,
  Loader2,
  Search,
  Trash2,
  Type,
  Upload,
} from "lucide-react";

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
import { listSources } from "@/lib/firebase/data";
import { formatDate } from "@/lib/firebase/format";
import type { BotSource, VectorMatch } from "@/lib/firebase/source-types";
import {
  deleteSource,
  searchKnowledge,
  trainWithPdf,
  trainWithText,
  trainWithUrl,
} from "@/lib/training-client";
import { cn } from "@/lib/utils";

type Tab = "text" | "url" | "pdf";

const tabs: Array<{ id: Tab; label: string; icon: typeof Type }> = [
  { id: "text", label: "Paste text", icon: Type },
  { id: "url", label: "Website", icon: Globe2 },
  { id: "pdf", label: "PDF", icon: FileText },
];

const kindLabels: Record<BotSource["kind"], string> = {
  text: "Pasted text",
  url: "Website",
  pdf: "PDF",
};

function statusChip(source: BotSource) {
  if (source.status === "processing") {
    return {
      label: "Processing",
      className: "border-[#ffd166]/60 text-[#ffd166]",
      icon: <Loader2 className="size-3 animate-spin" />,
    };
  }
  if (source.status === "failed") {
    return {
      label: "Failed",
      className: "border-[#ff8a65]/60 text-[#ff8a65]",
      icon: <AlertTriangle className="size-3" />,
    };
  }
  return {
    label: "Ready",
    className: "border-[#8ef0c8]/60 text-[#8ef0c8]",
    icon: <Check className="size-3" />,
  };
}

export function TrainingPanel({
  botId,
  onStatusChange,
}: {
  botId: string;
  onStatusChange?: () => void;
}) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("text");
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [sources, setSources] = useState<BotSource[]>([]);
  const [loadingSources, setLoadingSources] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState<VectorMatch[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<BotSource | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const loadSources = useCallback(async () => {
    const firebase = getFirebase();
    if (!firebase) return;

    setLoadingSources(true);
    try {
      setSources(await listSources(firebase.db, botId));
    } catch {
      setError("Couldn't load training sources. Check your Firestore rules.");
    } finally {
      setLoadingSources(false);
    }
  }, [botId]);

  useEffect(() => {
    if (open) void loadSources();
  }, [open, loadSources]);

  async function submit() {
    if (busy) return;
    setError("");
    setNotice("");

    if (tab === "text" && text.trim().length < 20) {
      setError("Paste at least a couple of sentences.");
      return;
    }
    if (tab === "url" && !url.trim()) {
      setError("Enter a website address.");
      return;
    }
    if (tab === "pdf" && !file) {
      setError("Choose a PDF to upload.");
      return;
    }

    setBusy(true);
    try {
      const result =
        tab === "text"
          ? await trainWithText(botId, text)
          : tab === "url"
            ? await trainWithUrl(botId, url)
            : await trainWithPdf(botId, file!);

      setNotice(
        `Trained on ${result.chunkCount} chunk${result.chunkCount === 1 ? "" : "s"} (${result.charCount.toLocaleString()} characters).`
      );
      setText("");
      setUrl("");
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
      await loadSources();
      onStatusChange?.();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Training failed. Try again.");
      await loadSources();
      onStatusChange?.();
    } finally {
      setBusy(false);
    }
  }

  async function runSearch() {
    if (searching || !query.trim()) return;
    setSearching(true);
    setError("");
    try {
      setMatches(await searchKnowledge(botId, query));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Search failed.");
      setMatches(null);
    } finally {
      setSearching(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    setError("");

    try {
      await deleteSource(botId, target.id);
      setSources((current) => current.filter((item) => item.id !== target.id));
      setNotice(`Removed “${target.title}”.`);
      onStatusChange?.();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Couldn't delete that source.");
    }
  }

  if (!user) return null;

  return (
    <div className="mt-4 border-t-2 border-white/10 pt-4">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 text-left font-mono text-[10px] uppercase tracking-[0.14em] text-[#8ef0c8] transition-colors hover:text-[#ffd166]"
      >
        <span className="inline-flex items-center gap-1.5">
          <Upload className="size-3.5" />
          Training data &amp; sources
        </span>
        <span className="text-[#8c84a6]">{open ? "Hide" : "Manage"}</span>
      </button>

      {open && (
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Training source type">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => {
                  setTab(id);
                  setError("");
                  setNotice("");
                }}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 border px-2.5 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors",
                  tab === id
                    ? "border-[#ffd166]/60 bg-[#ffd166]/10 text-[#ffd166]"
                    : "border-white/15 bg-white/5 text-[#c9c1e2] hover:border-white/30"
                )}
              >
                <Icon className="size-3" />
                {label}
              </button>
            ))}
          </div>

          {tab === "text" && (
            <textarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              rows={5}
              placeholder="Paste FAQs, policies, product details or any text your bot should learn from."
              className="w-full resize-y border-2 border-white/15 bg-[#070510] px-3 py-2.5 text-sm leading-relaxed text-white placeholder:text-[#6f6788] outline-none transition-colors focus:border-[#ffd166]"
            />
          )}

          {tab === "url" && (
            <div className="flex items-center gap-2 border-2 border-white/15 bg-[#070510] px-3">
              <Link2 className="size-4 shrink-0 text-[#8c84a6]" />
              <input
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                inputMode="url"
                placeholder="https://example.com/help"
                className="h-11 w-full bg-transparent text-sm text-white placeholder:text-[#6f6788] outline-none"
              />
            </div>
          )}

          {tab === "pdf" && (
            <div>
              <input
                ref={fileRef}
                type="file"
                accept="application/pdf,.pdf"
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                className="block w-full cursor-pointer border-2 border-dashed border-white/20 bg-[#070510] px-3 py-3 text-xs text-[#c9c1e2] file:mr-3 file:border-2 file:border-[#ffd166]/50 file:bg-[#ffd166]/10 file:px-3 file:py-1.5 file:font-mono file:text-[10px] file:uppercase file:tracking-wider file:text-[#ffd166]"
              />
              <p className="mt-1 text-[11px] text-[#8c84a6]">
                Up to 10 MB. Text is extracted on the server and the PDF is
                discarded — it is never stored.
              </p>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 border-2 border-[#ff8a65]/40 bg-[#ff8a65]/10 px-3 py-2 text-xs leading-relaxed text-[#ffd8cc]"
            >
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {notice && (
            <div className="flex items-start gap-2 border-2 border-[#8ef0c8]/40 bg-[#8ef0c8]/10 px-3 py-2 text-xs leading-relaxed text-[#c9f7e2]">
              <Check className="mt-0.5 size-3.5 shrink-0" />
              <p>{notice}</p>
            </div>
          )}

          <button
            type="button"
            onClick={() => void submit()}
            disabled={busy}
            className="inline-flex h-10 w-full items-center justify-center gap-2 border-2 border-[#0b0818] bg-[#ffd166] text-xs font-bold text-[#120d26] pixel-shadow-sm transition-transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-none disabled:cursor-not-allowed disabled:opacity-70"
          >
            {busy ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Extracting &amp; embedding…
              </>
            ) : (
              <>
                <Upload className="size-4" />
                Train bot
              </>
            )}
          </button>

          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#a89fc6]">
              Sources
            </p>

            {loadingSources ? (
              <div className="mt-2 h-12 animate-pulse border-2 border-white/10 bg-white/5" />
            ) : sources.length === 0 ? (
              <p className="mt-2 border-2 border-dashed border-white/12 px-3 py-4 text-center text-xs text-[#8c84a6]">
                No training sources yet.
              </p>
            ) : (
              <ul className="mt-2 divide-y divide-white/5 border-2 border-white/12">
                {sources.map((source) => {
                  const chip = statusChip(source);
                  return (
                    <li key={source.id} className="flex items-start gap-2 p-2.5">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-white">
                          {source.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[9px] uppercase tracking-[0.1em] text-[#8c84a6]">
                          <span>{kindLabels[source.kind]}</span>
                          {source.status === "ready" && (
                            <span>
                              {source.chunkCount} chunks ·{" "}
                              {source.charCount.toLocaleString()} chars
                            </span>
                          )}
                          <span>{formatDate(source.createdAt)}</span>
                        </div>
                        {source.error && source.status === "failed" && (
                          <p className="mt-1 text-[11px] leading-relaxed text-[#ffb59c]">
                            {source.error}
                          </p>
                        )}
                      </div>
                      <span
                        className={cn(
                          "inline-flex shrink-0 items-center gap-1 border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em]",
                          chip.className
                        )}
                      >
                        {chip.icon}
                        {chip.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(source)}
                        aria-label={`Delete ${source.title}`}
                        className="mt-0.5 text-[#8c84a6] transition-colors hover:text-[#ff8a65]"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="border-2 border-white/12 bg-white/5 p-2.5">
            <div className="flex items-center gap-2">
              <Search className="size-3.5 shrink-0 text-[#8ef0c8]" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    void runSearch();
                  }
                }}
                placeholder="Test retrieval with a question…"
                className="h-8 w-full bg-transparent text-xs text-white placeholder:text-[#6f6788] outline-none"
              />
              <button
                type="button"
                onClick={() => void runSearch()}
                disabled={searching || !query.trim()}
                className="shrink-0 border border-white/20 px-2 py-1 font-mono text-[9px] uppercase tracking-wider text-[#d8d2e9] disabled:opacity-50"
              >
                {searching ? "…" : "Search"}
              </button>
            </div>
            {matches && (
              <div className="mt-2 space-y-1.5">
                {matches.length === 0 ? (
                  <p className="text-[11px] text-[#8c84a6]">
                    No matches yet. Train the bot on some content first.
                  </p>
                ) : (
                  matches.slice(0, 4).map((match) => (
                    <p
                      key={match.id}
                      className="line-clamp-2 border-l-2 border-[#8ef0c8]/40 pl-2 text-[11px] leading-relaxed text-[#c9c1e2]"
                    >
                      {match.text}
                    </p>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(next) => {
          if (!next) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent className="border-2 border-white/15 bg-[#0d0a1e]">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-pixel-display text-2xl text-white">
              Delete this source?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[#a89fc6]">
              {deleteTarget
                ? `“${deleteTarget.title}” and its ${deleteTarget.chunkCount} embedded chunks will be removed. This can't be undone.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-2 border-white/20 bg-transparent text-white hover:bg-white/5">
              Keep source
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                void confirmDelete();
              }}
              className="border-2 border-[#0b0818] bg-[#ff8a65] text-[#120d26] hover:bg-[#ff9d7c]"
            >
              Delete source
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
