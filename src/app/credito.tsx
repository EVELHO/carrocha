import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { Button, Txt } from '@/components/ui';
import { F, useTheme } from '@/constants/theme';
import { byId } from '@/data/cars';
import { TAN, euros, monthly } from '@/data/money';
import { useAccount } from '@/state/account';

// Loan request: a lead for a partner lender. Not sent anywhere yet.
export default function Credito() {
  const t = useTheme();
  const { id, valor, meses } = useLocalSearchParams<{ id: string; valor: string; meses: string }>();
  const { user } = useAccount();
  const c = byId(String(id));
  const amount = Number(valor) || 0;
  const n = Number(meses) || 60;
  const [f, setF] = useState({ nome: user?.nome ?? '', tel: '', email: user?.email ?? '', renda: '' });
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);

  const submit = () => {
    if (!f.nome.trim()) return setErr('Escreva o seu nome.');
    if (f.tel.replace(/\D/g, '').length < 9) return setErr('Escreva um telemóvel válido.');
    setErr('');
    setDone(true);
  };

  const input = (label: string, key: keyof typeof f, props: TextInputProps = {}) => (
    <View style={{ gap: 6 }}>
      <Txt v="label">{label}</Txt>
      <TextInput value={f[key]} onChangeText={(v) => setF((x) => ({ ...x, [key]: v }))} placeholderTextColor={t.soft}
        style={[st.input, { borderColor: t.line, color: t.ink }]} {...props} />
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 24, paddingTop: 28, paddingBottom: 40, gap: 16 }}>
        <Txt v="title" style={{ fontSize: 28, lineHeight: 32 }}>{done ? 'Pedido de crédito pronto' : 'Pedir propostas de crédito'}</Txt>
        <View style={[st.sum, { backgroundColor: t.track }]}>
          <Txt v="label">{c?.n ?? 'Carro'}</Txt>
          <Txt>{euros(amount)} em {n} meses, cerca de <Txt v="h3">{euros(monthly(amount, n))} por mês</Txt></Txt>
          <Txt v="small" color={t.soft}>Simulação com TAN de referência de {String(TAN).replace('.', ',')}%. A TAEG e a prestação reais vêm na proposta de cada financeira.</Txt>
        </View>
        {done ? (
          <Txt>Uma financeira parceira liga-lhe para apresentar a proposta. Não tem de aceitar nenhuma.{'\n\n'}Protótipo: o pedido ainda não é enviado.</Txt>
        ) : (
          <>
            <Txt color={t.soft}>Pedimos propostas a financeiras parceiras e mostramos-lhe a mais barata. Pedir não o obriga a nada.</Txt>
            {input('Nome', 'nome', { autoComplete: 'name' })}
            {input('Telemóvel', 'tel', { keyboardType: 'phone-pad', autoComplete: 'tel', placeholder: '912 345 678' })}
            {input('Email', 'email', { keyboardType: 'email-address', autoCapitalize: 'none', autoComplete: 'email' })}
            {input('Rendimento líquido mensal (opcional)', 'renda', { keyboardType: 'numeric', placeholder: 'Ex.: 1400' })}
            {err ? <Txt v="label" color="#b71c1c" accessibilityRole="alert">{err}</Txt> : null}
            <Button label="Pedir propostas" kind="yellow" onPress={submit} />
            <Txt v="small" color={t.soft}>Protótipo: este formulário ainda não envia o pedido.</Txt>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  input: { minHeight: 50, borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 14, fontFamily: F.r, fontSize: 16 },
  sum: { borderRadius: 14, padding: 16, gap: 6 },
});
