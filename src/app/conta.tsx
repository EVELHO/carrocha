import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { PERKS } from '@/components/gate';
import { Button, Txt, tick } from '@/components/ui';
import { F, useTheme, Y } from '@/constants/theme';
import { byId, priceLine } from '@/data/cars';
import { useAccount } from '@/state/account';

export default function Conta() {
  const { user } = useAccount();
  return user ? <Perfil /> : <Entrar />;
}

function Entrar() {
  const t = useTheme();
  const { modo } = useLocalSearchParams<{ modo?: string }>();
  const { signIn } = useAccount();
  const [criar, setCriar] = useState(modo !== 'entrar');
  const [f, setF] = useState({ nome: '', email: '', pass: '' });
  const [err, setErr] = useState('');

  const submit = () => {
    const email = f.email.trim().toLowerCase();
    if (criar && !f.nome.trim()) return setErr('Escreva o seu nome.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setErr('Escreva um email válido, por exemplo ana@gmail.com.');
    if (f.pass.length < 8) return setErr('A palavra-passe precisa de pelo menos 8 caracteres.');
    setErr('');
    tick();
    signIn({ nome: criar ? f.nome.trim() : email.split('@')[0], email });
    router.back();
  };

  const input = (label: string, key: keyof typeof f, props: TextInputProps) => (
    <View style={{ gap: 6 }}>
      <Txt v="label">{label}</Txt>
      <TextInput value={f[key]} onChangeText={(v) => setF((x) => ({ ...x, [key]: v }))} placeholderTextColor={t.soft} onSubmitEditing={submit}
        style={[st.input, { borderColor: t.line, color: t.ink, backgroundColor: t.bg }]} {...props} />
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 24, paddingTop: 28, paddingBottom: 40, gap: 16 }}>
        <Txt v="title" style={{ fontSize: 28, lineHeight: 32 }}>{criar ? 'Crie a sua conta grátis' : 'Entrar na sua conta'}</Txt>
        {criar && (
          <View style={{ gap: 8, marginBottom: 4 }}>
            {PERKS.map((p) => (
              <View key={p} style={{ flexDirection: 'row', gap: 10 }}>
                <View style={st.tick}><Text style={{ fontFamily: F.xb, fontSize: 12, color: '#1b1d22' }}>✓</Text></View>
                <Txt style={{ flex: 1 }}>{p}</Txt>
              </View>
            ))}
          </View>
        )}
        {criar && input('Nome', 'nome', { autoComplete: 'name', textContentType: 'name', placeholder: 'Ana Silva' })}
        {input('Email', 'email', { autoComplete: 'email', textContentType: 'emailAddress', keyboardType: 'email-address', autoCapitalize: 'none', placeholder: 'ana@gmail.com' })}
        {input('Palavra-passe', 'pass', { secureTextEntry: true, autoComplete: criar ? 'new-password' : 'current-password', textContentType: criar ? 'newPassword' : 'password', placeholder: 'Pelo menos 8 caracteres' })}
        {err ? <Txt v="label" color="#b71c1c" accessibilityRole="alert">{err}</Txt> : null}
        <Button label={criar ? 'Criar conta grátis' : 'Entrar'} kind="yellow" onPress={submit} />
        <Pressable onPress={() => { setCriar(!criar); setErr(''); }} accessibilityRole="button" style={st.link}>
          <Txt v="label" style={{ textDecorationLine: 'underline' }}>{criar ? 'Já tenho conta' : 'Ainda não tenho conta'}</Txt>
        </Pressable>
        <Txt v="small" color={t.soft}>Protótipo: a conta fica guardada só neste dispositivo e a palavra-passe não é verificada.</Txt>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Perfil() {
  const t = useTheme();
  const { user, saved, toggleSave, signOut } = useAccount();
  const cars = saved.map(byId).filter((c) => !!c);
  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 24, paddingTop: 28, paddingBottom: 40 }}>
      <Txt v="title" style={{ fontSize: 28, lineHeight: 32 }}>Olá, {user!.nome}</Txt>
      <Txt color={t.soft} style={{ marginTop: 4 }}>{user!.email}</Txt>

      <Txt v="h2" style={{ marginTop: 28 }}>Carros guardados</Txt>
      {cars.length === 0 ? (
        <Txt color={t.soft} style={{ marginTop: 8 }}>Ainda não guardou nenhum. Abra um carro da lista e toque em Guardar para o ter aqui.</Txt>
      ) : cars.map((c) => (
        <View key={c.id} style={[st.row, { borderTopColor: t.line }]}>
          <Pressable style={{ flex: 1 }} accessibilityRole="button" onPress={() => { router.back(); router.push({ pathname: '/carro/[id]', params: { id: c.id } }); }}>
            <Txt v="h3">{c.n}</Txt>
            <Txt v="small" color={t.soft}>{[c.yrs, c.f, priceLine(c)].filter(Boolean).join('   ')}</Txt>
          </Pressable>
          <Pressable onPress={() => toggleSave(c.id)} accessibilityRole="button" accessibilityLabel={`Remover ${c.n}`} hitSlop={6} style={st.remove}>
            <Txt v="small" color={t.soft} style={{ textDecorationLine: 'underline' }}>Remover</Txt>
          </Pressable>
        </View>
      ))}

      <Button label="Terminar sessão" kind="outline" onPress={() => { signOut(); router.back(); }} style={{ marginTop: 32, alignSelf: 'flex-start' }} />
    </ScrollView>
  );
}

const st = StyleSheet.create({
  input: { minHeight: 50, borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 14, fontFamily: F.r, fontSize: 16 },
  tick: { width: 20, height: 20, borderRadius: 10, backgroundColor: Y, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  link: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderTopWidth: StyleSheet.hairlineWidth * 2, marginTop: 6 },
  remove: { minHeight: 44, justifyContent: 'center' },
});
