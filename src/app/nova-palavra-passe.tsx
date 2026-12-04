import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput } from 'react-native';

import { Button, Txt } from '@/components/ui';
import { F, useTheme } from '@/constants/theme';
import { useAccount } from '@/state/account';

// Opened from the password-reset email. The link signs the person in, then they choose a new password.
export default function NovaPalavraPasse() {
  const t = useTheme();
  const { user, ready, setPassword } = useAccount();
  const [pass, setPass] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async () => {
    if (pass.length < 8) return setErr('A palavra-passe precisa de pelo menos 8 caracteres.');
    setBusy(true);
    const r = await setPassword(pass);
    setBusy(false);
    if (r.error) setErr(r.error); else setDone(true);
  };

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 24, paddingTop: 40, gap: 16, maxWidth: 520, width: '100%', alignSelf: 'center' }}>
      <Txt v="title" style={{ fontSize: 28, lineHeight: 32 }}>Nova palavra-passe</Txt>
      {done ? (
        <>
          <Txt>Palavra-passe alterada. Já tem a sessão iniciada.</Txt>
          <Button label="Continuar" kind="yellow" onPress={() => router.replace('/')} />
        </>
      ) : ready && !user ? (
        <>
          <Txt>Este link já não é válido. Os links duram uma hora e só podem ser usados uma vez.</Txt>
          <Button label="Pedir um link novo" kind="yellow" onPress={() => router.replace({ pathname: '/conta', params: { modo: 'entrar' } })} />
        </>
      ) : (
        <>
          <Txt color={t.soft}>Escolha a palavra-passe nova para {user?.email ?? 'a sua conta'}.</Txt>
          <TextInput value={pass} onChangeText={setPass} secureTextEntry autoComplete="new-password" textContentType="newPassword" placeholder="Pelo menos 8 caracteres"
            placeholderTextColor={t.soft} onSubmitEditing={submit} maxLength={72} accessibilityLabel="Palavra-passe nova"
            style={[st.input, { borderColor: t.line, color: t.ink }]} />
          {err ? <Txt v="label" color="#b71c1c" accessibilityRole="alert">{err}</Txt> : null}
          <Button label={busy ? 'Um momento…' : 'Guardar palavra-passe'} kind="yellow" onPress={submit} />
        </>
      )}
    </ScrollView>
  );
}

const st = StyleSheet.create({
  input: { minHeight: 50, borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 14, fontFamily: F.r, fontSize: 16 },
});
