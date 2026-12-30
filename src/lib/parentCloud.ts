import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type {
  ChildAccountData,
  LearningSession,
  LeoHitungState,
  ParentUserInfo,
} from '../types/game';
import { firebaseAuth, firestoreDb, isFirebaseConfigured } from './firebase';
import { mergeCloudIntoLocal, normalizeWorlds } from './storage';

export function toParentUserInfo(user: User | null): ParentUserInfo | null {
  if (!user) return null;
  return {
    uid: user.uid,
    email: user.email ?? '',
    displayName: user.displayName || user.email?.split('@')[0] || 'Orang Tua',
    photoURL: user.photoURL,
  };
}

export function mapFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: string }).code)
      : '';

  switch (code) {
    case 'auth/invalid-email':
      return 'Format email belum tepat. Contoh: bunda@email.com';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email atau kata sandi belum cocok. Yuk cek kembali ya!';
    case 'auth/email-already-in-use':
      return 'Email ini sudah terdaftar. Silakan pilih tab Masuk.';
    case 'auth/weak-password':
      return 'Kata sandi minimal 6 karakter agar akun orang tua aman.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi ya.';
    case 'auth/network-request-failed':
      return 'Sedang tidak ada koneksi internet. Permainan tetap bisa dimainkan offline!';
    case 'auth/popup-closed-by-user':
      return 'Jendela masuk Google ditutup sebelum selesai.';
    case 'auth/popup-blocked':
      return 'Browser memblokir pop-up Google. Gunakan email & kata sandi atau izinkan pop-up.';
    case 'auth/operation-not-allowed':
    case 'auth/configuration-not-found':
      return 'Layanan masuk Email/Password belum diaktifkan di Firebase Console proyek ini.';
    case 'auth/unauthorized-domain':
      return 'Domain situs ini perlu didaftarkan di Authorized Domains Firebase Auth.';
    default:
      return 'Belum bisa terhubung ke server akun orang tua. Coba lagi sebentar ya.';
  }
}

export function subscribeParentAuth(
  callback: (user: ParentUserInfo | null) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !firebaseAuth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(firebaseAuth, (user) => {
    callback(toParentUserInfo(user));
  });
}

export async function signUpParent(
  email: string,
  password: string,
  displayName: string,
  localState: LeoHitungState
): Promise<{ user: ParentUserInfo; mergedState: LeoHitungState }> {
  if (!isFirebaseConfigured || !firebaseAuth) {
    throw new Error('Firebase belum dikonfigurasi.');
  }
  const cred = await createUserWithEmailAndPassword(
    firebaseAuth,
    email.trim(),
    password
  );
  const cleanName = displayName.trim() || email.split('@')[0] || 'Orang Tua';
  await updateProfile(cred.user, { displayName: cleanName });

  const info: ParentUserInfo = {
    uid: cred.user.uid,
    email: cred.user.email ?? email.trim(),
    displayName: cleanName,
    photoURL: cred.user.photoURL,
  };

  await pushStateToCloud(info, localState);
  return { user: info, mergedState: localState };
}

export async function signInParent(
  email: string,
  password: string,
  localState: LeoHitungState
): Promise<{ user: ParentUserInfo; mergedState: LeoHitungState }> {
  if (!isFirebaseConfigured || !firebaseAuth) {
    throw new Error('Firebase belum dikonfigurasi.');
  }
  const cred = await signInWithEmailAndPassword(
    firebaseAuth,
    email.trim(),
    password
  );
  const info = toParentUserInfo(cred.user)!;
  const mergedState = await pullAndMergeCloudState(info, localState);
  return { user: info, mergedState };
}

export async function signInParentWithGoogle(
  localState: LeoHitungState
): Promise<{ user: ParentUserInfo; mergedState: LeoHitungState }> {
  if (!isFirebaseConfigured || !firebaseAuth) {
    throw new Error('Firebase belum dikonfigurasi.');
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(firebaseAuth, provider);
  const info = toParentUserInfo(cred.user)!;
  const mergedState = await pullAndMergeCloudState(info, localState);
  return { user: info, mergedState };
}

export async function sendParentPasswordReset(email: string): Promise<void> {
  if (!isFirebaseConfigured || !firebaseAuth) {
    throw new Error('Firebase belum dikonfigurasi.');
  }
  await sendPasswordResetEmail(firebaseAuth, email.trim());
}

export async function signOutParent(): Promise<void> {
  if (!isFirebaseConfigured || !firebaseAuth) return;
  await signOut(firebaseAuth);
}

/**
 * Push parent settings, all child profiles, and recent learning sessions to Cloud Firestore.
 */
export async function pushStateToCloud(
  parent: ParentUserInfo,
  state: LeoHitungState
): Promise<void> {
  if (!isFirebaseConfigured || !firestoreDb) return;

  const batch = writeBatch(firestoreDb);
  const parentRef = doc(firestoreDb, 'parents', parent.uid);

  batch.set(
    parentRef,
    {
      email: parent.email,
      displayName: parent.displayName,
      activeChildId: state.activeChildId,
      settings: state.settings,
      updatedAt: state.updatedAt || new Date().toISOString(),
    },
    { merge: true }
  );

  for (const child of state.children) {
    const childRef = doc(
      firestoreDb,
      'parents',
      parent.uid,
      'children',
      child.profile.id
    );
    batch.set(
      childRef,
      {
        id: child.profile.id,
        name: child.profile.name || 'Juara Cilik',
        gender: child.profile.gender,
        age: Math.min(8, Math.max(3, Math.round(child.profile.age))),
        setupComplete: child.profile.setupComplete,
        totalStars: Math.max(0, Math.round(child.totalStars)),
        streakDays: Math.max(0, Math.round(child.streakDays)),
        lastPlayedDate: child.lastPlayedDate ?? null,
        worlds: child.worlds,
        updatedAt: child.updatedAt || new Date().toISOString(),
      },
      { merge: true }
    );
  }

  for (const session of state.sessions.slice(0, 25)) {
    const sessionRef = doc(
      firestoreDb,
      'parents',
      parent.uid,
      'sessions',
      session.id
    );
    batch.set(sessionRef, session, { merge: true });
  }

  await batch.commit();
}

export async function deleteChildFromCloud(
  parentUid: string,
  childId: string
): Promise<void> {
  if (!isFirebaseConfigured || !firestoreDb) return;
  const childRef = doc(firestoreDb, 'parents', parentUid, 'children', childId);
  await deleteDoc(childRef);
}

export async function saveSingleSessionToCloud(
  parentUid: string,
  session: LearningSession
): Promise<void> {
  if (!isFirebaseConfigured || !firestoreDb) return;
  const sessionRef = doc(
    firestoreDb,
    'parents',
    parentUid,
    'sessions',
    session.id
  );
  await setDoc(sessionRef, session, { merge: true });
}

function parseCloudChildDoc(
  docId: string,
  data: Record<string, unknown>
): ChildAccountData {
  const ageRaw = typeof data.age === 'number' ? data.age : 5;
  return {
    profile: {
      id: typeof data.id === 'string' ? data.id : docId,
      name: typeof data.name === 'string' ? data.name : 'Juara Cilik',
      gender: data.gender === 'girl' ? 'girl' : 'boy',
      age: Math.min(8, Math.max(3, Math.round(ageRaw))),
      setupComplete: data.setupComplete !== false,
    },
    totalStars: typeof data.totalStars === 'number' ? data.totalStars : 0,
    streakDays: typeof data.streakDays === 'number' ? data.streakDays : 0,
    lastPlayedDate:
      typeof data.lastPlayedDate === 'string' ? data.lastPlayedDate : undefined,
    worlds: normalizeWorlds(
      data.worlds as Partial<ChildAccountData['worlds']> | undefined
    ),
    updatedAt:
      typeof data.updatedAt === 'string'
        ? data.updatedAt
        : new Date().toISOString(),
  };
}

/**
 * Fetch cloud parent data, merge safely with local device state, and push merged result back.
 */
export async function pullAndMergeCloudState(
  parent: ParentUserInfo,
  localState: LeoHitungState
): Promise<LeoHitungState> {
  if (!isFirebaseConfigured || !firestoreDb) return localState;

  const parentRef = doc(firestoreDb, 'parents', parent.uid);
  const [parentSnap, childrenSnap, sessionsSnap] = await Promise.all([
    getDoc(parentRef),
    getDocs(collection(firestoreDb, 'parents', parent.uid, 'children')),
    getDocs(
      query(
        collection(firestoreDb, 'parents', parent.uid, 'sessions'),
        orderBy('completedAt', 'desc'),
        limit(40)
      )
    ),
  ]);

  const cloudChildren: ChildAccountData[] = childrenSnap.docs.map((d) =>
    parseCloudChildDoc(d.id, d.data() as Record<string, unknown>)
  );

  const cloudSessions: LearningSession[] = sessionsSnap.docs.map(
    (d) => d.data() as LearningSession
  );

  const parentData = parentSnap.exists()
    ? (parentSnap.data() as {
        activeChildId?: string;
        settings?: LeoHitungState['settings'];
      })
    : null;

  const merged = mergeCloudIntoLocal(localState, {
    activeChildId: parentData?.activeChildId,
    settings: parentData?.settings,
    children: cloudChildren,
    sessions: cloudSessions,
  });

  await pushStateToCloud(parent, merged);
  return merged;
}

/**
 * Live real-time subscription to Firestore changes (e.g., syncing across phone & tablet).
 */
export function subscribeCloudParentData(
  parentUid: string,
  onCloudSnapshot: (payload: {
    children?: ChildAccountData[];
    sessions?: LearningSession[];
  }) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !firestoreDb) {
    return () => {};
  }

  const unsubChildren = onSnapshot(
    collection(firestoreDb, 'parents', parentUid, 'children'),
    (snap) => {
      if (snap.metadata.hasPendingWrites) return;
      const children = snap.docs.map((d) =>
        parseCloudChildDoc(d.id, d.data() as Record<string, unknown>)
      );
      if (children.length > 0) {
        onCloudSnapshot({ children });
      }
    },
    () => {
      // Offline / transient network errors are handled silently by local cache
    }
  );

  const unsubSessions = onSnapshot(
    query(
      collection(firestoreDb, 'parents', parentUid, 'sessions'),
      orderBy('completedAt', 'desc'),
      limit(40)
    ),
    (snap) => {
      if (snap.metadata.hasPendingWrites) return;
      const sessions = snap.docs.map((d) => d.data() as LearningSession);
      onCloudSnapshot({ sessions });
    },
    () => {}
  );

  return () => {
    unsubChildren();
    unsubSessions();
  };
}
