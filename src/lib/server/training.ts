import "server-only";

import { FieldValue } from "firebase-admin/firestore";

import { getAdminDb } from "@/lib/server/firebase-admin";
import { embedQuery, embedTexts } from "@/lib/server/gemini";
import {
  chunkText,
  extractPdfText,
  fetchWebsiteText,
  type SourceKind,
} from "@/lib/server/extract";

export type TrainInput = {
  kind: SourceKind;
  text?: string;
  url?: string;
  file?: { name: string; data: Uint8Array };
};

export class TrainingError extends Error {
  status: number;

  constructor(message: string, status = 422) {
    super(message);
    this.status = status;
  }
}

export type SourceStatus = "processing" | "ready" | "failed";

type BotSnapshotShape = {
  status?: string;
};

async function assertOwnedBot(botId: string, uid: string) {
  const db = getAdminDb();
  const botRef = db.collection("bots").doc(botId);
  const snapshot = await botRef.get();

  if (!snapshot.exists || snapshot.get("userId") !== uid) {
    throw new TrainingError("Bot not found.", 404);
  }

  return { botRef, status: (snapshot.data() as BotSnapshotShape).status ?? "draft" };
}

function titleFor(input: TrainInput): string {
  if (input.kind === "pdf") return input.file?.name || "Uploaded PDF";
  if (input.kind === "url") {
    try {
      return new URL(/^https?:\/\//i.test(input.url ?? "") ? input.url! : `https://${input.url}`).hostname;
    } catch {
      return "Website";
    }
  }
  const firstLine = (input.text ?? "").trim().split(/\n/)[0] ?? "";
  return firstLine.slice(0, 80) || "Pasted text";
}

async function extractSourceText(input: TrainInput): Promise<string> {
  if (input.kind === "text") {
    if (!input.text || input.text.trim().length < 20) {
      throw new TrainingError("Paste at least a couple of sentences to train on.");
    }
    return input.text;
  }

  if (input.kind === "url") {
    if (!input.url) throw new TrainingError("Enter a website address.");
    return fetchWebsiteText(input.url);
  }

  if (input.kind === "pdf") {
    if (!input.file) throw new TrainingError("Choose a PDF to upload.");
    return extractPdfText(input.file.data);
  }

  throw new TrainingError("Unsupported source type.");
}

export async function trainBotSource(
  botId: string,
  uid: string,
  input: TrainInput
): Promise<{ sourceId: string; chunkCount: number; charCount: number }> {
  const db = getAdminDb();
  const { botRef, status: previousStatus } = await assertOwnedBot(botId, uid);

  const sourceRef = botRef.collection("sources").doc();
  const title = titleFor(input);

  await botRef.update({ status: "training", updatedAt: FieldValue.serverTimestamp() });
  await sourceRef.set({
    userId: uid,
    botId,
    kind: input.kind,
    title,
    status: "processing" satisfies SourceStatus,
    charCount: 0,
    chunkCount: 0,
    error: null,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  try {
    const rawText = await extractSourceText(input);
    const chunks = chunkText(rawText);

    if (!chunks.length) {
      throw new TrainingError("We couldn't find enough readable text in that source.");
    }

    const embeddings = await embedTexts(chunks);
    const chunksRef = botRef.collection("chunks");
    const batchSize = 400;

    for (let start = 0; start < chunks.length; start += batchSize) {
      const batch = db.batch();
      const slice = chunks.slice(start, start + batchSize);

      slice.forEach((chunk, offset) => {
        const chunkRef = chunksRef.doc();
        batch.set(chunkRef, {
          userId: uid,
          botId,
          sourceId: sourceRef.id,
          chunkIndex: start + offset,
          text: chunk,
          embedding: FieldValue.vector(embeddings[start + offset]),
          createdAt: FieldValue.serverTimestamp(),
        });
      });

      await batch.commit();
    }

    await sourceRef.update({
      status: "ready" satisfies SourceStatus,
      charCount: rawText.length,
      chunkCount: chunks.length,
      error: null,
      updatedAt: FieldValue.serverTimestamp(),
    });

    await botRef.update({
      status: previousStatus === "paused" ? "paused" : "ready",
      updatedAt: FieldValue.serverTimestamp(),
    });

    return { sourceId: sourceRef.id, chunkCount: chunks.length, charCount: rawText.length };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Training failed. Try again.";

    await sourceRef.update({
      status: "failed" satisfies SourceStatus,
      error: message,
      updatedAt: FieldValue.serverTimestamp(),
    });

    await botRef.update({
      status: previousStatus === "paused" ? "paused" : "draft",
      updatedAt: FieldValue.serverTimestamp(),
    });

    throw error instanceof TrainingError
      ? error
      : new TrainingError(message);
  }
}

export async function deleteBotSource(
  botId: string,
  uid: string,
  sourceId: string
): Promise<void> {
  const db = getAdminDb();
  const { botRef } = await assertOwnedBot(botId, uid);
  const sourceRef = botRef.collection("sources").doc(sourceId);
  const sourceSnapshot = await sourceRef.get();

  if (!sourceSnapshot.exists || sourceSnapshot.get("userId") !== uid) {
    throw new TrainingError("Source not found.", 404);
  }

  const chunks = await botRef.collection("chunks").where("sourceId", "==", sourceId).get();

  let batch = db.batch();
  let pending = 0;

  for (const chunk of chunks.docs) {
    batch.delete(chunk.ref);
    pending += 1;

    if (pending === 400) {
      await batch.commit();
      batch = db.batch();
      pending = 0;
    }
  }

  if (pending > 0) await batch.commit();

  await sourceRef.delete();
}

export type ChunkMatch = {
  id: string;
  text: string;
  sourceId: string;
  distance: number | null;
};

export async function searchBotKnowledge(
  botId: string,
  uid: string,
  query: string,
  limit = 5
): Promise<ChunkMatch[]> {
  await assertOwnedBot(botId, uid);

  if (!query.trim()) {
    throw new TrainingError("Enter a question to search your knowledge base.");
  }

  const vector = await embedQuery(query);
  const db = getAdminDb();

  const snapshot = await db
    .collection("bots")
    .doc(botId)
    .collection("chunks")
    .findNearest({
      vectorField: "embedding",
      queryVector: vector,
      limit: Math.min(Math.max(limit, 1), 20),
      distanceMeasure: "COSINE",
      distanceResultField: "vectorDistance",
    })
    .get();

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    text: String(doc.get("text") ?? ""),
    sourceId: String(doc.get("sourceId") ?? ""),
    distance:
      typeof doc.get("vectorDistance") === "number"
        ? (doc.get("vectorDistance") as number)
        : null,
  }));
}
