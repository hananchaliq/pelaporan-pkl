import type { User } from 'firebase/auth';
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { DEFAULT_PKL_DATA } from '../data/defaultData';
import { db } from '../lib/firebase';
import type { PklStoreData } from '../types/pkl';

const LOCAL_STORAGE_KEY = 'pelaporan_pkl_v1';

export function loadLocalPklData(): PklStoreData {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return DEFAULT_PKL_DATA;
    const parsed = JSON.parse(raw) as Partial<PklStoreData>;
    if (!parsed.profile || !parsed.materi || !parsed.keuangan || !parsed.kegiatan) {
      return DEFAULT_PKL_DATA;
    }
    return parsed as PklStoreData;
  } catch {
    return DEFAULT_PKL_DATA;
  }
}

export function saveLocalPklData(data: PklStoreData): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

function buildInitialUserData(user: User): PklStoreData {
  const base = loadLocalPklData();
  if (user.displayName && base.profile.namaSiswa === DEFAULT_PKL_DATA.profile.namaSiswa) {
    return {
      ...base,
      profile: {
        ...base.profile,
        namaSiswa: user.displayName,
      },
    };
  }
  return base;
}

export async function ensureUserPklDocument(user: User): Promise<PklStoreData> {
  if (!db) return loadLocalPklData();
  const ref = doc(db, 'users', user.uid);
  const snap = await getDoc(ref);

  if (snap.exists()) {
    const data = snap.data() as Partial<PklStoreData>;
    if (data.profile && data.materi && data.keuangan && data.kegiatan) {
      return {
        profile: data.profile,
        materi: data.materi,
        keuangan: data.keuangan,
        kegiatan: data.kegiatan,
      };
    }
  }

  const initial = buildInitialUserData(user);
  await setDoc(ref, {
    ...initial,
    updatedAt: serverTimestamp(),
  });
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

export async function saveUserPklDocument(uid: string, data: PklStoreData): Promise<void> {
  if (!db) return;
  const ref = doc(db, 'users', uid);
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
}
