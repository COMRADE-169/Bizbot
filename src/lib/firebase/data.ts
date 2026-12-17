import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type DocumentData,
  type Firestore,
  type QueryDocumentSnapshot,
} from "firebase/firestore";

import {
  fieldNullableString,
  fieldString,
  fieldTimestamp,
} from "@/lib/firebase/format";
import type { BotRecord, BotStatus, Plan, UserProfile } from "@/lib/firebase/types";
import type { BotSource, SourceKind, SourceStatus } from "@/lib/firebase/source-types";

const BOT_STATUSES: BotStatus[] = ["draft", "training", "ready", "paused"];
const PLANS: Plan[] = ["starter", "growth", "scale"];

function toBotStatus(value: string): BotStatus {
  return (BOT_STATUSES as string[]).includes(value)
    ? (value as BotStatus)
    : "draft";
}

function toPlan(value: string): Plan {
  return (PLANS as string[]).includes(value) ? (value as Plan) : "starter";
}

function toBot(
  snapshot: QueryDocumentSnapshot<DocumentData>
): BotRecord {
  const data = snapshot.data();

  return {
    id: snapshot.id,
    userId: fieldString(data, "userId"),
    name: fieldString(data, "name"),
    instructions: fieldString(data, "instructions"),
    welcomeMessage: fieldString(data, "welcomeMessage"),
    websiteUrl: fieldNullableString(data, "websiteUrl"),
    status: toBotStatus(fieldString(data, "status")),
    createdAt: fieldTimestamp(data, "createdAt"),
    updatedAt: fieldTimestamp(data, "updatedAt"),
  };
}

export async function getProfile(
  db: Firestore,
  uid: string
): Promise<UserProfile | null> {
  const snapshot = await getDoc(doc(db, "users", uid));
  if (!snapshot.exists()) return null;

  const data = snapshot.data();

  return {
    id: snapshot.id,
    email: fieldString(data, "email"),
    displayName: fieldString(data, "displayName"),
    plan: toPlan(fieldString(data, "plan")),
    createdAt: fieldTimestamp(data, "createdAt"),
  };
}

export async function listBots(
  db: Firestore,
  uid: string
): Promise<BotRecord[]> {
  const snapshot = await getDocs(
    query(collection(db, "bots"), where("userId", "==", uid))
  );

  return snapshot.docs
    .map(toBot)
    .sort(
      (a, b) =>
        (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)
    );
}

export type NewBotInput = {
  name: string;
  instructions: string;
  welcomeMessage: string;
  websiteUrl: string | null;
};

export async function createBot(
  db: Firestore,
  uid: string,
  input: NewBotInput
): Promise<string> {
  const ref = await addDoc(collection(db, "bots"), {
    userId: uid,
    name: input.name,
    instructions: input.instructions,
    welcomeMessage: input.welcomeMessage,
    websiteUrl: input.websiteUrl,
    status: "draft",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return ref.id;
}

export async function updateBotStatus(
  db: Firestore,
  botId: string,
  status: BotStatus
): Promise<void> {
  await updateDoc(doc(db, "bots", botId), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteBot(
  db: Firestore,
  botId: string
): Promise<void> {
  await deleteDoc(doc(db, "bots", botId));
}

export async function getBot(
  db: Firestore,
  botId: string
): Promise<BotRecord | null> {
  const snapshot = await getDoc(doc(db, "bots", botId));
  if (!snapshot.exists()) return null;
  return toBot(snapshot as QueryDocumentSnapshot<DocumentData>);
}

const SOURCE_KINDS: SourceKind[] = ["text", "pdf", "url"];
const SOURCE_STATUSES: SourceStatus[] = ["processing", "ready", "failed"];

function toSourceKind(value: string): SourceKind {
  return (SOURCE_KINDS as string[]).includes(value) ? (value as SourceKind) : "text";
}

function toSourceStatus(value: string): SourceStatus {
  return (SOURCE_STATUSES as string[]).includes(value)
    ? (value as SourceStatus)
    : "processing";
}

export async function listSources(
  db: Firestore,
  botId: string
): Promise<BotSource[]> {
  const snapshot = await getDocs(collection(db, "bots", botId, "sources"));

  return snapshot.docs
    .map((item) => {
      const data = item.data();
      return {
        id: item.id,
        botId,
        kind: toSourceKind(fieldString(data, "kind")),
        title: fieldString(data, "title") || "Untitled source",
        status: toSourceStatus(fieldString(data, "status")),
        charCount: typeof data.charCount === "number" ? data.charCount : 0,
        chunkCount: typeof data.chunkCount === "number" ? data.chunkCount : 0,
        error: fieldNullableString(data, "error"),
        createdAt: fieldTimestamp(data, "createdAt"),
        updatedAt: fieldTimestamp(data, "updatedAt"),
      };
    })
    .sort(
      (a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)
    );
}

export async function countByUser(
  db: Firestore,
  collectionName: "conversations" | "messages",
  uid: string
): Promise<number> {
  const snapshot = await getCountFromServer(
    query(
      collection(db, collectionName),
      where("userId", "==", uid)
    )
  );

  return snapshot.data().count;
}