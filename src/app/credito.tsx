import { Link, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { Button, Check, Txt, tick } from '@/components/ui';
import { BUSINESS } from '@/constants/business';
import { ptError, supabase } from '@/lib/supabase';
import { F, useTheme } from '@/constants/theme';
import { byId } from '@/data/cars';
import { TAN, euros, monthly } from '@/data/money';
import { useAccount } from '@/state/account';

// Loan request: a lead passed to a partner lender, with the person's explicit consent.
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
  const [busy, setBusy] = useState(false);
  const [ok, setOk] = useState({ contacto: false, partilha: false });

  const submit = async () => {
    if (busy) return;
    if (!f.nome.trim()) return setErr('Escreva o seu nome.');
    if (f.tel.replace(/\D/g, '').length < 9) return setErr('Escreva um telemóvel válido.');
    if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) return setErr('Escreva um email válido ou deixe em branco.');
    if (!ok.contacto || !ok.partilha) return setErr('Para pedirmos propostas precisamos das duas autorizações.');
    const renda = parseInt(f.renda.replace(/\D/g, ''), 10);
    setErr(''); setBusy(true);
    const { error } = await supabase.from('loan_requests').insert({
      car_id: c?.id ?? null, carro: c ? `${c.n}${c.yrs ? ` (${c.yrs})` : ''}` : 'Carro', valor: Math.round(amount), meses: n,
      nome: f.nome.trim(), telemovel: f.tel.trim(), email: f.email.trim() || null, rendimento: Number.isFinite(renda) ? renda : null,
      consentimento: true, partilha_parceiro: true,
    });
    setBusy(false);
    if (error) return setErr(ptError(error));
    tick();
    setDone(true);
  };

  if (!BUSINESS.intermediarioCredito) {
    return (
      <View style={{ flex: 1, backgroundColor: t.bg, padding: 24, paddingTop: 32 }}>
        <Txt v="title" style={{ fontSize: 28, lineHeight: 32 }}>Em breve</Txt>
        <Txt style={{ marginTop: 12 }}>Os pedidos de crédito ainda não estão disponíveis.</Txt>
      </View>
    );
  }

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
          <Txt>Enviámos o pedido. Uma financeira parceira liga-lhe nos próximos dias úteis com a proposta. Não tem de aceitar nenhuma.</Txt>
        ) : (
          <>
            <Txt color={t.soft}>Pedimos propostas a financeiras parceiras e mostramos-lhe a mais barata. Pedir não o obriga a nada.</Txt>
            {input('Nome', 'nome', { autoComplete: 'name', maxLength: 120 })}
            {input('Telemóvel', 'tel', { keyboardType: 'phone-pad', autoComplete: 'tel', placeholder: '912 345 678', maxLength: 20 })}
            {input('Email', 'email', { keyboardType: 'email-address', autoCapitalize: 'none', autoComplete: 'email', maxLength: 200 })}
            {input('Rendimento líquido mensal (opcional)', 'renda', { keyboardType: 'numeric', placeholder: 'Ex.: 1400', maxLength: 6 })}
            <Check on={ok.contacto} onPress={() => setOk((o) => ({ ...o, contacto: !o.contacto }))}>
              <Txt v="small">Aceito ser contactado sobre este pedido de crédito.</Txt>
            </Check>
            <Check on={ok.partilha} onPress={() => setOk((o) => ({ ...o, partilha: !o.partilha }))}>
              <Txt v="small">Autorizo que enviem estes dados a uma entidade financeira parceira para me fazer uma proposta. Posso retirar esta autorização a qualquer momento (<Link href="/privacidade" style={{ textDecorationLine: 'underline' }}>Política de Privacidade</Link>).</Txt>
            </Check>
            {err ? <Txt v="label" color="#b71c1c" accessibilityRole="alert">{err}</Txt> : null}
            <Button label={busy ? 'A enviar…' : 'Pedir propostas'} kind="yellow" onPress={submit} />
            <Txt v="small" color={t.soft}>Intermediário de crédito registado no Banco de Portugal n.º {BUSINESS.intermediarioCredito}.</Txt>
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
