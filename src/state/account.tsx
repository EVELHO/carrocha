import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { configured, ptError, siteUrl, supabase } from '@/lib/supabase';

export type User = { id: string; nome: string; email: string };
type Result = { error?: string };

type Ctx = {
  ready: boolean;
  user: User | null;
  recovering: boolean; // opened a password-reset link
  saved: string[];
  signUp: (nome: string, email: string, pass: string) => Promise<Result & { confirm?: boolean }>;
  signIn: (email: string, pass: string) => Promise<Result>;
  sendReset: (email: string) => Promise<Result>;
  setPassword: (pass: string) => Promise<Result>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<Result>;
  toggleSave: (id: string) => void;
};

const C = createContext<Ctx | null>(null);
const OLD_KEY = 'quecarro-account-v1'; // device-only accounts from the prototype

const toUser = (s: Session | null): User | null =>
  s?.user ? { id: s.user.id, email: s.user.email ?? '', nome: (s.user.user_metadata?.nome as string) || (s.user.email ?? '').split('@')[0] } : null;

export function AccountProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(!configured);
  const [user, setUser] = useState<User | null>(null);
  const [recovering, setRecovering] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);

  useEffect(() => {
    AsyncStorage.removeItem(OLD_KEY).catch(() => {});
    if (!configured) return;
    // never leave the app waiting on the network: give up after 6 seconds and continue signed out
    const give = setTimeout(() => setReady(true), 6000);
    supabase.auth.getSession()
      .then(({ data }) => setUser(toUser(data.session)))
      .catch(() => {})
      .finally(() => { clearTimeout(give); setReady(true); });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') setRecovering(true);
      setUser(toUser(session));
    });
    return () => { clearTimeout(give); data.subscription.unsubscribe(); };
  }, []);

  // load saved cars whenever the signed-in person changes
  useEffect(() => {
    if (!user) { setSaved([]); return; }
    supabase.from('saved_cars').select('car_id').order('created_at', { ascending: false })
      .then(({ data }) => setSaved((data ?? []).map((r) => r.car_id as string)));
  }, [user?.id]);

  const value = useMemo<Ctx>(() => ({
    ready,
    user,
    recovering,
    saved,
    signUp: async (nome, email, pass) => {
      const { data, error } = await supabase.auth.signUp({ email, password: pass, options: { data: { nome }, emailRedirectTo: siteUrl() || undefined } });
      if (error) return { error: ptError(error) };
      // Supabase hides "already registered" when email confirmation is on: an empty identities list means it exists.
      if (data.user && data.user.identities?.length === 0) return { error: ptError({ message: 'already registered' }) };
      return { confirm: !data.session };
    },
    signIn: async (email, pass) => {
      const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
      return error ? { error: ptError(error) } : {};
    },
    sendReset: async (email) => {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${siteUrl()}/nova-palavra-passe` });
      return error ? { error: ptError(error) } : {};
    },
    setPassword: async (pass) => {
      const { error } = await supabase.auth.updateUser({ password: pass });
      if (!error) setRecovering(false);
      return error ? { error: ptError(error) } : {};
    },
    signOut: async () => { await supabase.auth.signOut().catch(() => {}); },
    deleteAccount: async () => {
      const { error } = await supabase.rpc('delete_my_account');
      if (error) return { error: ptError(error) };
      await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
      return {};
    },
    toggleSave: (id) => {
      if (!user) return;
      const had = saved.includes(id);
      setSaved((s) => (had ? s.filter((x) => x !== id) : [id, ...s]));
      const q = had
        ? supabase.from('saved_cars').delete().match({ user_id: user.id, car_id: id })
        : supabase.from('saved_cars').insert({ user_id: user.id, car_id: id });
      // undo the optimistic change if the server refused it
      q.then(({ error }) => { if (error) setSaved((s) => (had ? [id, ...s] : s.filter((x) => x !== id))); });
    },
  }), [ready, user, recovering, saved]);

  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useAccount() {
  const c = useContext(C);
  if (!c) throw new Error('useAccount outside AccountProvider');
  return c;
}
