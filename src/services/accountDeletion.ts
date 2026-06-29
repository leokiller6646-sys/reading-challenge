import { deleteUser } from 'firebase/auth';

import { deleteUserLibrary } from './cloudSync';
import { getFirebaseAuth } from './firebaseApp';

export async function deleteAccountAndCloudData(): Promise<void> {
  const auth = getFirebaseAuth();
  const currentUser = auth?.currentUser;

  if (!auth || !currentUser) {
    throw new Error('로그인된 계정이 없어요.');
  }

  await deleteUserLibrary(currentUser.uid);
  await deleteUser(currentUser);
}
