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