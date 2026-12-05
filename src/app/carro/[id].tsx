import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Gate } from '@/components/gate';
import { Button, Note, ScoreBars, Txt, tick } from '@/components/ui';
import { BUSINESS } from '@/constants/business';
import { F, useTheme, Y } from '@/constants/theme';
import { byId, note, priceLine, score, strengths, type Car } from '@/data/cars';
import { DOWN, SERVICES, TERMS, desde, euros, monthly, refPrice } from '@/data/money';
import { useAccount } from '@/state/account';
import { usePrefs } from '@/state/prefs';

export default function CarSheet() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { st, setDraft } = usePrefs();
  const { user, saved, toggleSave } = useAccount();
  const c = byId(String(id));
  if (!c) {
    return (
      <View style={{ flex: 1, padding: 24, backgroundColor: t.bg }}>
        <Txt v="h2">Carro não encontrado</Txt>
        <Button label="Voltar" kind="outline" onPress={() => router.back()} style={{ marginTop: 16, alignSelf: 'flex-start' }} />
      </View>
    );
  }
  const m = Math.round(score(c, st.order, st.w));
  const w = strengths(c, st.order, st.w);
  const meta = [c.yrs, c.t, c.f, `${c.e} ${c.hp} cv`, c.l ? `${c.l} L/100 km` : ''].filter(Boolean).join('   ');
  const isSaved = saved.includes(c.id);
  const book = () => {
    setDraft({ carro: c.used ? `${c.n} (${c.yrs})` : c.n, servico: 'ver' });
    router.dismissAll();
    router.navigate('/ver');
  };

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 24, paddingTop: 28, paddingBottom: 40 }}>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
        <Txt v="title" style={{ fontSize: 28, lineHeight: 32, flex: 1 }}>{c.n}</Txt>
        {user && (
          <Pressable onPress={() => { tick(); toggleSave(c.id); }} accessibilityRole="button" accessibilityState={{ selected: isSaved }}
            style={[sx.save, { borderColor: t.ink }, isSaved && { backgroundColor: t.ink }]}>
            <Text style={{ fontFamily: F.b, fontSize: 14, color: isSaved ? t.bg : t.ink }}>{isSaved ? 'Guardado' : 'Guardar'}</Text>
          </Pressable>
        )}
      </View>
      <Txt v="small" color={t.soft} style={{ marginTop: 6 }}>{meta}</Txt>
      <Txt v="label" style={{ marginTop: 4 }}>{priceLine(c)}</Txt>

      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 20 }}>
        <Txt v="big">{m}</Txt>
        <Txt color={t.soft}>de 100 com as suas prioridades</Txt>
      </View>

      {user ? (
        <>
          {c.why ? <Txt style={{ marginTop: 14 }}>{c.why}</Txt> : null}
          <Txt v="small" style={{ marginTop: 10, marginBottom: 14 }}>{w.strong} {w.weak}</Txt>
          <ScoreBars car={c} order={st.order} />
          {note(c) ? <View style={{ marginTop: 14 }}><Note text={note(c)} /></View> : null}
          <Loan car={c} />
        </>
      ) : (
        <Gate style={{ marginTop: 20 }} title="Veja porque é que este carro lhe serve" perks={[
          'A nota em cada uma das suas prioridades',
          'O que deve saber antes de o comprar',
          'Quanto pagaria por mês com crédito',
        ]} />
      )}

      <View style={[sx.help, { borderColor: t.line }]}>
        <Txt v="h3">Quer vê-lo antes de comprar?</Txt>
        <Txt color={t.soft} style={{ marginTop: 4, marginBottom: 14 }}>Um especialista vai consigo, faz o test drive e confirma os papéis. {desde(SERVICES[1].preco)}, preço final confirmado antes de marcar.</Txt>
        <Button label="Ver este carro com um especialista" kind={user ? 'solid' : 'yellow'} onPress={book} />
      </View>
    </ScrollView>
  );
}

function Loan({ car }: { car: Car }) {
  const t = useTheme();
  const price = refPrice(car);
  const [down, setDown] = useState(20);
  const [n, setN] = useState(60);
  const amount = price * (1 - down / 100);
  const pm = monthly(amount, n);
  return (
    <View style={[sx.loan, { backgroundColor: t.dark ? '#24262b' : '#f6f5f1' }]}>
      <Txt v="h3">Quanto pagaria por mês</Txt>
      <Txt v="small" color={t.soft} style={{ marginTop: 2 }}>Para um preço de {euros(price)}{car.used ? ', o meio da faixa habitual' : ''}.</Txt>

      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 14 }}>
        <Text style={{ fontFamily: F.display, fontSize: 40, color: t.ink, fontVariant: ['tabular-nums'] }} accessibilityLiveRegion="polite">{euros(pm)}</Text>
        <Txt color={t.soft}>por mês</Txt>
      </View>

      <Txt v="label" style={{ marginTop: 14 }}>Entrada</Txt>
      <Seg options={DOWN} value={down} onChange={setDown} label={(d) => `${d}%`} />
      <Txt v="label" style={{ marginTop: 12 }}>Prazo</Txt>
      <Seg options={TERMS} value={n} onChange={setN} label={(m) => `${m / 12} anos`} />

      <Txt v="small" color={t.soft} style={{ marginTop: 12 }}>Financia {euros(amount)}. Simulação indicativa: a taxa real depende da proposta.</Txt>
      {!!BUSINESS.intermediarioCredito && <Button label="Pedir propostas de crédito" kind="outline" style={{ marginTop: 14 }}
        onPress={() => router.push({ pathname: '/credito', params: { id: car.id, valor: String(Math.round(amount)), meses: String(n) } })} />}
    </View>
  );
}

function Seg<T extends number>({ options, value, onChange, label }: { options: T[]; value: T; onChange: (v: T) => void; label: (v: T) => string }) {
  const t = useTheme();
  return (
    <View style={[sx.seg, { borderColor: t.line }]} accessibilityRole="radiogroup">
      {options.map((o) => (
        <Pressable key={o} onPress={() => { tick(); onChange(o); }} accessibilityRole="radio" accessibilityState={{ checked: o === value }}
          style={[sx.segBtn, o === value && { backgroundColor: Y }]}>
          <Text style={{ fontFamily: o === value ? F.b : F.m, fontSize: 14, color: o === value ? '#1b1d22' : t.ink }} numberOfLines={1}>{label(o)}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const sx = StyleSheet.create({
  save: { borderWidth: 2, borderRadius: 999, paddingHorizontal: 14, minHeight: 40, justifyContent: 'center', marginTop: 2 },
  loan: { borderRadius: 18, padding: 18, marginTop: 24 },
  seg: { flexDirection: 'row', borderWidth: 1.5, borderRadius: 12, padding: 3, marginTop: 6 },
  segBtn: { flex: 1, minHeight: 40, borderRadius: 9, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2 },
  help: { borderTopWidth: StyleSheet.hairlineWidth * 2, marginTop: 28, paddingTop: 22 },
});
