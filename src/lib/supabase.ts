import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

// Set these in .env (local) and in Vercel → Settings → Environment Variables.
// The anon key is public by design: the database rules in supabase/schema.sql protect the data.
// Forgive common paste mistakes: quotes, spaces, a trailing slash or /rest/v1, a missing https://.
const clean = (v: string | undefined) => (v ?? '').trim().replace(/^['"]|['"]$/g, '').trim();
const rawUrl = clean(process.env.EXPO_PUBLIC_SUPABASE_URL);
export const url = rawUrl ? (/^https?:\/\//.test(rawUrl) ? rawUrl : `https://${rawUrl}`).replace(/\/(rest|auth)\/v1.*$/, '').replace(/\/+$/, '') : '';
export const key = clean(process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY);
// A secret / service_role key must never reach the browser: refuse to use it.
const jwtRole = (k: string) => { try { return JSON.parse(atob(k.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role; } catch { return ''; } };
export const secretKey = key.startsWith('sb_secret_') || (key.split('.').length === 3 && jwtRole(key) === 'service_role');

export const configured = !!(url && key) && !secretKey;

// An email link that failed (expired or already used) comes back with the error in the address.
// Read it now, before the router tidies the address bar.
function readLinkError(): string {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return '';
  const q = new URLSearchParams(window.location.hash.replace(/^#/, '') + '&' + window.location.search.replace(/^\?/, ''));
  const code = q.get('error_code') ?? '';
  if (!q.get('error') && !code) return '';
  if (code === 'otp_expired') return 'O link do email já expirou ou já foi usado. Entre com o seu email e palavra-passe, ou peça um link novo.';
  return 'O link do email não funcionou. Entre com o seu email e palavra-passe, ou peça um link novo.';
}
export const linkError = readLinkError();

export const supabase = createClient(configured ? url : 'https://not-configured.supabase.co', configured ? key : 'missing', {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    // web: pick up the session from email confirmation and password reset links
    detectSessionInUrl: Platform.OS === 'web',
  },
});

// Where links in auth emails send people back to.
export const siteUrl = () =>
  Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.origin : process.env.EXPO_PUBLIC_SITE_URL ?? '';

// Supabase error → plain Portuguese for the person using the app.
export function ptError(e: { message?: string; status?: number; code?: string } | null | undefined): string {
  const m = (e?.message ?? '').toLowerCase();
  if (!configured) return 'O serviço ainda não está ligado. Tente mais tarde.';
  if (m.includes('invalid login')) return 'Email ou palavra-passe errados.';
  if (m.includes('already registered') || m.includes('already been registered')) return 'Já existe uma conta com este email. Toque em "Já tenho conta".';
  if (m.includes('email not confirmed')) return 'Ainda não confirmou o email. Abra a mensagem que lhe enviámos e toque no link.';
  if (m.includes('password') && (m.includes('weak') || m.includes('at least'))) return 'Palavra-passe demasiado fraca. Use pelo menos 8 caracteres, com letras e números.';
  if (m.includes('rate limit') || e?.status === 429) return 'Demasiadas tentativas. Espere um minuto e tente outra vez.';
  if (m.includes('network') || m.includes('fetch')) return 'Sem ligação à internet. Verifique a ligação e tente outra vez.';
  const detail = [e?.status, e?.code, e?.message].filter(Boolean).join(' ').slice(0, 120);
  return `Algo correu mal do nosso lado. Tente outra vez daqui a pouco.${detail ? ` (Erro: ${detail})` : ''}`;
}
