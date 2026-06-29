import { deleteDoc, doc, getDoc, setDoc } from 'firebase/firestore';

import type { AppSettings, Book } from '../types';
import { normalizeBooks, normalizeSettings } from '../utils/normalize';
import { getFirebaseDb } from './firebaseApp';

export interface UserLibraryData {
  books: Book[];
  settings: AppSettings;
  updatedAt: string;
}

function libraryDoc(uid: string) {
  const db = getFirebaseDb();
  if (!db) {
    throw new Error('Firebase가 설정되지 않았어요.');
  }
  return doc(db, 'users', uid, 'library', 'main');
}

export async function fetchUserLibrary(uid: string): Promise<UserLibraryData | null> {
  const snapshot = await getDoc(libraryDoc(uid));
  if (!snapshot.exists()) {
    return null;
  }

  const data = snapshot.data() as Partial<UserLibraryData>;
  if (!data.settings || !Array.isArray(data.books)) {
    return null;
  }

  return {
    books: normalizeBooks(data.books),
    settings: normalizeSettings(data.settings),
    updatedAt: data.updatedAt ?? new Date().toISOString(),
  };
}

export async function saveUserLibrary(
  uid: string,
  books: Book[],
  settings: AppSettings,
): Promise<void> {
  await setDoc(
    libraryDoc(uid),
    {
      books: normalizeBooks(books),
      settings: normalizeSettings(settings),
      updatedAt: new Date().toISOString(),
    },
    { merge: true },
  );
}

export async function deleteUserLibrary(uid: string): Promise<void> {
  await deleteDoc(libraryDoc(uid));
}
