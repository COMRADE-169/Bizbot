import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Database, KeyRound } from "lucide-react";

import { PixelBot } from "@/components/landing/pixel-bot";
import { FIREBASE_ENV_NAMES, SERVER_ENV_NAMES } from "@/lib/firebase/config";

export function SetupScreen() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#070510] px-5 py-10 text-[#f4f1ff]">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
        <Image
          src="/landscape.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="pixelated object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#070510]/82" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070510]/95 via-[#070510]/70 to-[#070510]/95" />
        <div className="scanlines absolute inset-0 opacity-40" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-2xl flex-col justify-center">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2.5 self-center"
          aria-label="BizBot home"
        >
          <span className="flex size-9 items-center justify-center border-2 border-white/15 bg-[#0d0a1e] pixel-shadow-sm">
            <PixelBot className="size-6" />
          </span>
          <span className="font-pixel text-[14px] text-white">BizBot</span>
        </Link>

        <div className="border-2 border-white/15 bg-[#0b0818]/95 p-6 pixel-shadow sm:p-8">
          <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#ffd166]">
            <span className="size-1.5 animate-blink bg-[#ffd166]" />
            Setup needed
          </p>
          <h1 className="mt-4 font-pixel-display text-3xl font-bold leading-tight text-white sm:text-4xl">
            Connect Firebase to continue
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#c9c1e2]">
            Accounts, bots and analytics use Firebase Auth and Firestore. Add
            your Firebase web app values to <code className="text-[#8ef0c8]">.env</code>,
            restart the dev server, then sign up.
          </p>

          <div className="mt-6 border-2 border-white/10 bg-[#070510] p-4">
            <div className="flex items-center gap-2 text-[#8ef0c8]">
              <KeyRound className="size-4" />
              <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
                Environment variables
              </span>
            </div>
            <ul className="mt-3 space-y-1.5 font-mono text-[11px] leading-relaxed text-[#d8d2e9]">
              {FIREBASE_ENV_NAMES.map((name) => (
                <li key={name} className="break-all">
                  {name}=
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-[#a89fc6]">
              Firebase Console → Project settings → General → Your apps → Web
              app → SDK setup and configuration → Config.
            </p>
          </div>

          <div className="mt-4 border-2 border-white/10 bg-[#070510] p-4">
            <div className="flex items-center gap-2 text-[#ffd166]">
              <KeyRound className="size-4" />
              <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
                Server-only training keys
              </span>
            </div>
            <ul className="mt-3 space-y-1.5 font-mono text-[11px] leading-relaxed text-[#d8d2e9]">
              {SERVER_ENV_NAMES.map((name) => (
                <li key={name} className="break-all">
                  {name}=
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-[#a89fc6]">
              Add these to <code className="text-[#8ef0c8]">.env</code> (never
              with a NEXT_PUBLIC_ prefix). Gemini key: Google AI Studio → API
              keys. Firebase admin values: Project settings → Service accounts →
              Generate new private key.
            </p>
          </div>

          <div className="mt-4 border-2 border-white/10 bg-[#070510] p-4">
            <div className="flex items-center gap-2 text-[#ffd166]">
              <Database className="size-4" />
              <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
                Auth and rules
              </span>
            </div>
            <ol className="mt-3 list-decimal space-y-2 pl-4 text-xs leading-relaxed text-[#c9c1e2]">
              <li>
                Authentication → Sign-in method: enable{" "}
                <span className="text-white">Email/Password</span> and{" "}
                <span className="text-white">Google</span>.
              </li>
              <li>
                Authentication → Settings → Authorized domains: add this
                preview&apos;s domain.
              </li>
              <li>
                Publish <code className="text-[#8ef0c8]">firestore.rules</code>{" "}
                with{" "}
                <code className="text-[#8ef0c8]">
                  firebase deploy --only firestore:rules
                </code>{" "}
                or paste them into Firestore → Rules.
              </li>
            </ol>
          </div>

          <Link
            href="/"
            className="mt-6 inline-flex h-10 items-center gap-2 border-2 border-white/20 bg-white/5 px-4 text-sm font-semibold text-white transition-colors hover:border-[#ffd166]/60 hover:text-[#ffd166]"
          >
            <ArrowLeft className="size-4" />
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}