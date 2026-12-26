import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const firebaseAuth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const user = firebaseAuth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: user?.uid ?? null,
      email: user?.email ?? null,
      emailVerified: user?.emailVerified ?? null,
      isAnonymous: user?.isAnonymous ?? null,
      tenantId: user?.tenantId ?? null,
      providerInfo:
        user?.providerData?.map((provider) => ({
          providerId: provider.providerId ?? null,
          email: provider.email ?? null,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function signInWithGooglePopup() {
  return signInWithPopup(firebaseAuth, googleProvider);
}

export async function signOutGoogle() {
  return firebaseSignOut(firebaseAuth);
}

// ============================================================================
// Defensive Blueprint Validation Helpers (Synced with firebase-blueprint.json)
// ============================================================================
export const FIRESTORE_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const FIRESTORE_HTTPS_URL_PATTERN = /^(https:\/\/.*|)$/;
export const FIRESTORE_RELATIVE_URL_PATTERN = /^\/[^\s]*$/;

export function isValidFirestoreId(id: string): boolean {
  return typeof id === 'string' && id.length >= 1 && id.length <= 128 && FIRESTORE_ID_PATTERN.test(id);
}

export function sanitizeId(raw: string, fallback = 'item'): string {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 128);
  return cleaned.length >= 1 ? cleaned : fallback;
}

export function clampString(raw: string, maxLength: number): string {
  return String(raw ?? '').trim().slice(0, maxLength);
}

export function sanitizePhotoUrl(raw: string | null | undefined): string {
  const value = clampString(raw || '', 500);
  return FIRESTORE_HTTPS_URL_PATTERN.test(value) ? value : '';
}

export function sanitizeRelativeUrl(raw: string): string {
  const value = clampString(raw || '/', 300);
  return FIRESTORE_RELATIVE_URL_PATTERN.test(value) ? value : '/';
}

// Startup connectivity check (runs once on module load in browser)
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

if (typeof window !== 'undefined') {
  void testConnection();
}
