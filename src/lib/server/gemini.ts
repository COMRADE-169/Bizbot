import "server-only";

export const EMBEDDING_DIMENSIONS = 768;

const DEFAULT_MODEL =
  process.env.GEMINI_EMBEDDING_MODEL?.trim() || "gemini-embedding-001";

function apiKey(): string {
  const key = process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_AI_API_KEY?.trim();
  if (!key) {
    throw new Error(
      "GEMINI_API_KEY isn't set. Add it to .env so the server can create embeddings."
    );
  }
  return key;
}

export function isEmbeddingConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_AI_API_KEY?.trim());
}

type EmbeddingResponse = {
  embeddings?: Array<{ values?: number[] }>;
  embedding?: { values?: number[] };
  error?: { message?: string };
};

export async function embedQuery(text: string): Promise<number[]> {
  const model = DEFAULT_MODEL;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:embedContent`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey(),
    },
    body: JSON.stringify({
      model: `models/${model}`,
      content: { parts: [{ text }] },
      taskType: "RETRIEVAL_QUERY",
      outputDimensionality: EMBEDDING_DIMENSIONS,
    }),
    signal: AbortSignal.timeout(30_000),
  });

  const payload = (await response.json().catch(() => null)) as EmbeddingResponse | null;

  if (!response.ok) {
    throw new Error(payload?.error?.message || `Gemini query embedding failed (${response.status}).`);
  }

  const values = payload?.embedding?.values ?? [];
  if (values.length !== EMBEDDING_DIMENSIONS) {
    throw new Error(
      `Query embedding has ${values.length} dimensions; expected ${EMBEDDING_DIMENSIONS}.`
    );
  }

  return values;
}

async function embedBatch(texts: string[]): Promise<number[][]> {
  const model = DEFAULT_MODEL;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:batchEmbedContents`;

  const body = {
    requests: texts.map((text) => ({
      model: `models/${model}`,
      content: { parts: [{ text }] },
      taskType: "RETRIEVAL_DOCUMENT",
      outputDimensionality: EMBEDDING_DIMENSIONS,
    })),
  };

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey(),
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(60_000),
  });

  const payload = (await response.json().catch(() => null)) as EmbeddingResponse | null;

  if (!response.ok) {
    throw new Error(
      payload?.error?.message || `Gemini embedding request failed (${response.status}).`
    );
  }

  const embeddings = payload?.embeddings ?? [];
  if (embeddings.length !== texts.length) {
    throw new Error("Gemini returned an unexpected number of embeddings.");
  }

  return embeddings.map((item, index) => {
    const values = item.values ?? [];
    if (values.length !== EMBEDDING_DIMENSIONS) {
      throw new Error(
        `Embedding ${index} has ${values.length} dimensions; expected ${EMBEDDING_DIMENSIONS}. Check GEMINI_EMBEDDING_MODEL.`
      );
    }
    return values;
  });
}

export async function embedTexts(texts: string[]): Promise<number[][]> {
  const output: number[][] = [];
  const batchSize = 50;

  for (let index = 0; index < texts.length; index += batchSize) {
    const batch = texts.slice(index, index + batchSize);
    output.push(...(await embedBatch(batch)));
  }

  return output;
}
