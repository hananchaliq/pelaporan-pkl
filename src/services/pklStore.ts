import type { User } from 'firebase/auth';
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { createEmptyPklData, DEFAULT_PKL_DATA, OWNER_EMAIL } from '../data/defaultData';
import { db } from '../lib/firebase';
import type { PklStoreData } from '../types/pkl';

const LOCAL_STORAGE_KEY = 'pelaporan_pkl_v1';

export function isOwnerUser(user: User | null): boolean {
  return Boolean(user?.email && user.email.toLowerCase() === OWNER_EMAIL);
}

export function loadLocalPklData(uid?: string): PklStoreData {
  try {
    const key = uid ? `${LOCAL_STORAGE_KEY}_${uid}` : LOCAL_STORAGE_KEY;
    const raw = localStorage.getItem(key);
    if (!raw) return createEmptyPklData();
    const parsed = JSON.parse(raw) as Partial<PklStoreData>;
    if (!parsed.profile || !parsed.materi || !parsed.keuangan || !parsed.kegiatan) {
      return createEmptyPklData();
    }
    return parsed as PklStoreData;
  } catch {
    return createEmptyPklData();
  }
}

export function saveLocalPklData(data: PklStoreData, uid?: string): void {
  try {
    const key = uid ? `${LOCAL_STORAGE_KEY}_${uid}` : LOCAL_STORAGE_KEY;
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

function buildInitialUserData(user: User): PklStoreData {
  if (isOwnerUser(user)) {
    return DEFAULT_PKL_DATA;
  }
  return createEmptyPklData(user.displayName);
}

export async function ensureUserPklDocument(user: User): Promise<PklStoreData> {
  if (!db) return buildInitialUserData(user);
  const ref = doc(db, 'users', user.uid);
  const snap = await getDoc(ref);

  if (snap.exists()) {
    const data = snap.data() as Partial<PklStoreData>;
    if (data.profile && data.materi && data.keuangan && data.kegiatan) {
      const result: PklStoreData = {
        profile: data.profile,
        materi: data.materi,
        keuangan: data.keuangan,
        kegiatan: data.kegiatan,
      };
      if (isOwnerUser(user)) {
        void publishPublicShowcase(result);
      }
      return result;
    }
  }

  const initial = buildInitialUserData(user);
  await setDoc(ref, {
    ...initial,
    updatedAt: serverTimestamp(),
  });
  if (isOwnerUser(user)) {
    void publishPublicShowcase(initial);
  }
  return initial;
}

export function subscribeUserPklDocument(
  uid: string,
  onData: (data: PklStoreData) => void,
  onError?: (err: Error) => void,
): () => void {
  if (!db) return () => {};
  const ref = doc(db, 'users', uid);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) return;
      const data = snap.data() as Partial<PklStoreData>;
      if (data.profile && data.materi && data.keuangan && data.kegiatan) {
        onData({
          profile: data.profile,
          materi: data.materi,
          keuangan: data.keuangan,
          kegiatan: data.kegiatan,
        });
      }
    },
    (err) => {
      onError?.(err);
    },
  );
}

export async function saveUserPklDocument(user: User, data: PklStoreData): Promise<void> {
  if (!db) return;
  const ref = doc(db, 'users', user.uid);
  await setDoc(
    ref,
    {
      profile: data.profile,
      materi: data.materi,
      keuangan: data.keuangan,
      kegiatan: data.kegiatan,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );

  if (isOwnerUser(user)) {
    await publishPublicShowcase(data);
  }
}

export async function publishPublicShowcase(data: PklStoreData): Promise<void> {
  if (!db) return;
  try {
    await setDoc(doc(db, 'public_showcase', 'main'), {
      profile: data.profile,
      materi: data.materi,
      keuangan: data.keuangan,
      kegiatan: data.kegiatan,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Ignore if not owner or offline
  }
}

export function subscribePublicShowcase(onData: (data: PklStoreData) => void): () => void {
  if (!db) return () => {};
  const ref = doc(db, 'public_showcase', 'main');
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) return;
      const data = snap.data() as Partial<PklStoreData>;
      if (data.profile && data.materi && data.keuangan && data.kegiatan) {
        onData({
          profile: data.profile,
          materi: data.materi,
          keuangan: data.keuangan,
          kegiatan: data.kegiatan,
        });
      }
    },
    () => {
      // Fallback silently to DEFAULT_PKL_DATA
    },
  );
}
