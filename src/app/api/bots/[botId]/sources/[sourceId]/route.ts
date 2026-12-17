import { NextResponse } from "next/server";

import { isAdminConfigured, verifyRequestUser } from "@/lib/server/firebase-admin";
import { deleteBotSource, TrainingError } from "@/lib/server/training";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ botId: string; sourceId: string }> }
) {
  const { botId, sourceId } = await params;

  if (!isAdminConfigured()) {
    return NextResponse.json(
      { error: "Server credentials aren't configured." },
      { status: 503 }
    );
  }

  const auth = await verifyRequestUser(request);
  if (!auth) {
    return NextResponse.json({ error: "Sign in again to delete this source." }, { status: 401 });
  }

  try {
    await deleteBotSource(botId, auth.uid, sourceId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof TrainingError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Couldn't delete that source." }, { status: 500 });
  }
}
