"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
} from "firebase/auth";
import { Loader2, MessageSquareQuote } from "lucide-react";

import { useAuth } from "@/components/providers/auth-provider";
import { getFirebase } from "@/lib/firebase/client";
import { authErrorMessage } from "@/lib/firebase/errors";

type AuthMode = "login" | "signup";

type AuthCardProps = {
  mode: AuthMode;
  next: string;
  prompt?: string;
  initialError?: string;
};

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v2.93h3.88c2.27-2.09 3.57-5.17 3.57-8.8Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.95-2.93l-3.88-2.93c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.95H1.26v3.02A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.34a7.2 7.2 0 0 1 0-4.6V6.72H1.26a12 12 0 0 0 0 10.64l4.01-3.02Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.44-3.44A11.98 11.98 0 0 0 1.26 6.72l4.01 3.02C6.22 6.9 8.87 4.75 12 4.75Z"
      />
    </svg>
  );
}

function CardSkeleton() {
  return (
    <div className="space-y-4" aria-hidden="true">
      <div className="h-11 w-full animate-pulse bg-white/5" />
      <div className="h-3 w-24 animate-pulse bg-white/5" />
      <div className="h-11 w-full animate-pulse bg-white/5" />
      <div className="h-11 w-full animate-pulse bg-white/5" />
      <div className="h-11 w-full animate-pulse bg-white/10" />
    </div>
  );
}

export function AuthCard({ mode, next, prompt, initialError }: AuthCardProps) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [pending, setPending] = useState<AuthMode | "google" | null>(null);
  const [error, setError] = useState(initialError ?? "");

  const isSignup = mode === "signup";
  const switchHref = `${isSignup ? "/login" : "/signup"}?next=${encodeURIComponent(next)}`;

  useEffect(() => {
    if (!loading && user) {
      router.replace(next);
    }
  }, [loading, user, next, router]);

  async function handleEmailSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const firebase = getFirebase();
    if (!firebase) {
      setError("Firebase isn't configured yet. Add the web app values to .env.");
      return;
    }

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");

    if (!email || !password) {
      setError("Enter your email and password.");
      return;
    }

    if (password.length < 8) {
      setError("Use at least 8 characters for your password.");
      return;
    }

    setError("");
    setPending(mode);

    try {
      if (isSignup) {
        await createUserWithEmailAndPassword(firebase.auth, email, password);
      } else {
        await signInWithEmailAndPassword(firebase.auth, email, password);
      }
      router.replace(next);
    } catch (caught) {
      setError(authErrorMessage(caught));
    } finally {
      setPending(null);
    }
  }

  async function handleGoogle() {
    if (pending) return;

    const firebase = getFirebase();
    if (!firebase) {
      setError("Firebase isn't configured yet. Add the web app values to .env.");
      return;
    }

    setError("");
    setPending("google");

    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });

    try {
      await signInWithPopup(firebase.auth, provider);
      router.replace(next);
    } catch (caught) {
      const code =
        typeof caught === "object" && caught !== null && "code" in caught
          ? String((caught as { code?: unknown }).code ?? "")
          : "";

      if (
        code === "auth/popup-blocked" ||
        code === "auth/operation-not-supported-in-this-environment" ||
        code === "auth/web-storage-unsupported"
      ) {
        try {
          await signInWithRedirect(firebase.auth, provider);
          return;
        } catch (redirectError) {
          setError(authErrorMessage(redirectError));
        }
      } else {
        setError(authErrorMessage(caught));
      }
    } finally {
      setPending(null);
    }
  }

  if (loading) {
    return <CardSkeleton />;
  }

  if (user) {
    return (
      <div className="flex items-center justify-center gap-2 py-10 text-sm text-[#c9c1e2]">
        <Loader2 className="size-4 animate-spin text-[#ffd166]" />
        Taking you to your dashboard…
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-pixel-display text-3xl font-bold leading-tight text-white">
        {isSignup ? "Create your account" : "Welcome back"}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-[#c9c1e2]">
        {isSignup
          ? "Start building your first chatbot in under two minutes."
          : "Sign in to manage your bots and conversations."}
      </p>

      <div className="mt-6">
        {isSignup && prompt && (
        <div className="mb-5 border-2 border-[#8ef0c8]/30 bg-[#8ef0c8]/5 p-3">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#8ef0c8]">
            <MessageSquareQuote className="size-3.5" />
            Saved for your first bot
          </div>
          <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#d8d2e9]">
            “{prompt}”
          </p>
          <p className="mt-1 text-[11px] text-[#a89fc6]">
            We&apos;ll pre-fill the name, instructions and welcome message after
            you sign up.
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={handleGoogle}
        disabled={pending !== null}
        className="flex h-11 w-full items-center justify-center gap-2.5 border-2 border-white/20 bg-white/5 text-sm font-semibold text-white transition-colors hover:border-[#ffd166]/60 hover:text-[#ffd166] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending === "google" ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <GoogleIcon />
        )}
        {pending === "google" ? "Opening Google…" : "Continue with Google"}
      </button>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-white/10" />
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8c84a6]">
          or use email
        </span>
        <span className="h-px flex-1 bg-white/10" />
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 border-2 border-[#ff8a65]/40 bg-[#ff8a65]/10 px-3 py-2.5 text-xs leading-relaxed text-[#ffd8cc]"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleEmailSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="email"
            className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#c9c1e2]"
          >
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            placeholder="you@company.com"
            className="mt-1.5 h-11 w-full border-2 border-white/15 bg-[#070510] px-3 text-base text-white placeholder:text-[#6f6788] outline-none transition-colors focus:border-[#ffd166]"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#c9c1e2]"
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={isSignup ? "new-password" : "current-password"}
            required
            minLength={8}
            placeholder={isSignup ? "At least 8 characters" : "Your password"}
            className="mt-1.5 h-11 w-full border-2 border-white/15 bg-[#070510] px-3 text-base text-white placeholder:text-[#6f6788] outline-none transition-colors focus:border-[#ffd166]"
          />
        </div>

        <button
          type="submit"
          disabled={pending !== null}
          className="flex h-11 w-full items-center justify-center gap-2 border-2 border-[#0b0818] bg-[#ffd166] text-sm font-bold text-[#120d26] pixel-shadow-sm transition-transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-none disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
        >
          {pending === mode ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              {isSignup ? "Creating account…" : "Signing in…"}
            </>
          ) : isSignup ? (
            "Create account"
          ) : (
            "Sign in"
          )}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-[#a89fc6]">
        {isSignup ? "Already have an account?" : "New to BizBot?"}{" "}
        <Link
          href={switchHref}
          className="font-semibold text-[#ffd166] underline decoration-[#ffd166]/40 underline-offset-4 hover:decoration-[#ffd166]"
        >
          {isSignup ? "Sign in" : "Create an account"}
        </Link>
      </p>
      </div>
    </div>
  );
}