import { getFirebase } from "@/lib/firebase/client";
import type { VectorMatch } from "@/lib/firebase/source-types";

async function authHeader(): Promise<string | null> {
  const firebase = getFirebase();
  if (!firebase?.auth.currentUser) return null;
  const token = await firebase.auth.currentUser.getIdToken();
  return `Bearer ${token}`;
}

async function readError(response: Response): Promise<string> {
  const payload = (await response.json().catch(() => null)) as
    | { error?: string }
    | null;
  return payload?.error || `Request failed (${response.status}).`;
}

export type TrainResponse = {
  sourceId: string;
  chunkCount: number;
  charCount: number;
};

export async function trainWithText(
  botId: string,
  text: string
): Promise<TrainResponse> {
  return sendJson(botId, { kind: "text", text });
}

export async function trainWithUrl(
  botId: string,
  url: string
): Promise<TrainResponse> {
  return sendJson(botId, { kind: "url", url });
}

async function sendJson(
  botId: string,
  body: Record<string, string>
): Promise<TrainResponse> {
  const auth = await authHeader();
  if (!auth) throw new Error("Sign in again to train this bot.");

  const response = await fetch(`/api/bots/${botId}/train`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: auth },
    body: JSON.stringify(body),
  });

  if (!response.ok) throw new Error(await readError(response));
  return (await response.json()) as TrainResponse;
}

export async function trainWithPdf(
  botId: string,
  file: File
): Promise<TrainResponse> {
  const auth = await authHeader();
  if (!auth) throw new Error("Sign in again to train this bot.");

  const form = new FormData();
  form.set("kind", "pdf");
  form.set("file", file);

  const response = await fetch(`/api/bots/${botId}/train`, {
    method: "POST",
    headers: { Authorization: auth },
    body: form,
  });

  if (!response.ok) throw new Error(await readError(response));
  return (await response.json()) as TrainResponse;
}

export async function deleteSource(
  botId: string,
  sourceId: string
): Promise<void> {
  const auth = await authHeader();
  if (!auth) throw new Error("Sign in again to delete this source.");

  const response = await fetch(`/api/bots/${botId}/sources/${sourceId}`, {
    method: "DELETE",
    headers: { Authorization: auth },
  });

  if (!response.ok) throw new Error(await readError(response));
}

export async function searchKnowledge(
  botId: string,
  query: string
): Promise<VectorMatch[]> {
  const auth = await authHeader();
  if (!auth) throw new Error("Sign in again to search this bot.");

  const response = await fetch(`/api/bots/${botId}/search`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: auth },
    body: JSON.stringify({ query }),
  });

  if (!response.ok) throw new Error(await readError(response));
  const payload = (await response.json()) as { matches?: VectorMatch[] };
  return payload.matches ?? [];
}
