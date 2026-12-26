import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { Locale } from '../data/types';
import {
  clampString,
  db,
  firebaseAuth,
  handleFirestoreError,
  isValidFirestoreId,
  OperationType,
  sanitizeId,
  sanitizePhotoUrl,
  sanitizeRelativeUrl,
  signInWithGooglePopup,
  signOutGoogle,
} from '../lib/firebase';

export interface FirebaseUserProfile {
  ownerId: string;
  displayName: string;
  photoUrl: string;
  accountType: 'individual' | 'business';
  locale: Locale;
  role: 'individual_user';
}

export interface FirebasePrivateInfo {
  ownerId: string;
  email: string;
  phone: string;
  organizationName: string;
  taxCode: string;
}

export interface FirebaseBookmark {
  id: string;
  ownerId: string;
  targetType: 'product' | 'company' | 'service' | 'space' | 'tool' | 'page';
  targetId: string;
  title: string;
  url: string;
}

export interface FirebaseTask {
  id: string;
  ownerId: string;
  title: string;
  status: 'todo' | 'in_progress' | 'completed';
  notes: string;
}

interface FirebaseContextValue {
  authReady: boolean;
  user: User | null;
  isFirebaseSignedIn: boolean;
  profile: FirebaseUserProfile | null;
  privateInfo: FirebasePrivateInfo | null;
  bookmarks: FirebaseBookmark[];
  tasks: FirebaseTask[];
  syncLoading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<{ ok: boolean; email?: string; message?: string }>;
  signOut: () => Promise<void>;
  refreshWorkspace: () => Promise<void>;
  updateProfileInfo: (input: {
    displayName: string;
    accountType: 'individual' | 'business';
    locale: Locale;
    phone?: string;
    organizationName?: string;
    taxCode?: string;
  }) => Promise<boolean>;
  addBookmark: (input: {
    targetType: FirebaseBookmark['targetType'];
    targetId: string;
    title: string;
    url: string;
  }) => Promise<boolean>;
  removeBookmark: (bookmarkId: string) => Promise<boolean>;
  addTask: (title: string, notes?: string) => Promise<boolean>;
  updateTaskStatus: (taskId: string, status: FirebaseTask['status']) => Promise<boolean>;
  deleteTask: (taskId: string) => Promise<boolean>;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<FirebaseUserProfile | null>(null);
  const [privateInfo, setPrivateInfo] = useState<FirebasePrivateInfo | null>(null);
  const [bookmarks, setBookmarks] = useState<FirebaseBookmark[]>([]);
  const [tasks, setTasks] = useState<FirebaseTask[]>([]);
  const [syncLoading, setSyncLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const ensureAndLoadUserData = useCallback(async (fbUser: User) => {
    if (!fbUser.emailVerified || !isValidFirestoreId(fbUser.uid)) {
      return;
    }
    setSyncLoading(true);
    setAuthError(null);
    const uid = fbUser.uid;
    const profilePath = `users/${uid}`;
    const privatePath = `users/${uid}/private/info`;
    try {
      const profileRef = doc(db, 'users', uid);
      let snap;
      try {
        snap = await getDoc(profileRef);
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, profilePath);
      }

      if (!snap.exists()) {
        const nextProfile: FirebaseUserProfile = {
          ownerId: uid,
          displayName: clampString(fbUser.displayName || fbUser.email?.split('@')[0] || 'Member', 120) || 'Member',
          photoUrl: sanitizePhotoUrl(fbUser.photoURL),
          accountType: 'individual',
          locale: 'vi',
          role: 'individual_user',
        };
        try {
          await setDoc(profileRef, {
            ...nextProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, profilePath);
        }
        setProfile(nextProfile);
      } else {
        const d = snap.data();
        setProfile({
          ownerId: uid,
          displayName: String(d.displayName || ''),
          photoUrl: String(d.photoUrl || ''),
          accountType: d.accountType === 'business' ? 'business' : 'individual',
          locale: ['vi', 'en', 'zh', 'ja', 'ko'].includes(String(d.locale)) ? (d.locale as Locale) : 'vi',
          role: 'individual_user',
        });
      }

      // Split private PII doc
      const privateRef = doc(db, 'users', uid, 'private', 'info');
      let pSnap;
      try {
        pSnap = await getDoc(privateRef);
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, privatePath);
      }
      if (!pSnap.exists() && fbUser.email) {
        const nextPrivate: FirebasePrivateInfo = {
          ownerId: uid,
          email: clampString(fbUser.email, 254),
          phone: '',
          organizationName: '',
          taxCode: '',
        };
        try {
          await setDoc(privateRef, {
            ...nextPrivate,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, privatePath);
        }
        setPrivateInfo(nextPrivate);
      } else if (pSnap.exists()) {
        const pd = pSnap.data();
        setPrivateInfo({
          ownerId: uid,
          email: String(pd.email || fbUser.email || ''),
          phone: String(pd.phone || ''),
          organizationName: String(pd.organizationName || ''),
          taxCode: String(pd.taxCode || ''),
        });
      }

      // Bounded one-time reads for bookmarks & tasks
      const bookmarksPath = `users/${uid}/bookmarks`;
      try {
        const bmQuery = query(collection(db, 'users', uid, 'bookmarks'), where('ownerId', '==', uid), limit(50));
        const bmSnap = await getDocs(bmQuery);
        setBookmarks(
          bmSnap.docs.map((item) => {
            const data = item.data();
            return {
              id: item.id,
              ownerId: String(data.ownerId || uid),
              targetType: (data.targetType as FirebaseBookmark['targetType']) || 'page',
              targetId: String(data.targetId || item.id),
              title: String(data.title || ''),
              url: String(data.url || '/'),
            };
          })
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, bookmarksPath);
      }

      const tasksPath = `users/${uid}/tasks`;
      try {
        const tQuery = query(collection(db, 'users', uid, 'tasks'), where('ownerId', '==', uid), limit(50));
        const tSnap = await getDocs(tQuery);
        setTasks(
          tSnap.docs.map((item) => {
            const data = item.data();
            return {
              id: item.id,
              ownerId: String(data.ownerId || uid),
              title: String(data.title || ''),
              status: (data.status as FirebaseTask['status']) || 'todo',
              notes: String(data.notes || ''),
            };
          })
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, tasksPath);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : String(err));
    } finally {
      setSyncLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(firebaseAuth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setProfile(null);
        setPrivateInfo(null);
        setBookmarks([]);
        setTasks([]);
        setAuthError(null);
        return;
      }
      void ensureAndLoadUserData(nextUser);
    });
    return unsubscribe;
  }, [ensureAndLoadUserData]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      const cred = await signInWithGooglePopup();
      if (cred.user) {
        await ensureAndLoadUserData(cred.user);
      }
      return { ok: true, email: cred.user?.email || undefined };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Google sign-in failed.';
      setAuthError(message);
      return { ok: false, message };
    }
  }, [ensureAndLoadUserData]);

  const signOut = useCallback(async () => {
    await signOutGoogle();
    setProfile(null);
    setPrivateInfo(null);
    setBookmarks([]);
    setTasks([]);
    setAuthError(null);
  }, []);

  const refreshWorkspace = useCallback(async () => {
    if (user) {
      await ensureAndLoadUserData(user);
    }
  }, [ensureAndLoadUserData, user]);

  const updateProfileInfo = useCallback(
    async (input: {
      displayName: string;
      accountType: 'individual' | 'business';
      locale: Locale;
      phone?: string;
      organizationName?: string;
      taxCode?: string;
    }) => {
      if (!user || !user.emailVerified || !profile) return false;
      const uid = user.uid;
      const safeName = clampString(input.displayName, 120);
      if (!safeName) return false;

      const profilePath = `users/${uid}`;
      try {
        await updateDoc(doc(db, 'users', uid), {
          displayName: safeName,
          photoUrl: sanitizePhotoUrl(user.photoURL),
          accountType: input.accountType,
          locale: input.locale,
          updatedAt: serverTimestamp(),
        });
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                displayName: safeName,
                accountType: input.accountType,
                locale: input.locale,
              }
            : prev
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, profilePath);
      }

      if (
        input.phone !== undefined ||
        input.organizationName !== undefined ||
        input.taxCode !== undefined
      ) {
        const privatePath = `users/${uid}/private/info`;
        const phone = clampString(input.phone ?? privateInfo?.phone ?? '', 32);
        const organizationName = clampString(
          input.organizationName ?? privateInfo?.organizationName ?? '',
          160
        );
        const taxCode = clampString(input.taxCode ?? privateInfo?.taxCode ?? '', 40);
        try {
          await updateDoc(doc(db, 'users', uid, 'private', 'info'), {
            phone,
            organizationName,
            taxCode,
            updatedAt: serverTimestamp(),
          });
          setPrivateInfo((prev) =>
            prev ? { ...prev, phone, organizationName, taxCode } : prev
          );
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, privatePath);
        }
      }
      return true;
    },
    [privateInfo, profile, user]
  );

  const addBookmark = useCallback(
    async (input: {
      targetType: FirebaseBookmark['targetType'];
      targetId: string;
      title: string;
      url: string;
    }) => {
      if (!user || !user.emailVerified) return false;
      const uid = user.uid;
      const safeTargetId = sanitizeId(input.targetId, 'item');
      const id = sanitizeId(`${input.targetType}-${safeTargetId}`, 'bm');
      const safeTitle = clampString(input.title, 200);
      const safeUrl = sanitizeRelativeUrl(input.url);
      if (!safeTitle) return false;

      const path = `users/${uid}/bookmarks/${id}`;
      try {
        await setDoc(doc(db, 'users', uid, 'bookmarks', id), {
          ownerId: uid,
          targetType: input.targetType,
          targetId: safeTargetId,
          title: safeTitle,
          url: safeUrl,
          createdAt: serverTimestamp(),
        });
        setBookmarks((prev) => [
          { id, ownerId: uid, targetType: input.targetType, targetId: safeTargetId, title: safeTitle, url: safeUrl },
          ...prev.filter((b) => b.id !== id),
        ]);
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [user]
  );

  const removeBookmark = useCallback(
    async (bookmarkId: string) => {
      if (!user || !user.emailVerified || !isValidFirestoreId(bookmarkId)) return false;
      const uid = user.uid;
      const path = `users/${uid}/bookmarks/${bookmarkId}`;
      try {
        await deleteDoc(doc(db, 'users', uid, 'bookmarks', bookmarkId));
        setBookmarks((prev) => prev.filter((b) => b.id !== bookmarkId));
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [user]
  );

  const addTask = useCallback(
    async (title: string, notes = '') => {
      if (!user || !user.emailVerified) return false;
      const uid = user.uid;
      const safeTitle = clampString(title, 160);
      const safeNotes = clampString(notes, 1000);
      if (!safeTitle) return false;
      const id = sanitizeId(`task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, 'task');
      const path = `users/${uid}/tasks/${id}`;
      try {
        await setDoc(doc(db, 'users', uid, 'tasks', id), {
          ownerId: uid,
          title: safeTitle,
          status: 'todo',
          notes: safeNotes,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setTasks((prev) => [{ id, ownerId: uid, title: safeTitle, status: 'todo', notes: safeNotes }, ...prev]);
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [user]
  );

  const updateTaskStatus = useCallback(
    async (taskId: string, status: FirebaseTask['status']) => {
      if (!user || !user.emailVerified || !isValidFirestoreId(taskId)) return false;
      const uid = user.uid;
      const path = `users/${uid}/tasks/${taskId}`;
      try {
        await updateDoc(doc(db, 'users', uid, 'tasks', taskId), {
          status,
          updatedAt: serverTimestamp(),
        });
        setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status } : t)));
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user]
  );

  const deleteTask = useCallback(
    async (taskId: string) => {
      if (!user || !user.emailVerified || !isValidFirestoreId(taskId)) return false;
      const uid = user.uid;
      const path = `users/${uid}/tasks/${taskId}`;
      try {
        await deleteDoc(doc(db, 'users', uid, 'tasks', taskId));
        setTasks((prev) => prev.filter((t) => t.id !== taskId));
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [user]
  );

  const value = useMemo<FirebaseContextValue>(
    () => ({
      authReady,
      user,
      isFirebaseSignedIn: Boolean(user),
      profile,
      privateInfo,
      bookmarks,
      tasks,
      syncLoading,
      authError,
      signInWithGoogle,
      signOut,
      refreshWorkspace,
      updateProfileInfo,
      addBookmark,
      removeBookmark,
      addTask,
      updateTaskStatus,
      deleteTask,
    }),
    [
      addBookmark,
      addTask,
      authError,
      authReady,
      bookmarks,
      deleteTask,
      privateInfo,
      profile,
      refreshWorkspace,
      removeBookmark,
      signInWithGoogle,
      signOut,
      syncLoading,
      tasks,
      updateProfileInfo,
      updateTaskStatus,
      user,
    ]
  );

  return <FirebaseContext.Provider value={value}>{children}</FirebaseContext.Provider>;
}

export function useFirebase() {
  const ctx = useContext(FirebaseContext);
  if (!ctx) throw new Error('useFirebase must be used inside FirebaseProvider');
  return ctx;
}
