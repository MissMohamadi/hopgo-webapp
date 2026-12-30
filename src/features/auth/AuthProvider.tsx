import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authService } from '@/src/services';
import type { ServiceResponse, UserProfile } from '@/src/types';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  error: string | null;
  signIn: (
    phone: string,
    acceptedTerms: boolean,
    initialMode?: 'owner' | 'helper'
  ) => Promise<ServiceResponse<{ user: UserProfile; isNewUser: boolean }>>;
  signOut: () => Promise<ServiceResponse<void>>;
  updateProfile: (
    patch: Partial<Pick<UserProfile, 'displayName' | 'city' | 'neighborhood' | 'activeMode'>>
  ) => Promise<ServiceResponse<UserProfile>>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshUser = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await authService.getCurrentUser();
    if (res.ok) {
      setUser(res.data);
    } else {
      setError(res.message);
      setUser(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const signIn = useCallback(
    async (
      phone: string,
      acceptedTerms: boolean,
      initialMode?: 'owner' | 'helper'
    ): Promise<ServiceResponse<{ user: UserProfile; isNewUser: boolean }>> => {
      const res = await authService.signInWithPhone(phone, acceptedTerms);
      if (!res.ok) {
        return res;
      }

      let nextUser = res.data.user;
      if (initialMode && nextUser.activeMode !== initialMode && res.data.isNewUser) {
        const modeRes = await authService.updateProfile({ activeMode: initialMode });
        if (modeRes.ok) {
          nextUser = modeRes.data;
        }
      }

      setUser(nextUser);
      setError(null);
      return { ok: true, data: { user: nextUser, isNewUser: res.data.isNewUser } };
    },
    []
  );

  const signOut = useCallback(async (): Promise<ServiceResponse<void>> => {
    const res = await authService.signOut();
    if (res.ok) {
      setUser(null);
    }
    return res;
  }, []);

  const updateProfile = useCallback(
    async (
      patch: Partial<Pick<UserProfile, 'displayName' | 'city' | 'neighborhood' | 'activeMode'>>
    ): Promise<ServiceResponse<UserProfile>> => {
      const res = await authService.updateProfile(patch);
      if (res.ok) {
        setUser(res.data);
      }
      return res;
    },
    []
  );

  const value = useMemo(
    () => ({ user, loading, error, signIn, signOut, updateProfile, refreshUser }),
    [user, loading, error, signIn, signOut, updateProfile, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth باید داخل AuthProvider استفاده شود.');
  }
  return ctx;
}
