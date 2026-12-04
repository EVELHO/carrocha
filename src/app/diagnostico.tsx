import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { Txt } from '@/components/ui';
import { useTheme } from '@/constants/theme';
import { configured, key, secretKey, siteUrl, url } from '@/lib/supabase';

// Open /diagnostico on the live site to see why accounts fail. Shows no secrets.
type Row = { label: string; ok: boolean | null; detail: string; fix?: string };

async function run(): Promise<Row[]> {
  const rows: Row[] = [];
  if (secretKey) return [{ label: 'Tipo de chave', ok: false, detail: 'Pôs a chave secreta no Vercel. A app não a usa.', fix: 'No Supabase, apague esta chave secreta (ficou exposta). No Vercel, ponha em EXPO_PUBLIC_SUPABASE_ANON_KEY a chave publishable (sb_publishable_…) ou anon public, e faça Redeploy.' }];
  const keyKind = key.startsWith('sb_publishable_') ? 'publishable' : key.startsWith('sb_secret_') ? 'secret' : key.split('.').length === 3 ? 'anon (JWT)' : key ? 'desconhecido' : 'vazio';
  rows.push({ label: 'Variáveis no site', ok: configured, detail: configured ? `URL ${url}, chave ${keyKind}` : `URL: ${url ? 'sim' : 'falta'}, chave: ${key ? 'sim' : 'falta'}`,
    fix: configured ? undefined : 'Vercel → Settings → Environment Variables: EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_ANON_KEY (Production e Preview). Depois Deployments → Redeploy.' });
  if (!configured) return rows;
  if (keyKind === 'secret') rows.push({ label: 'Tipo de chave', ok: false, detail: 'Pôs a chave secreta (sb_secret_…).', fix: 'Use a chave "anon public" ou "publishable", nunca a secreta. Troque-a no Vercel e gere uma nova chave secreta no Supabase, porque esta ficou exposta.' });
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)) rows.push({ label: 'Formato do URL', ok: false, detail: url, fix: 'Deve ser só https://<id>.supabase.co (Supabase → Project Settings → API → Project URL).' });

  const h = { apikey: key, Authorization: key.split('.').length === 3 ? `Bearer ${key}` : '' } as Record<string, string>;
  if (!h.Authorization) delete h.Authorization;

  try {
    const r = await fetch(`${url}/auth/v1/settings`, { headers: h });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      rows.push({ label: 'Ligação ao Supabase', ok: false, detail: `HTTP ${r.status} ${j.message ?? j.msg ?? ''}`, fix: r.status === 401 ? 'A chave não pertence a este projeto. Copie de novo o Project URL e a chave anon do mesmo projeto.' : 'Confirme que o projeto Supabase está ativo (os projetos grátis pausam após 7 dias sem uso: Restore project).' });
      return rows;
    }
    rows.push({ label: 'Ligação ao Supabase', ok: true, detail: 'O projeto responde.' });
    rows.push({ label: 'Registo por email', ok: j.external?.email !== false && !j.disable_signup, detail: j.disable_signup ? 'Novos registos estão desligados.' : j.external?.email === false ? 'O login por email está desligado.' : 'Ligado.',
      fix: 'Supabase → Authentication → Sign In / Providers: ligue Email e "Allow new users to sign up".' });
    rows.push({ label: 'Confirmação de email', ok: null, detail: j.mailer_autoconfirm ? 'Desligada: a conta fica ativa logo.' : 'Ligada: cada pessoa tem de tocar no link do email antes de entrar. O remetente do Supabase só envia poucos emails por hora: configure SMTP próprio.' });
  } catch (e: any) {
    rows.push({ label: 'Ligação ao Supabase', ok: false, detail: String(e?.message ?? e), fix: 'O URL está errado ou o projeto não existe. Copie o Project URL em Supabase → Project Settings → API.' });
    return rows;
  }

  try {
    const r = await fetch(`${url}/rest/v1/saved_cars?select=car_id&limit=1`, { headers: h });
    const j = await r.json().catch(() => ({}));
    rows.push({ label: 'Tabelas da base de dados', ok: r.ok, detail: r.ok ? 'Encontradas.' : `HTTP ${r.status} ${j.code ?? ''} ${j.message ?? ''}`,
      fix: 'Supabase → SQL Editor: cole todo o ficheiro supabase/schema.sql e carregue em Run.' });
  } catch (e: any) {
    rows.push({ label: 'Tabelas da base de dados', ok: false, detail: String(e?.message ?? e) });
  }
  rows.push({ label: 'Endereço deste site', ok: null, detail: siteUrl() || '(app)', fix: `Tem de estar em Supabase → Authentication → URL Configuration: Site URL e Redirect URLs (${siteUrl()}/**).` });
  return rows;
}

export default function Diagnostico() {
  const t = useTheme();
  const [rows, setRows] = useState<Row[] | null>(null);
  useEffect(() => { run().then(setRows); }, []);
  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 24, gap: 14, maxWidth: 640, width: '100%', alignSelf: 'center' }}>
      <Txt v="title" style={{ fontSize: 28, lineHeight: 32 }}>Diagnóstico das contas</Txt>
      {!rows ? <Txt color={t.soft}>A verificar…</Txt> : rows.map((r) => (
        <View key={r.label} style={{ borderTopWidth: 1, borderTopColor: t.line, paddingTop: 12, gap: 4 }}>
          <Txt v="h3">{r.ok === true ? '✅' : r.ok === false ? '❌' : 'ℹ️'} {r.label}</Txt>
          <Txt color={t.soft}>{r.detail}</Txt>
          {r.ok === false && r.fix ? <Txt v="label">{r.fix}</Txt> : null}
          {r.ok === null && r.fix ? <Txt v="small">{r.fix}</Txt> : null}
        </View>
      ))}
      <Link href="/" style={{ marginTop: 12, textDecorationLine: 'underline', color: t.ink }}>Voltar ao início</Link>
    </ScrollView>
  );
}
