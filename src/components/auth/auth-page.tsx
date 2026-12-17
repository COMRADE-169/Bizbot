"use client";

import { useEffect, useState } from "react";

import { AuthCard } from "@/components/auth/auth-card";
import { AuthShell } from "@/components/auth/auth-shell";
import { readPendingPrompt } from "@/lib/bot-prompt";

export function AuthPage({
  mode,
  next,
}: {
  mode: "login" | "signup";
  next: string;
}) {
  const [prompt, setPrompt] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (mode === "signup") {
      setPrompt(readPendingPrompt() ?? undefined);
    }
  }, [mode]);

  return (
    <AuthShell>
      <AuthCard mode={mode} next={next} prompt={prompt} />
    </AuthShell>
  );
}