import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Gate } from '@/components/gate';
import { Txt, tick } from '@/components/ui';
import { ASPHALT, F, useTheme, Y } from '@/constants/theme';
import { P, eur, priceLine, strengths, type PKey } from '@/data/cars';
import { SERVICES } from '@/data/money';
import { usePrefs } from '@/state/prefs';

// Guest flow: three questions, one per screen, then the top three cars.
const PICKS: { k: PKey; hint: string }[] = [
  { k: 'space', hint: 'Família, cão, malas, bicicletas' },
  { k: 'economy', hint: 'Faz muitos quilómetros' },
  { k: 'upkeep', hint: 'Poucas idas à oficina' },
  { k: 'price', hint: 'Gastar o menos possível' },
  { k: 'safety', hint: 'Estrelas Euro NCAP e ajudas à condução' },
  { k: 'reliability', hint: 'Que dure muitos anos sem avarias' },
];
const SPLIT = [[100], [60, 40], [50, 30, 20]];
const BUDGET = { novo: [20, 25, 30, 40, 0], usado: [10, 15, 20, 25, 0] };
const STEPS = 3;

export function GuestFlow() {
  const insets = useSafeAreaInsets();
  const { st, set } = usePrefs();
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState<PKey[]>([]);
  const scroll = useRef<any>(null);

  const go = (n: number) => { setStep(n); scroll.current?.scrollTo({ y: 0, animated: false }); };

  const pick = (k: PKey) => {
    tick();
    setPicks((p) => (p.includes(k) ? p.filter((x) => x !== k) : p.length < 3 ? [...p, k] : p));
  };
  const finish = () => {
    const w = Object.fromEntries(picks.map((k, i) => [k, SPLIT[picks.length - 1][i]]));
    set({ order: picks, w, fuel: 'Todos' });
    go(3);
  };

  if (step === 3) return <Result onRestart={() => { setPicks([]); go(0); }} onBudget={() => go(1)} />;

  const u = st.cond === 'usado';
  return (
    <ScrollView ref={scroll} style={{ backgroundColor: Y }} contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 14, paddingHorizontal: 20, paddingBottom: 32 }}>
      <View style={st_.top}>
        {step > 0 ? (
          <Pressable onPress={() => go(step - 1)} accessibilityRole="button" hitSlop={8} style={st_.topBtn}>
            <Text style={st_.topText}>Voltar</Text>
          </Pressable>
        ) : <Text style={[st_.topText, { fontFamily: F.display }]}>Carrocha</Text>}
        <Pressable onPress={() => router.push({ pathname: '/conta', params: { modo: 'entrar' } })} accessibilityRole="button" hitSlop={8} style={st_.topBtn}>
          <Text style={st_.topText}>Entrar</Text>
        </Pressable>
      </View>

      <CenterLine step={step} />
      <Txt v="small" color="#4a3f05" style={{ marginTop: 10 }} accessibilityLiveRegion="polite">Pergunta {step + 1} de {STEPS}</Txt>

      {step === 0 && (
        <View style={{ marginTop: 18, gap: 12 }}>
          <Text style={st_.q}>Procura um carro novo ou usado?</Text>
          <Txt color="#4a3f05" style={{ marginBottom: 8 }}>Responda a três perguntas e mostramos-lhe os três carros que mais lhe servem.</Txt>
          <Slab title="Novo" hint="Garantia de fábrica, sem surpresas" on={false} onPress={() => { tick(); set({ cond: 'novo', budget: 0 }); go(1); }} />
          <Slab title="Usado" hint="De 2017 para cá, por bem menos dinheiro" on={false} onPress={() => { tick(); set({ cond: 'usado', year: 2017, budget: 0 }); go(1); }} />
        </View>
      )}

      {step === 1 && (
        <View style={{ marginTop: 18, gap: 12 }}>
          <Text style={st_.q}>Até quanto quer gastar?</Text>
          <Txt color="#4a3f05" style={{ marginBottom: 8 }}>{u ? 'Preço habitual de um usado em bom estado, em Portugal.' : 'Preço de entrada do carro novo, em Portugal.'}</Txt>
          {BUDGET[st.cond].map((b) => (
            <Slab key={b} title={b ? `Até ${eur(b)}` : 'Não tenho um limite'} on={st.budget === b} compact
              onPress={() => { tick(); set({ budget: b }); go(2); }} />
          ))}
        </View>
      )}

      {step === 2 && (
        <View style={{ marginTop: 18, gap: 10, flex: 1 }}>
          <Text style={st_.q}>O que conta mais para si?</Text>
          <Txt color="#4a3f05" style={{ marginBottom: 8 }}>Escolha até três, pela ordem de importância.</Txt>
          {PICKS.map(({ k, hint }) => {
            const i = picks.indexOf(k);
            return <Slab key={k} title={P[k].l} hint={hint} on={i >= 0} rank={i >= 0 ? i + 1 : undefined} disabled={i < 0 && picks.length >= 3} onPress={() => pick(k)} compact />;
          })}
          <Pressable onPress={finish} disabled={!picks.length} accessibilityRole="button" accessibilityState={{ disabled: !picks.length }}
            style={({ pressed }) => [st_.go, { opacity: !picks.length ? 0.35 : pressed ? 0.8 : 1 }]}>
            <Text style={{ fontFamily: F.b, fontSize: 17, color: Y }}>{picks.length ? 'Ver os meus carros' : 'Escolha pelo menos um'}</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

// Progress as a road's centre line: one dash per question, painted as you answer.
function CenterLine({ step }: { step: number }) {
  const anim = useRef(Array.from({ length: STEPS }, () => new Animated.Value(0))).current;
  useEffect(() => {
    Animated.parallel(anim.map((a, i) => Animated.timing(a, { toValue: i < step ? 1 : i === step ? 0.35 : 0, duration: 320, useNativeDriver: false }))).start();
  }, [step, anim]);
  return (
    <View style={{ flexDirection: 'row', gap: 12, marginTop: 22 }} accessible accessibilityLabel={`Pergunta ${step + 1} de ${STEPS}`}>
      {anim.map((a, i) => (
        <View key={i} style={st_.dashTrack}>
          <Animated.View style={[st_.dashFill, { width: a.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
        </View>
      ))}
    </View>
  );
}

function Slab({ title, hint, on, onPress, rank, disabled, compact }: { title: string; hint?: string; on: boolean; onPress: () => void; rank?: number; disabled?: boolean; compact?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityState={{ selected: on, disabled }}
      accessibilityLabel={rank ? `${title}, prioridade ${rank}` : title}
      style={({ pressed }) => [st_.slab, compact && { minHeight: 60, paddingVertical: 12 }, on && st_.slabOn, { opacity: disabled ? 0.4 : pressed ? 0.85 : 1 }]}>
      <View style={{ flex: 1 }}>
        <Text style={[st_.slabTitle, compact && { fontSize: 19 }, on && { color: Y }]}>{title}</Text>
        {hint ? <Text style={[st_.slabHint, on && { color: '#d8d4c4' }]}>{hint}</Text> : null}
      </View>
      {rank ? <View style={st_.rank}><Text style={st_.rankText}>{rank}</Text></View> : null}
    </Pressable>
  );
}

function Result({ onRestart, onBudget }: { onRestart: () => void; onBudget: () => void }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { st, ranked } = usePrefs();
  const top = ranked.slice(0, 3);
  const rest = ranked.length - top.length;
  const open = (id: string) => router.push({ pathname: '/carro/[id]', params: { id } });

  if (!top.length) {
    return (
      <View style={{ flex: 1, backgroundColor: Y, paddingTop: insets.top + 40, paddingHorizontal: 20, gap: 16 }}>
        <Text style={st_.q}>Nenhum carro da nossa lista cabe nesse orçamento.</Text>
        <Txt color="#4a3f05">Suba um pouco o orçamento para ver opções.</Txt>
        <Pressable onPress={onBudget} accessibilityRole="button" style={st_.go}><Text style={{ fontFamily: F.b, fontSize: 17, color: Y }}>Mudar orçamento</Text></Pressable>
      </View>
    );
  }

  const [first, ...others] = top;
  const s1 = strengths(first, st.order, st.w);
  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={{ backgroundColor: Y, paddingTop: insets.top + 14, paddingHorizontal: 20, paddingBottom: 26 }}>
        <View style={st_.top}>
          <Text style={[st_.topText, { fontFamily: F.display }]}>Carrocha</Text>
          <Pressable onPress={() => router.push({ pathname: '/conta', params: { modo: 'entrar' } })} accessibilityRole="button" hitSlop={8} style={st_.topBtn}>
            <Text style={st_.topText}>Entrar</Text>
          </Pressable>
        </View>
        <CenterLine step={3} />
        <Txt color="#4a3f05" style={{ marginTop: 20 }}>O {st.cond === 'usado' ? 'usado' : 'carro novo'} que mais lhe serve</Txt>
        <Pressable onPress={() => open(first.id)} accessibilityRole="button" accessibilityLabel={`${first.n}, ${Math.round(first.m)} de 100. Ver detalhes`}>
          <Text style={st_.hero}>{first.n}</Text>
          <Text style={{ fontFamily: F.sb, fontSize: 15, color: ASPHALT, marginTop: 6 }}>{[first.yrs, first.f, priceLine(first)].filter(Boolean).join('   ')}</Text>
          <View style={st_.scoreRow}>
            <Text style={st_.score}>{Math.round(first.m)}</Text>
            <Text style={{ fontFamily: F.m, fontSize: 15, color: ASPHALT, flex: 1 }}>de 100 com o que escolheu:{'\n'}{st.order.map((k) => P[k].l.toLowerCase()).join(', ')}</Text>
          </View>
          {s1.strong ? <Text style={{ fontFamily: F.r, fontSize: 15, lineHeight: 21, color: ASPHALT, marginTop: 12 }}>{s1.strong}</Text> : null}
        </Pressable>
      </View>

      <View style={{ paddingHorizontal: 20, paddingTop: 22 }}>
        {others.length > 0 && <Txt v="h2">Também lhe servem</Txt>}
        {others.map((c, i) => (
          <Pressable key={c.id} onPress={() => open(c.id)} accessibilityRole="button" accessibilityLabel={`${i + 2}. ${c.n}, ${Math.round(c.m)} de 100`}
            style={({ pressed }) => [st_.other, { borderTopColor: t.line, opacity: pressed ? 0.6 : 1 }]}>
            <Text style={[st_.otherRank, { color: t.soft }]}>{i + 2}</Text>
            <View style={{ flex: 1 }}>
              <Txt v="h3">{c.n}</Txt>
              <Txt v="small" color={t.soft}>{[c.yrs, c.f, priceLine(c)].filter(Boolean).join('   ')}</Txt>
            </View>
            <Txt v="big" style={{ fontSize: 28, fontVariant: ['tabular-nums'] }}>{Math.round(c.m)}</Txt>
          </Pressable>
        ))}

        <Gate style={{ marginTop: 24 }} title={rest > 0 ? `Veja os outros ${rest} carros e porque é que ficaram nesta ordem` : 'Veja porque é que ficaram nesta ordem'} />

        <Pressable onPress={() => router.navigate('/ver')} accessibilityRole="button" style={({ pressed }) => [st_.help, { borderColor: t.ink, opacity: pressed ? 0.7 : 1 }]}>
          <Txt v="h3">Encontrou um à venda?</Txt>
          <Txt color={t.soft} style={{ marginTop: 4 }}>Um especialista vai consigo vê-lo antes de pagar. A partir de {SERVICES[0].preco}{'\u00a0'}€, com preço final confirmado antes de marcar.</Txt>
          <Txt v="label" style={{ marginTop: 10, textDecorationLine: 'underline' }}>Ver os serviços</Txt>
        </Pressable>

        <Pressable onPress={onRestart} accessibilityRole="button" style={st_.restart}>
          <Txt v="label" color={t.soft} style={{ textDecorationLine: 'underline' }}>Responder outra vez</Txt>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const st_ = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 44 },
  topBtn: { minHeight: 44, justifyContent: 'center' },
  topText: { fontFamily: F.b, fontSize: 16, color: ASPHALT },
  dashTrack: { flex: 1, height: 8, borderRadius: 2, backgroundColor: 'rgba(27,29,34,0.14)', overflow: 'hidden' },
  dashFill: { height: '100%', backgroundColor: ASPHALT },
  q: { fontFamily: F.display, fontSize: 34, lineHeight: 38, color: ASPHALT, letterSpacing: -0.4 },
  slab: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 84, paddingHorizontal: 18, paddingVertical: 16, borderRadius: 14, borderWidth: 2, borderColor: ASPHALT },
  slabOn: { backgroundColor: ASPHALT },
  slabTitle: { fontFamily: F.display, fontSize: 24, color: ASPHALT },
  slabHint: { fontFamily: F.r, fontSize: 14, color: '#4a3f05', marginTop: 2 },
  rank: { width: 34, height: 34, borderRadius: 17, backgroundColor: Y, alignItems: 'center', justifyContent: 'center' },
  rankText: { fontFamily: F.display, fontSize: 18, color: ASPHALT },
  go: { marginTop: 14, minHeight: 56, borderRadius: 999, backgroundColor: ASPHALT, alignItems: 'center', justifyContent: 'center' },
  hero: { fontFamily: F.display, fontSize: 38, lineHeight: 41, color: ASPHALT, letterSpacing: -0.5, marginTop: 4 },
  scoreRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16, paddingTop: 14, borderTopWidth: 2, borderTopColor: ASPHALT },
  score: { fontFamily: F.display, fontSize: 56, lineHeight: 58, color: ASPHALT, fontVariant: ['tabular-nums'] },
  other: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 16, borderTopWidth: StyleSheet.hairlineWidth * 2, marginTop: 4 },
  otherRank: { fontFamily: F.display, fontSize: 22, width: 18 },
  help: { marginTop: 18, borderWidth: 2, borderRadius: 18, padding: 20 },
  restart: { minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
});
