import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { Button, Note, ScoreBars, Txt } from '@/components/ui';
import { useTheme } from '@/constants/theme';
import { byId, note, priceLine, score, strengths } from '@/data/cars';
import { usePrefs } from '@/state/prefs';

export default function CarSheet() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { st, setDraft } = usePrefs();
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

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 24, paddingTop: 28, paddingBottom: 40 }}>
      <Txt v="title" style={{ fontSize: 28, lineHeight: 32 }}>{c.n}</Txt>
      <Txt v="small" color={t.soft} style={{ marginTop: 6 }}>{meta}</Txt>
      <Txt v="label" style={{ marginTop: 4 }}>{priceLine(c)}</Txt>

      {c.why ? <Txt style={{ marginTop: 16 }}>{c.why}</Txt> : null}
      <Txt v="small" style={{ marginTop: 10 }}>{w.strong} {w.weak}</Txt>
      {note(c) ? <View style={{ marginTop: 14 }}><Note text={note(c)} /></View> : null}

      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 24, marginBottom: 12 }}>
        <Txt v="big">{m}</Txt>
        <Txt color={t.soft}>de 100 com as suas prioridades</Txt>
      </View>
      <ScoreBars car={c} order={st.order} />

      <Button
        label="Ver este carro com um especialista"
        kind="yellow"
        style={{ marginTop: 28 }}
        onPress={() => {
          setDraft({ carro: c.used ? `${c.n} (${c.yrs})` : c.n });
          router.dismissAll();
          router.navigate('/ver');
        }}
      />
    </ScrollView>
  );
}
