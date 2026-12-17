import "server-only";

import { cert, getApp, getApps, initializeApp, type App } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

type ServiceAccount = {
  projectId?: string;
  clientEmail?: string;
  privateKey?: string;
};

function parseServiceAccount(): ServiceAccount | null {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT?.trim();
  const base64 = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64?.trim();

  try {
    if (raw) {
      return JSON.parse(raw) as ServiceAccount;
    }

    if (base64) {
      return JSON.parse(Buffer.from(base64, "base64").toString("utf8")) as ServiceAccount;
    }
  } catch {
    return null;
  }

  return null;
}

export function isAdminConfigured(): boolean {
  const account = parseServiceAccount();
  if (account?.projectId && account.clientEmail && account.privateKey) {
    return true;
  }

  return Boolean(
    process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      process.env.FIREBASE_PRIVATE_KEY
  );
}

function getAdminApp(): App {
  if (getApps().length) return getApp();

  const account = parseServiceAccount();

  if (account?.projectId && account.clientEmail && account.privateKey) {
    return initializeApp({
      credential: cert({
        projectId: account.projectId,
        clientEmail: account.clientEmail,
        privateKey: account.privateKey.replace(/\\n/g, "\n"),
      }),
      projectId: account.projectId,
    });
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (projectId && clientEmail && privateKey) {
    return initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey: privateKey.replace(/\\n/g, "\n"),
      }),
      projectId,
    });
  }

  throw new Error(
    "Firebase Admin isn't configured. Set FIREBASE_SERVICE_ACCOUNT or FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY."
  );
}

export function getAdminDb(): Firestore {
  return getFirestore(getAdminApp());
}

export async function verifyRequestUser(
  request: Request
): Promise<{ uid: string } | null> {
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token) return null;

  const { getAuth } = await import("firebase-admin/auth");

  try {
    const decoded = await getAuth(getAdminApp()).verifyIdToken(token);
    return { uid: decoded.uid };
  } catch {
    return null;
  }
}
