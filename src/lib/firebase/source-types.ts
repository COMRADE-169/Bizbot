import type { Timestamp } from "firebase/firestore";

export type SourceKind = "text" | "pdf" | "url";

export type SourceStatus = "processing" | "ready" | "failed";

export type BotSource = {
  id: string;
  botId: string;
  kind: SourceKind;
  title: string;
  status: SourceStatus;
  charCount: number;
  chunkCount: number;
  error: string | null;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
};

export type VectorMatch = {
  id: string;
  text: string;
  sourceId: string;
  distance: number | null;
};
