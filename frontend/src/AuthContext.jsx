import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { api, clearSession, loadSession, saveSession } from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession);

  const authenticate = useCallback(async (action, email, password) => {
    const result = await action(email, password);
    const nextSession = { token: result.token, user: result.user };
    saveSession(nextSession);
    setSession(nextSession);
  }, []);

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      login: (email, password) => authenticate(api.login, email, password),
      register: (email, password) => authenticate(api.register, email, password),
      logout: () => {
        clearSession();
        setSession(null);
      },
    }),
    [session, authenticate]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
