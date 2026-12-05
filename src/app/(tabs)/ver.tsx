import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LegalLinks } from '@/components/legal';
import { Button, Check, Txt, tick } from '@/components/ui';
import { supabase, ptError } from '@/lib/supabase';
import { useAccount } from '@/state/account';
import { ASPHALT, F, useTheme, Y } from '@/constants/theme';
import { P } from '@/data/cars';
import { SERVICES, desde, service } from '@/data/money';
import { usePrefs } from '@/state/prefs';

const CHECKS = [
  'Carroçaria, pneus, travões e sinais de acidente',
  'Motor, caixa e luzes de aviso, com leitura de erros',
  'Test drive com olhos de mecânico',
  'Documento Único Automóvel e registo sem penhoras',
  'Inspeção periódica em dia e histórico de revisões',
  'Quilómetros coerentes com o historial',
];
const STEPS = ['Escolha o tipo de ajuda e diga-nos que carro é.', 'Vemos o seu pedido e ligamos-lhe com o preço final. Só marcamos se aceitar.', 'Vemos o carro e entregamos-lhe um relatório com o que encontrámos.'];

export default function Ver() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { st, draft, setDraft } = usePrefs();
  const [f, setF] = useState({ nome: '', tel: '', link: '', dia: '', notas: '' });
  const [bad, setBad] = useState<string[]>([]);
  const [done, setDone] = useState('');
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sendErr, setSendErr] = useState('');
  const { user } = useAccount();

  const sv = service(draft.servico);
  const remote = sv.id === 'anuncio';
  const submit = async () => {
    if (busy) return;
    const miss: string[] = [];
    if (!f.nome.trim()) miss.push('o nome');
    if (f.tel.replace(/\D/g, '').length < 9) miss.push('um telemóvel válido');
    if (!draft.carro.trim()) miss.push('o carro');
    if (remote && !f.link.trim()) miss.push('o link do anúncio');
    if (!remote && !draft.distrito) miss.push('o distrito');
    if (!ok) miss.push('a autorização para o contactarmos');
    setBad(miss);
    if (miss.length) return;
    const prioridades = st.order.map((k) => `${P[k].l} ${Math.round(st.w[k] ?? 0)}%`).join(', ');
    setBusy(true); setSendErr('');
    const { error } = await supabase.from('service_requests').insert({
      servico: sv.id, preco: sv.preco, nome: f.nome.trim(), telemovel: f.tel.trim(), email: user?.email ?? null,
      carro: draft.carro.trim(), link: f.link.trim() || null, distrito: remote ? null : draft.distrito || null,
      dia: remote ? null : f.dia.trim() || null, notas: f.notas.trim() || null, prioridades, consentimento: true,
    });
    setBusy(false);
    if (error) { setSendErr(ptError(error)); return; }
    tick();
    setDone([
      `Pedido: ${sv.nome} (${desde(sv.preco).toLowerCase()}, preço final a confirmar)`,
      `Nome: ${f.nome.trim()}`,
      `Telemóvel: ${f.tel.trim()}`,
      `Carro: ${draft.carro.trim()}`,
      f.link.trim() && `Anúncio: ${f.link.trim()}`,
      draft.distrito && `Distrito: ${draft.distrito}`,
      !remote && `Dia: ${f.dia.trim() || 'a combinar'}`,
      f.notas.trim() && `Notas: ${f.notas.trim()}`,
      `Prioridades: ${prioridades}`,
    ].filter(Boolean).join('\n'));
  };

  const field = (label: string, key: keyof typeof f, props: TextInputProps = {}, opt = false) => (
    <View style={{ gap: 6 }}>
      <Text style={[st_.label, { color: '#1b1d22' }]}>{label}{opt ? <Text style={{ fontFamily: F.r, color: '#5d6069' }}> (opcional)</Text> : null}</Text>
      <TextInput value={f[key]} onChangeText={(v) => setF((x) => ({ ...x, [key]: v }))} placeholderTextColor="#8a8d94" style={st_.input} {...props} />
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.tar }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: insets.top + 20, paddingHorizontal: 20, paddingBottom: 40 }}>
        <Txt v="title" color={Y} style={{ fontSize: 34, lineHeight: 38 }}>Vamos ver o carro consigo</Txt>
        <Txt color="#c9cbd0" style={{ marginTop: 12 }}>Encontrou um carro, novo ou usado? Um especialista vai consigo ao stand ou ao vendedor particular, verifica o carro e os papéis, e diz-lhe o que pensa antes de pagar.</Txt>

        <Txt v="h3" color="#eceae4" style={{ marginTop: 24, marginBottom: 10 }}>O que verificamos</Txt>
        {CHECKS.map((c) => (
          <View key={c} style={{ flexDirection: 'row', gap: 12, marginBottom: 8 }}>
            <Text style={{ color: Y, fontFamily: F.xb, fontSize: 16 }}>✓</Text>
            <Txt color="#eceae4" style={{ flex: 1 }}>{c}</Txt>
          </View>
        ))}

        <Txt v="h3" color="#eceae4" style={{ marginTop: 18, marginBottom: 10 }}>Como funciona</Txt>
        {STEPS.map((s, i) => (
          <View key={s} style={{ flexDirection: 'row', gap: 14, marginBottom: 10, alignItems: 'baseline' }}>
            <Text style={{ color: Y, fontFamily: F.display, fontSize: 22, width: 18 }}>{i + 1}</Text>
            <Txt color="#eceae4" style={{ flex: 1 }}>{s}</Txt>
          </View>
        ))}

        <Txt v="h3" color="#eceae4" style={{ marginTop: 18, marginBottom: 10 }}>Que ajuda quer</Txt>
        <View style={{ gap: 10 }} accessibilityRole="radiogroup">
          {SERVICES.map((s) => {
            const on = s.id === sv.id;
            return (
              <Pressable key={s.id} onPress={() => { tick(); setDraft({ servico: s.id }); }} accessibilityRole="radio" accessibilityState={{ checked: on }}
                style={({ pressed }) => [st_.svc, on && st_.svcOn, { opacity: pressed ? 0.85 : 1 }]}>
                <View style={[st_.radio, on && { borderColor: ASPHALT }]}>{on ? <View style={st_.radioDot} /> : null}</View>
                <View style={{ flex: 1 }}>
                  <Text style={[st_.svcName, on && { color: ASPHALT }]}>{s.nome}</Text>
                  <Text style={[st_.svcDesc, on && { color: '#3d3510' }]}>{s.desc}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={[st_.svcFrom, on && { color: '#3d3510' }]}>a partir de</Text>
                  <Text style={[st_.svcPrice, on && { color: ASPHALT }]}>{s.preco}{'\u00a0'}€</Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={st_.card}>
          {done ? (
            <View style={{ gap: 14 }}>
              <Text style={{ fontFamily: F.display, fontSize: 22, color: ASPHALT }} accessibilityRole="header">Pedido enviado</Text>
              <Text style={{ fontFamily: F.r, fontSize: 16, lineHeight: 23, color: ASPHALT }}>Ligamos-lhe nas próximas 24 horas úteis com o preço final. Só marcamos se aceitar. Este é o resumo do seu pedido:</Text>
              <View style={{ backgroundColor: '#f3f2ee', borderRadius: 10, padding: 14 }}>
                <Text style={{ fontFamily: F.r, fontSize: 15, lineHeight: 22, color: ASPHALT }}>{done}</Text>
              </View>
              <Button label="Partilhar resumo" kind="yellow" onPress={() => Share.share({ message: done }).catch(() => {})} />
              <Pressable onPress={() => { setDone(''); setOk(false); setF({ nome: f.nome, tel: f.tel, link: '', dia: '', notas: '' }); setDraft({ carro: '' }); }} style={[st_.outline]} accessibilityRole="button">
                <Text style={{ fontFamily: F.sb, fontSize: 16, color: ASPHALT }}>Fazer outro pedido</Text>
              </Pressable>
            </View>
          ) : (
            <View style={{ gap: 16 }}>
              {field('Nome', 'nome', { autoComplete: 'name', textContentType: 'name', maxLength: 120 })}
              {field('Telemóvel', 'tel', { keyboardType: 'phone-pad', autoComplete: 'tel', textContentType: 'telephoneNumber', placeholder: '912 345 678', maxLength: 20 })}
              <View style={{ gap: 6 }}>
                <Text style={[st_.label, { color: ASPHALT }]}>Que carro quer ver</Text>
                <TextInput value={draft.carro} onChangeText={(v) => setDraft({ carro: v })} maxLength={200} placeholder="Ex.: Toyota Yaris Hybrid de 2021" placeholderTextColor="#8a8d94" style={st_.input} />
              </View>
              {field('Link do anúncio', 'link', { keyboardType: 'url', autoCapitalize: 'none', placeholder: 'https://', maxLength: 600 }, !remote)}
              {!remote && <View style={{ gap: 6 }}>
                <Text style={[st_.label, { color: ASPHALT }]}>Distrito</Text>
                <Pressable onPress={() => router.push('/distrito')} accessibilityRole="button" accessibilityLabel={`Distrito: ${draft.distrito || 'escolher'}`} style={[st_.input, { justifyContent: 'center' }]}>
                  <Text style={{ fontFamily: F.r, fontSize: 16, color: draft.distrito ? ASPHALT : '#8a8d94' }}>{draft.distrito || 'Escolher'}</Text>
                </Pressable>
              </View>}
              {!remote && field('Dia que prefere', 'dia', { placeholder: 'Ex.: sábado de manhã', maxLength: 120 }, true)}
              {field('Mais alguma coisa', 'notas', { multiline: true, maxLength: 2000, placeholder: 'Ex.: é um particular, só pode ao fim de semana', style: [st_.input, { minHeight: 88, textAlignVertical: 'top', paddingTop: 12 }] }, true)}
              {bad.length ? <Text accessibilityRole="alert" style={{ fontFamily: F.sb, fontSize: 15, color: '#b71c1c' }}>Falta preencher {bad.join(', ')}.</Text> : null}
              <Check on={ok} onPress={() => setOk(!ok)} dark>
                <Text style={st_.small}>Aceito que usem estes dados para me contactarem sobre este pedido, como explica a Política de Privacidade.</Text>
              </Check>
              {sendErr ? <Text accessibilityRole="alert" style={{ fontFamily: F.sb, fontSize: 15, color: '#b71c1c' }}>{sendErr}</Text> : null}
              <Button label={busy ? 'A enviar…' : 'Pedir preço final'} kind="yellow" onPress={submit} />
              <Text style={st_.small}>{desde(sv.preco)}. Uma pessoa da nossa equipa vê o seu pedido e liga-lhe com o preço final. Não paga nada agora: só paga, por MB WAY, se aceitar.</Text>
            </View>
          )}
        </View>
        <LegalLinks color="#c9cbd0" style={{ marginTop: 18 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const st_ = StyleSheet.create({
  svc: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', borderWidth: 2, borderColor: '#3a3d44', borderRadius: 14, padding: 14 },
  svcOn: { backgroundColor: Y, borderColor: Y },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#8a8d94', alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: ASPHALT },
  svcName: { fontFamily: F.b, fontSize: 16, color: '#fff' },
  svcDesc: { fontFamily: F.r, fontSize: 14, lineHeight: 19, color: '#b9bbc0', marginTop: 3 },
  svcFrom: { fontFamily: F.r, fontSize: 12, color: '#b9bbc0' },
  svcPrice: { fontFamily: F.display, fontSize: 20, color: Y },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 20, marginTop: 22 },
  label: { fontFamily: F.sb, fontSize: 15 },
  input: { minHeight: 50, borderWidth: 1.5, borderColor: '#c9c7c0', borderRadius: 12, paddingHorizontal: 14, fontFamily: F.r, fontSize: 16, color: ASPHALT, backgroundColor: '#fff' },
  small: { fontFamily: F.r, fontSize: 13, lineHeight: 18, color: '#5d6069' },
  outline: { minHeight: 48, borderRadius: 999, borderWidth: 2, borderColor: ASPHALT, alignItems: 'center', justifyContent: 'center' },
});
