import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

import { getFirebaseConfig } from "@/lib/firebase/config";

type FirebaseServices = {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
};

let services: FirebaseServices | null = null;

export function getFirebase(): FirebaseServices | null {
  const config = getFirebaseConfig();
  if (!config) return null;

  if (!services) {
    const app = getApps().length ? getApp() : initializeApp(config);
    services = {
      app,
      auth: getAuth(app),
      db: getFirestore(app),
    };
  }

  return services;
}