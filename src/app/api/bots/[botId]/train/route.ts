import { NextResponse } from "next/server";

import { isAdminConfigured, verifyRequestUser } from "@/lib/server/firebase-admin";
import { isEmbeddingConfigured } from "@/lib/server/gemini";
import { trainBotSource, TrainingError, type TrainInput } from "@/lib/server/training";

export const runtime = "nodejs";
export const maxDuration = 60;
export const dynamic = "force-dynamic";

const MAX_PDF_BYTES = 10 * 1024 * 1024;

function badRequest(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ botId: string }> }
) {
  const { botId } = await params;

  if (!isAdminConfigured()) {
    return badRequest(
      "Training isn't configured on the server. Add the Firebase admin credentials first.",
      503
    );
  }

  if (!isEmbeddingConfigured()) {
    return badRequest(
      "Training isn't configured on the server. Add GEMINI_API_KEY first.",
      503
    );
  }

  const auth = await verifyRequestUser(request);
  if (!auth) return badRequest("Sign in again to train this bot.", 401);

  const contentType = request.headers.get("content-type") ?? "";
  let input: TrainInput;

  try {
    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      const kind = String(form.get("kind") ?? "");

      if (kind !== "pdf") {
        return badRequest("Unsupported upload. Use text, url or pdf.");
      }

      const file = form.get("file");
      if (!(file instanceof File)) {
        return badRequest("Choose a PDF file to upload.");
      }
      if (file.size === 0) return badRequest("That PDF is empty.");
      if (file.size > MAX_PDF_BYTES) {
        return badRequest("PDFs must be 10 MB or smaller.");
      }
      if (!/\.pdf$/i.test(file.name) && file.type !== "application/pdf") {
        return badRequest("Only PDF files are supported.");
      }

      input = {
        kind: "pdf",
        file: {
          name: file.name,
          data: new Uint8Array(await file.arrayBuffer()),
        },
      };
    } else {
      const body = (await request.json().catch(() => null)) as
        | { kind?: string; text?: string; url?: string }
        | null;

      if (!body) return badRequest("Invalid training request.");

      if (body.kind === "text") {
        input = { kind: "text", text: String(body.text ?? "") };
      } else if (body.kind === "url") {
        input = { kind: "url", url: String(body.url ?? "") };
      } else {
        return badRequest("Choose pasted text, a website URL or a PDF.");
      }
    }

    const result = await trainBotSource(botId, auth.uid, input);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof TrainingError) {
      return badRequest(error.message, error.status);
    }

    const message =
      error instanceof Error ? error.message : "Training failed. Try again.";
    return badRequest(message, 500);
  }
}
