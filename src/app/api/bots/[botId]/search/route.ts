import { NextResponse } from "next/server";

import { isAdminConfigured, verifyRequestUser } from "@/lib/server/firebase-admin";
import { isEmbeddingConfigured } from "@/lib/server/gemini";
import { searchBotKnowledge, TrainingError } from "@/lib/server/training";

export const runtime = "nodejs";
export const maxDuration = 30;
export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ botId: string }> }
) {
  const { botId } = await params;

  if (!isAdminConfigured() || !isEmbeddingConfigured()) {
    return NextResponse.json(
      { error: "Vector search isn't configured on the server yet." },
      { status: 503 }
    );
  }

  const auth = await verifyRequestUser(request);
  if (!auth) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { query?: string } | null;
  const query = String(body?.query ?? "").trim();

  try {
    const matches = await searchBotKnowledge(botId, auth.uid, query);
    return NextResponse.json({ matches });
  } catch (error) {
    if (error instanceof TrainingError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Search failed. Try again." }, { status: 500 });
  }
}
