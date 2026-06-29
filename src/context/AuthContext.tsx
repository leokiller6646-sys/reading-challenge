import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';

import { deleteAccountAndCloudData } from '../services/accountDeletion';
import { googleClientIds, isFirebaseConfigured } from '../config/firebase';
import { getFirebaseAuth } from '../services/firebaseApp';
import { getGoogleRedirectUri } from '../utils/googleAuth';

WebBrowser.maybeCompleteAuthSession();

interface AuthContextValue {
  configured: boolean;
  ready: boolean;
  user: User | null;
  signingIn: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const configured = isFirebaseConfigured();
  const [ready, setReady] = useState(!configured);
  const [user, setUser] = useState<User | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const redirectUri = getGoogleRedirectUri();

  const [request, response, promptAsync] = Google.useAuthRequest({
    webClientId: googleClientIds.web || undefined,
    iosClientId: googleClientIds.ios || googleClientIds.web || undefined,
    androidClientId: googleClientIds.android || googleClientIds.web || undefined,
    redirectUri,
  });

  useEffect(() => {
    if (!configured) {
      return;
    }

    const auth = getFirebaseAuth();
    if (!auth) {
      setReady(true);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setReady(true);
    });

    return unsubscribe;
  }, [configured]);

  useEffect(() => {
    if (!configured || Platform.OS === 'web' || response?.type !== 'success') {
      return;
    }

    const idToken = response.authentication?.idToken ?? response.params?.id_token;
    if (!idToken) {
      setSigningIn(false);
      return;
    }

    const auth = getFirebaseAuth();
    if (!auth) {
      setSigningIn(false);
      return;
    }

    signInWithCredential(auth, GoogleAuthProvider.credential(idToken))
      .catch(() => undefined)
      .finally(() => setSigningIn(false));
  }, [configured, response]);

  const signInWithGoogle = useCallback(async () => {
    if (!configured) {
      throw new Error('Firebase 설정이 필요해요.');
    }

    const auth = getFirebaseAuth();
    if (!auth) {
      throw new Error('Firebase 인증을 시작할 수 없어요.');
    }

    setSigningIn(true);

    try {
      if (Platform.OS === 'web') {
        await signInWithPopup(auth, new GoogleAuthProvider());
        return;
      }

      if (!request) {
        throw new Error('구글 로그인을 준비하는 중이에요. 잠시 후 다시 시도해 주세요.');
      }

      const result = await promptAsync();
      if (result.type === 'cancel' || result.type === 'dismiss') {
        setSigningIn(false);
      }
    } catch (error) {
      setSigningIn(false);
      throw error;
    }
  }, [configured, promptAsync, request]);

  const signOut = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (!auth) {
      return;
    }
    await firebaseSignOut(auth);
  }, []);

  const deleteAccount = useCallback(async () => {
    await deleteAccountAndCloudData();
  }, []);

  const value = useMemo(
    () => ({
      configured,
      ready,
      user,
      signingIn,
      signInWithGoogle,
      signOut,
      deleteAccount,
    }),
    [configured, ready, user, signingIn, signInWithGoogle, signOut, deleteAccount],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
