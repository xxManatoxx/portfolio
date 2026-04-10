'use client';

import { setTokenProvider } from '@portfolio/api-contract';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';

import { getFirebaseAuth } from '@/lib/firebase';
import { createMockUser } from '@/test/mockUser';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextValue>({ user: null, loading: true });

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}

const isMockMode = process.env.NEXT_PUBLIC_API_MOCK === 'true';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(!isMockMode);

  // API クライアントにトークン取得関数を注入（マウント時に1回実行）
  useEffect(() => {
    setTokenProvider(async () => {
      const auth = getFirebaseAuth();
      const currentUser = auth.currentUser;
      if (!currentUser) return null;
      return currentUser.getIdToken(false);
    });
  }, []);

  useEffect(() => {
    if (isMockMode) return;

    const auth = getFirebaseAuth();
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // モックモードでは認証チェックをスキップし、user=null/loading=false で
  // auth guard を通過させるのではなく、ダミーユーザーとして扱う
  const value: AuthContextValue = isMockMode
    ? { user: createMockUser(), loading: false }
    : { user, loading };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
