// Firestore lives in its own module so pages that only need the login state
// (lib/auth → lib/firebase) don't download the Firestore SDK.
import { getFirestore, type Firestore } from "firebase/firestore";
import { getApp } from "./firebase";

let db: Firestore | null = null;

export function getFirebaseDb(): Firestore | null {
  if (db) return db;
  const firebaseApp = getApp();
  if (!firebaseApp) return null;
  db = getFirestore(firebaseApp);
  return db;
}
