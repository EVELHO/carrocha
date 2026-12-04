import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GuestFlow } from '@/components/guest-flow';
import { PriorityStrip } from '@/components/priority-strip';
import { Chip, Note, ScoreBars, Txt, tick } from '@/components/ui';
import { F, useTheme } from '@/constants/theme';
import { BUDGETS, FUELS, K, P, PRESETS, YEARS, eur, note, priceLine, strengths, type Car } from '@/data/cars';
import { useAccount } from '@/state/account';
import { MAX, usePrefs } from '@/state/prefs';

export default function Escolher() {
  const { ready, user } = useAccount();
  if (!ready) return null;
  return user ? <Full /> : <GuestFlow />;
}

function Full() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { st, set, toggle, preset, ranked } = usePrefs();
  const { user, saved } = useAccount();
  const [all, setAll] = useState(false);
  const u = st.cond === 'usado';
  const shown = all ? ranked : ranked.slice(0, 8);
  const presetOn = (name: string) => {
    const p = PRESETS[name], ks = Object.keys(p);
    return ks.length === st.order.length && ks.every((k) => st.order.includes(k as any) && Math.abs((st.w as any)[k] - (p as any)[k]) < 0.5);
  };

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={[st_.band, { backgroundColor: t.band, paddingTop: insets.top + 20 }]}>
        <View style={st_.me}>
          <Txt v="label" color={t.bandInk}>Olá, {user!.nome}</Txt>
          <Pressable onPress={() => router.push('/conta')} accessibilityRole="button" hitSlop={8} style={[st_.meBtn, { borderColor: t.bandInk }]}>
            <Text style={{ fontFamily: F.b, fontSize: 14, color: t.bandInk }}>{saved.length ? `Guardados (${saved.length})` : 'A minha conta'}</Text>
          </Pressable>
        </View>
        <Txt v="title" color={t.bandInk}>O que é mais importante no seu próximo carro?</Txt>
        <Txt color={t.bandSoft} style={{ marginTop: 10 }}>Escolha o que lhe interessa e arraste as divisórias. A lista em baixo muda de ordem à medida que ajusta.</Txt>

        <View style={[st_.seg2, { borderColor: t.bandInk }]} accessibilityRole="radiogroup">
          {(['novo', 'usado'] as const).map((c) => (
            <Pressable key={c} onPress={() => { tick(); set({ cond: c }); setAll(false); }} accessibilityRole="radio" accessibilityState={{ checked: st.cond === c }}
              style={[st_.seg2Btn, st.cond === c && { backgroundColor: t.bandInk }]}>
              <Text style={{ fontFamily: F.b, fontSize: 16, color: st.cond === c ? t.band : t.bandInk }}>{c === 'novo' ? 'Novo' : 'Usado'}</Text>
            </Pressable>
          ))}
        </View>

        {u && (
          <View style={{ marginTop: 16 }}>
            <Txt v="label" color={t.bandInk}>De que ano para cá?</Txt>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20, marginTop: 8 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 6 }}>
              {YEARS.map((y) => (
                <Pressable key={y} onPress={() => { tick(); set({ year: y }); }} accessibilityRole="button" accessibilityState={{ selected: st.year === y }}
                  style={[st_.year, st.year === y && { backgroundColor: t.bandInk }]}>
                  <Text style={{ fontFamily: F.display, fontSize: 20, color: st.year === y ? t.band : t.bandInk }}>{y}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20, marginTop: 20, marginBottom: 16 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
          {Object.keys(PRESETS).map((n) => <Chip key={n} label={n} on={presetOn(n)} onPress={() => preset(n)} inBand />)}
        </ScrollView>

        <PriorityStrip />
        <Txt v="small" color={t.bandSoft} style={{ marginTop: 8, marginBottom: 16 }}>Pode escolher até {MAX} prioridades.</Txt>
        <View style={st_.wrap}>
          {K.map((k) => {
            const on = st.order.includes(k);
            return <Chip key={k} label={P[k].l} on={on} dotColor={P[k].c} inBand disabled={!on && st.order.length >= MAX} onPress={() => toggle(k)} />;
          })}
        </View>
      </View>

      <View style={st_.pad}>
        <Txt v="h2">{u ? `Os usados de ${st.year} para cá que mais lhe servem` : 'Os carros novos que mais lhe servem'}</Txt>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20, marginTop: 14 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
          {FUELS.map((f) => <Chip key={f} label={f} on={st.fuel === f} onPress={() => set({ fuel: f })} />)}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20, marginTop: 8 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
          {BUDGETS.map((b) => <Chip key={b} label={b ? `Até ${eur(b)}` : 'Qualquer preço'} on={st.budget === b} onPress={() => set({ budget: b })} />)}
        </ScrollView>
        <Txt v="small" color={t.soft} style={{ marginTop: 12, marginBottom: 4 }}>
          {u ? 'Usados que recomendamos, com o preço habitual em Portugal para cada geração.' : 'Carros novos à venda em Portugal, com preços de entrada aproximados.'} As notas de 0 a 10 são uma orientação.
        </Txt>

        {shown.length === 0 ? (
          <Txt style={{ paddingVertical: 32 }}>Nenhum carro desta lista cabe nesse orçamento{u ? ` de ${st.year} para cá` : ''}. Suba o orçamento ou escolha outro combustível.</Txt>
        ) : shown.map((c, i) => <CarRow key={c.id} car={c} rank={i + 1} />)}

        {ranked.length > 8 && (
          <Pressable onPress={() => setAll(!all)} style={[st_.more, { borderColor: t.ink }]} accessibilityRole="button">
            <Text style={{ fontFamily: F.sb, fontSize: 15, color: t.ink }}>{all ? 'Mostrar só os 8 primeiros' : `Mostrar os ${ranked.length} carros`}</Text>
          </Pressable>
        )}
      </View>
    </ScrollView>
  );
}

function CarRow({ car, rank }: { car: Car & { m: number }; rank: number }) {
  const t = useTheme();
  const { st } = usePrefs();
  const w = strengths(car, st.order, st.w);
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/carro/[id]', params: { id: car.id } })}
      accessibilityRole="button"
      accessibilityLabel={`${rank}. ${car.n}, ${Math.round(car.m)} de 100`}
      style={({ pressed }) => [st_.row, { borderTopColor: t.line, opacity: pressed ? 0.6 : 1 }]}>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Txt v="h3">{car.n}</Txt>
          <Txt v="small" color={t.soft} style={{ marginTop: 2 }}>{[car.t, car.f, `${car.e} ${car.hp} cv`, car.yrs].filter(Boolean).join('   ')}</Txt>
          <Txt v="small" color={t.soft}>{priceLine(car)}{car.l ? `   ${car.l} L/100 km` : ''}</Txt>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Txt v="big" style={{ fontVariant: ['tabular-nums'] }}>{Math.round(car.m)}</Txt>
          <Txt v="small" color={t.soft}>de 100</Txt>
        </View>
      </View>
      <Txt v="small" style={{ marginVertical: 10 }}>{w.strong}{w.weak ? <Text style={{ color: t.soft }}> {w.weak}</Text> : null}</Txt>
      <ScoreBars car={car} order={st.order} />
      {note(car) ? <View style={{ marginTop: 12 }}><Note text={note(car)} /></View> : null}
    </Pressable>
  );
}

const st_ = StyleSheet.create({
  band: { paddingHorizontal: 20, paddingBottom: 24 },
  me: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  meBtn: { borderWidth: 2, borderRadius: 999, paddingHorizontal: 14, minHeight: 40, justifyContent: 'center' },
  pad: { paddingHorizontal: 20, paddingTop: 28 },
  seg2: { flexDirection: 'row', alignSelf: 'flex-start', borderWidth: 2, borderRadius: 999, padding: 3, marginTop: 20 },
  seg2Btn: { paddingHorizontal: 26, minHeight: 40, borderRadius: 999, justifyContent: 'center' },
  year: { paddingHorizontal: 14, minHeight: 44, borderRadius: 10, justifyContent: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  row: { borderTopWidth: StyleSheet.hairlineWidth * 2, paddingVertical: 18, marginTop: 4 },
  more: { marginTop: 12, alignSelf: 'flex-start', borderWidth: 2, borderRadius: 999, paddingHorizontal: 20, minHeight: 46, justifyContent: 'center' },
});
