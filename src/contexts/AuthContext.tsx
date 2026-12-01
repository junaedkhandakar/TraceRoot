import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { PublicUser, TraceRootDatabase, UserRole } from '@/types/domain';
import { getCurrentUser, loginUser, logoutUser, registerUser } from '@/services/authService';
import { getDatabase } from '@/services/dataService';
import { resetDemoDatabase } from '@/services/storage';

interface AuthContextValue {
  user: PublicUser | null;
  db: TraceRootDatabase | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<PublicUser>;
  register: (input: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    organization?: string;
  }) => Promise<PublicUser>;
  logout: () => void;
  refreshDb: () => Promise<void>;
  resetDemo: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [db, setDb] = useState<TraceRootDatabase | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshDb = useCallback(async () => {
    const latest = await getDatabase();
    setDb({ ...latest });
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [currentUser, database] = await Promise.all([getCurrentUser(), getDatabase()]);
        if (active) {
          setUser(currentUser);
          setDb(database);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const loggedIn = await loginUser(email, password);
    const database = await getDatabase();
    setUser(loggedIn);
    setDb(database);
    return loggedIn;
  }, []);

  const register = useCallback(
    async (input: {
      name: string;
      email: string;
      password: string;
      role: UserRole;
      organization?: string;
    }) => {
      const created = await registerUser(input);
      const database = await getDatabase();
      setUser(created);
      setDb(database);
      return created;
    },
    [],
  );

  const logout = useCallback(() => {
    logoutUser();
    setUser(null);
  }, []);

  const resetDemo = useCallback(async () => {
    const seeded = await resetDemoDatabase();
    setDb(seeded);
    const current = await getCurrentUser();
    setUser(current);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, db, loading, login, register, logout, refreshDb, resetDemo }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
