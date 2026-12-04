import { Link, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { PERKS } from '@/components/gate';
import { LegalLinks } from '@/components/legal';
import { Button, Txt, tick } from '@/components/ui';
import { F, useTheme, Y } from '@/constants/theme';
import { byId, priceLine } from '@/data/cars';
import { configured, linkError } from '@/lib/supabase';
import { useAccount } from '@/state/account';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
type Mode = 'criar' | 'entrar' | 'recuperar';

export default function Conta() {
  const { user, ready } = useAccount();
  if (!ready) return <Loading />;
  return user ? <Perfil /> : <Entrar />;
}

function Loading() {
  const t = useTheme();
  return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: t.bg }}><ActivityIndicator color={t.ink} /></View>;
}

function Entrar() {
  const t = useTheme();
  const { modo } = useLocalSearchParams<{ modo?: string }>();
  const { signUp, signIn, sendReset } = useAccount();
  const [mode, setMode] = useState<Mode>(modo === 'entrar' ? 'entrar' : 'criar');
  const [f, setF] = useState({ nome: '', email: '', pass: '' });
  const [err, setErr] = useState(linkError);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<'' | 'confirmar' | 'recuperar'>('');

  const go = (m: Mode) => { setMode(m); setErr(''); };

  const submit = async () => {
    if (busy) return;
    const email = f.email.trim().toLowerCase();
    if (mode === 'criar' && !f.nome.trim()) return setErr('Escreva o seu nome.');
    if (!EMAIL.test(email)) return setErr('Escreva um email válido, por exemplo ana@gmail.com.');
    if (mode !== 'recuperar' && f.pass.length < 8) return setErr('A palavra-passe precisa de pelo menos 8 caracteres.');
    setErr(''); setBusy(true);
    const r = mode === 'criar' ? await signUp(f.nome.trim(), email, f.pass)
      : mode === 'entrar' ? await signIn(email, f.pass)
      : await sendReset(email);
    setBusy(false);
    if (r.error) return setErr(r.error);
    tick();
    if (mode === 'recuperar') return setSent('recuperar');
    if ('confirm' in r && r.confirm) return setSent('confirmar');
    if (router.canGoBack()) router.back(); else router.replace('/');
  };

  if (sent) {
    return (
      <View style={{ flex: 1, backgroundColor: t.bg, padding: 24, paddingTop: 32, gap: 14 }}>
        <Txt v="title" style={{ fontSize: 28, lineHeight: 32 }}>Veja o seu email</Txt>
        <Txt>
          {sent === 'confirmar'
            ? `Enviámos uma mensagem para ${f.email.trim()}. Toque no link que lá está para ativar a conta e depois volte aqui.`
            : `Se houver uma conta com ${f.email.trim()}, recebe uma mensagem com um link para escolher uma nova palavra-passe.`}
        </Txt>
        <Txt v="small" color={t.soft}>Não chegou? Veja na pasta de spam ou promoções.</Txt>
        <Button label="Voltar a entrar" kind="outline" onPress={() => { setSent(''); go('entrar'); }} style={{ alignSelf: 'flex-start', marginTop: 8 }} />
      </View>
    );
  }

  const input = (label: string, key: keyof typeof f, props: TextInputProps) => (
    <View style={{ gap: 6 }}>
      <Txt v="label" nativeID={`l-${key}`}>{label}</Txt>
      <TextInput value={f[key]} onChangeText={(v) => setF((x) => ({ ...x, [key]: v }))} placeholderTextColor={t.soft} onSubmitEditing={submit}
        accessibilityLabelledBy={`l-${key}`} editable={!busy}
        style={[st.input, { borderColor: t.line, color: t.ink, backgroundColor: t.bg }]} {...props} />
    </View>
  );

  const title = { criar: 'Crie a sua conta grátis', entrar: 'Entrar na sua conta', recuperar: 'Recuperar a palavra-passe' }[mode];
  const cta = { criar: 'Criar conta grátis', entrar: 'Entrar', recuperar: 'Enviar link' }[mode];

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 24, paddingTop: 28, paddingBottom: 40, gap: 16 }}>
        <Txt v="title" style={{ fontSize: 28, lineHeight: 32 }} accessibilityRole="header">{title}</Txt>
        {!configured && (
          <View style={[st.warn, { backgroundColor: t.dark ? '#3a2020' : '#fdecea' }]} accessibilityRole="alert">
            <Txt v="label">As contas ainda não estão disponíveis.</Txt>
            <Txt v="small">Estamos a terminar a configuração. Entretanto pode usar a escolha rápida e pedir ajuda em Ver carro.</Txt>
          </View>
        )}
        {mode === 'criar' && (
          <View style={{ gap: 8, marginBottom: 4 }}>
            {PERKS.map((p) => (
              <View key={p} style={{ flexDirection: 'row', gap: 10 }}>
                <View style={st.tick}><Text style={{ fontFamily: F.xb, fontSize: 12, color: '#1b1d22' }}>✓</Text></View>
                <Txt style={{ flex: 1 }}>{p}</Txt>
              </View>
            ))}
          </View>
        )}
        {mode === 'recuperar' && <Txt color={t.soft}>Escreva o email da sua conta. Enviamos-lhe um link para escolher uma palavra-passe nova.</Txt>}
        {mode === 'criar' && input('Nome', 'nome', { autoComplete: 'name', textContentType: 'name', placeholder: 'Ana Silva', maxLength: 120 })}
        {input('Email', 'email', { autoComplete: 'email', textContentType: mode === 'criar' ? 'username' : 'emailAddress', keyboardType: 'email-address', autoCapitalize: 'none', placeholder: 'ana@gmail.com', maxLength: 200 })}
        {mode !== 'recuperar' && input('Palavra-passe', 'pass', { secureTextEntry: true, autoComplete: mode === 'criar' ? 'new-password' : 'current-password', textContentType: mode === 'criar' ? 'newPassword' : 'password', placeholder: 'Pelo menos 8 caracteres', maxLength: 72 })}
        {mode === 'entrar' && (
          <Pressable onPress={() => go('recuperar')} accessibilityRole="button" style={{ alignSelf: 'flex-start', minHeight: 40, justifyContent: 'center' }}>
            <Txt v="small" style={{ textDecorationLine: 'underline' }}>Esqueci-me da palavra-passe</Txt>
          </Pressable>
        )}
        {err ? <Txt v="label" color="#b71c1c" accessibilityRole="alert" accessibilityLiveRegion="assertive">{err}</Txt> : null}
        <Button label={busy ? 'Um momento…' : cta} kind="yellow" onPress={submit} />
        {mode === 'criar' && (
          <Txt v="small" color={t.soft}>
            Ao criar a conta aceita os <Link href="/termos" style={{ textDecorationLine: 'underline' }}>Termos e Condições</Link> e confirma que leu a <Link href="/privacidade" style={{ textDecorationLine: 'underline' }}>Política de Privacidade</Link>.
          </Txt>
        )}
        <Pressable onPress={() => go(mode === 'criar' ? 'entrar' : 'criar')} accessibilityRole="button" style={st.link}>
          <Txt v="label" style={{ textDecorationLine: 'underline' }}>{mode === 'criar' ? 'Já tenho conta' : 'Ainda não tenho conta'}</Txt>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Perfil() {
  const t = useTheme();
  const { user, saved, toggleSave, signOut, deleteAccount } = useAccount();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const cars = saved.map(byId).filter((c) => !!c);
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 24, paddingTop: 28, paddingBottom: 40 }}>
      <Txt v="title" style={{ fontSize: 28, lineHeight: 32 }}>Olá, {user!.nome}</Txt>
      <Txt color={t.soft} style={{ marginTop: 4 }}>{user!.email}</Txt>

      <Txt v="h2" style={{ marginTop: 28 }}>Carros guardados</Txt>
      {cars.length === 0 ? (
        <Txt color={t.soft} style={{ marginTop: 8 }}>Ainda não guardou nenhum. Abra um carro da lista e toque em Guardar para o ter aqui.</Txt>
      ) : cars.map((c) => (
        <View key={c.id} style={[st.row, { borderTopColor: t.line }]}>
          <Pressable style={{ flex: 1 }} accessibilityRole="button" onPress={() => { leave(); router.push({ pathname: '/carro/[id]', params: { id: c.id } }); }}>
            <Txt v="h3">{c.n}</Txt>
            <Txt v="small" color={t.soft}>{[c.yrs, c.f, priceLine(c)].filter(Boolean).join('   ')}</Txt>
          </Pressable>
          <Pressable onPress={() => toggleSave(c.id)} accessibilityRole="button" accessibilityLabel={`Remover ${c.n}`} hitSlop={6} style={st.remove}>
            <Txt v="small" color={t.soft} style={{ textDecorationLine: 'underline' }}>Remover</Txt>
          </Pressable>
        </View>
      ))}

      <Button label="Terminar sessão" kind="outline" onPress={async () => { await signOut(); leave(); }} style={{ marginTop: 32, alignSelf: 'flex-start' }} />

      <View style={[st.danger, { borderTopColor: t.line }]}>
        {!confirmDelete ? (
          <Pressable onPress={() => setConfirmDelete(true)} accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}>
            <Txt v="label" color="#b71c1c" style={{ textDecorationLine: 'underline' }}>Apagar a conta</Txt>
          </Pressable>
        ) : (
          <View style={{ gap: 12 }}>
            <Txt v="h3">Apagar a conta de vez?</Txt>
            <Txt color={t.soft}>Apagamos o seu nome, email e carros guardados. Não é possível desfazer.</Txt>
            {err ? <Txt v="label" color="#b71c1c" accessibilityRole="alert">{err}</Txt> : null}
            <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
              <Pressable disabled={busy} accessibilityRole="button" style={[st.delBtn, { opacity: busy ? 0.5 : 1 }]}
                onPress={async () => { setBusy(true); const r = await deleteAccount(); setBusy(false); if (r.error) setErr(r.error); else leave(); }}>
                <Text style={{ fontFamily: F.b, fontSize: 15, color: '#fff' }}>{busy ? 'A apagar…' : 'Apagar de vez'}</Text>
              </Pressable>
              <Button label="Cancelar" kind="outline" onPress={() => { setConfirmDelete(false); setErr(''); }} />
            </View>
          </View>
        )}
      </View>
      <LegalLinks style={{ marginTop: 20 }} />
    </ScrollView>
  );
}

const st = StyleSheet.create({
  input: { minHeight: 50, borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 14, fontFamily: F.r, fontSize: 16 },
  tick: { width: 20, height: 20, borderRadius: 10, backgroundColor: Y, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  link: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderTopWidth: StyleSheet.hairlineWidth * 2, marginTop: 6 },
  remove: { minHeight: 44, justifyContent: 'center' },
  warn: { borderRadius: 12, padding: 14, gap: 4 },
  danger: { marginTop: 32, paddingTop: 20, borderTopWidth: StyleSheet.hairlineWidth * 2 },
  delBtn: { minHeight: 50, borderRadius: 999, paddingHorizontal: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: '#b71c1c' },
});
