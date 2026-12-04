import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

// Prototype account: kept on this device only. Swap for a real auth backend before launch.
export type User = { nome: string; email: string };

type Ctx = {
  ready: boolean;
  user: User | null;
  saved: string[];
  signIn: (u: User) => void;
  signOut: () => void;
  toggleSave: (id: string) => void;
};

const KEY = 'quecarro-account-v1';
const C = createContext<Ctx | null>(null);

export function AccountProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        const s = raw ? JSON.parse(raw) : null;
        if (s?.user?.email) setUser(s.user);
        if (Array.isArray(s?.saved)) setSaved(s.saved.filter((x: unknown) => typeof x === 'string'));
      })
      .catch(() => {})
      .finally(() => { loaded.current = true; setReady(true); });
  }, []);

  useEffect(() => {
    if (loaded.current) AsyncStorage.setItem(KEY, JSON.stringify({ user, saved })).catch(() => {});
  }, [user, saved]);

  const value = useMemo<Ctx>(() => ({
    ready,
    user,
    saved,
    signIn: (u) => setUser(u),
    signOut: () => { setUser(null); setSaved([]); },
    toggleSave: (id) => setSaved((s) => (s.includes(id) ? s.filter((x) => x !== id) : [id, ...s])),
  }), [ready, user, saved]);

  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useAccount() {
  const c = useContext(C);
  if (!c) throw new Error('useAccount outside AccountProvider');
  return c;
}
