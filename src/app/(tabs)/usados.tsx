import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Gate } from '@/components/gate';
import { Txt, tick } from '@/components/ui';
import { F, useTheme, Y } from '@/constants/theme';
import { AXIS, CATS, NOW, USED, YEARS, fuelColor, type Car, type Fuel } from '@/data/cars';
import { useAccount } from '@/state/account';
import { usePrefs } from '@/state/prefs';

const COL = 66; // width of one year
const W = COL * AXIS.length;
const PAD = 20;

type Lane = { end: number; name: string; items: Car[] };

function lanesFor(cat: string): Lane[] {
  const lanes: Lane[] = [];
  USED.filter((c) => c.t === cat).sort((a, b) => a.a! - b.a!).forEach((c) => {
    // keep consecutive generations of one model on the same line
    let L = lanes.find((l) => l.end < c.a! && l.name === c.n) ?? lanes.find((l) => l.end < c.a!);
    if (!L) { L = { end: 0, name: '', items: [] }; lanes.push(L); }
    L.items.push(c); L.end = c.b ?? NOW; L.name = c.n;
  });
  return lanes;
}
const LANES = Object.fromEntries(CATS.map((c) => [c, lanesFor(c)]));

export default function Usados() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { st, set } = usePrefs();
  const { user } = useAccount();
  const u = st.cond === 'usado';
  const sx = useRef(new Animated.Value(0)).current;
  const hs = useRef<any>(null);

  useEffect(() => {
    if (u) hs.current?.scrollTo({ x: Math.max(0, (st.year - 2013 - 1) * COL), animated: true });
  }, [u, st.year]);

  // keep a bar's name in view when the bar starts off-screen to the left
  const follow = (c: Car) => {
    const left = PAD + (c.a! - 2013) * COL;
    const max = ((c.b ?? NOW) - c.a! + 1) * COL - 4 - 175;
    if (max <= 0) return 0;
    return sx.interpolate({ inputRange: [left, left + max], outputRange: [0, max], extrapolate: 'clamp' });
  };

  const fuels = Object.keys({ Gasolina: 1, Gasóleo: 1, Híbrido: 1, Elétrico: 1 }) as Fuel[];

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ paddingTop: insets.top + 20, paddingBottom: 40 }}>
      <View style={{ paddingHorizontal: PAD }}>
        <Txt v="title">Boas compras em usados, ano a ano</Txt>
        <Txt color={t.soft} style={{ marginTop: 10 }}>{user ? 'Cada barra é uma geração de um modelo que recomendamos, do primeiro ao último ano em que foi vendida. Toque num ano para procurar usados dessa data para cá, ou numa barra para ver porquê.' : 'Cada barra é uma geração de um modelo que recomendamos, do primeiro ao último ano em que foi vendida. Com a conta grátis vê o nome e o preço de cada um.'}</Txt>
        <View style={st_.legend} accessibilityLabel="Filtrar por combustível">
          {fuels.map((f) => {
            const [bg] = fuelColor(f, t.gas, t.gasText);
            const on = st.fuel === 'Todos' || st.fuel === f;
            return (
              <Pressable key={f} onPress={() => { tick(); set({ fuel: st.fuel === f ? 'Todos' : f }); }} accessibilityRole="button" accessibilityState={{ selected: st.fuel === f }}
                style={[st_.lg, { opacity: on ? 1 : 0.4 }]}>
                <View style={[st_.lgSw, { backgroundColor: bg }]} />
                <Text style={{ fontFamily: F.sb, fontSize: 15, color: t.ink }}>{f}</Text>
              </Pressable>
            );
          })}
        </View>
        <Txt v="small" color={t.soft} style={{ marginBottom: 6 }}>
          {u ? `A mostrar usados de ${st.year} para cá no separador Escolher.` : 'Toque num ano para procurar usados em vez de carros novos.'}
        </Txt>
      </View>

      <Animated.ScrollView
        ref={hs}
        horizontal
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: sx } } }], { useNativeDriver: true })}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingHorizontal: PAD }}>
        <View style={{ width: W }}>
          {/* shading for years before the chosen one, and the chosen-year line */}
          {u && <View pointerEvents="none" style={[st_.past, { width: (st.year - 2013) * COL, backgroundColor: t.shade, borderRightColor: Y }]} />}
          {/* year gridlines */}
          {AXIS.map((y, i) => <View key={'g' + y} pointerEvents="none" style={[st_.grid, { left: i * COL, backgroundColor: t.line }]} />)}

          <View style={[st_.axis, { borderBottomColor: t.ink }]}>
            {AXIS.map((y) => {
              const sel = u && st.year === y;
              const can = YEARS.includes(y);
              return (
                <Pressable key={y} disabled={!can} onPress={() => { tick(); set({ cond: 'usado', year: y }); }}
                  accessibilityRole="button" accessibilityLabel={can ? `Procurar usados de ${y} para cá` : `${y}`} accessibilityState={{ selected: sel }}
                  style={[st_.ax, sel && { backgroundColor: Y }]}>
                  <Text style={{ fontFamily: sel ? F.xb : F.sb, fontSize: 14, color: sel ? '#1b1d22' : t.soft, fontVariant: ['tabular-nums'] }}>{y}</Text>
                </Pressable>
              );
            })}
          </View>

          {CATS.map((cat) => (
            <View key={cat} style={[st_.cat, { borderBottomColor: t.line }]}>
              <Animated.View style={{ transform: [{ translateX: sx }], alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'baseline', gap: 8, marginBottom: 10 }}>
                <Txt v="h3" style={{ fontFamily: F.xb, fontSize: 18 }}>{cat}</Txt>
                <Txt v="small" color={t.soft}>{USED.filter((c) => c.t === cat).length} escolhas</Txt>
              </Animated.View>
              <View style={{ gap: 6 }}>
                {LANES[cat].map((lane, li) => (
                  <View key={li} style={{ height: 52 }}>
                    {lane.items.map((c) => {
                      const end = c.b ?? NOW;
                      const [bg, fg] = fuelColor(c.f, t.gas, t.gasText);
                      const dim = (st.fuel !== 'Todos' && c.f !== st.fuel) || (u && end < st.year);
                      return (
                        <Pressable key={c.id} onPress={() => (user ? router.push({ pathname: '/carro/[id]', params: { id: c.id } }) : router.push('/conta'))}
                          accessibilityRole="button" accessibilityLabel={user ? `${c.n}, ${c.yrs}, ${c.f}, ${c.lo} a ${c.hi} mil euros` : `${c.f}, ${c.yrs}. Crie uma conta grátis para ver o modelo`}
                          style={({ pressed }) => [st_.bar, {
                            left: (c.a! - 2013) * COL + 1, width: (end - c.a! + 1) * COL - 4, backgroundColor: bg,
                            opacity: dim ? 0.22 : pressed ? 0.8 : 1,
                            borderTopRightRadius: c.b ? 7 : 0, borderBottomRightRadius: c.b ? 7 : 0,
                          }]}>
                          {user ? (
                            <Animated.View style={{ transform: [{ translateX: follow(c) }] }}>
                              <Text numberOfLines={1} style={{ fontFamily: F.b, fontSize: 14.5, color: fg }}>{c.n}</Text>
                              <Text numberOfLines={1} style={{ fontFamily: F.r, fontSize: 13, color: fg, opacity: 0.85 }}>{c.lo} a {c.hi}{' '}000{' '}€</Text>
                            </Animated.View>
                          ) : (
                            // guests see the shape of the timeline, not the model names
                            <View style={{ gap: 6 }}>
                              <View style={[st_.ghost, { backgroundColor: fg, width: Math.min(120, (end - c.a! + 1) * COL - 30) }]} />
                              <View style={[st_.ghost, { backgroundColor: fg, width: Math.min(70, (end - c.a! + 1) * COL - 30), opacity: 0.25 }]} />
                            </View>
                          )}
                          {!c.b && <View pointerEvents="none" style={[st_.fade, { backgroundColor: t.bg }]} />}
                        </Pressable>
                      );
                    })}
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>
      </Animated.ScrollView>
      {!user && <Gate style={{ marginHorizontal: PAD, marginTop: 24 }} title={`Veja os ${USED.length} usados que recomendamos e quanto custam`} />}
    </ScrollView>
  );
}

const st_ = StyleSheet.create({
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 18, marginTop: 16, marginBottom: 2 },
  lg: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 },
  lgSw: { width: 26, height: 13, borderRadius: 4 },
  past: { position: 'absolute', top: 0, bottom: 0, left: 0, borderRightWidth: 3 },
  grid: { position: 'absolute', top: 46, bottom: 0, width: StyleSheet.hairlineWidth * 2 },
  axis: { flexDirection: 'row', borderBottomWidth: 2 },
  ax: { width: COL, minHeight: 44, justifyContent: 'center', paddingLeft: 6, borderTopLeftRadius: 8, borderTopRightRadius: 8 },
  cat: { paddingTop: 16, paddingBottom: 14, borderBottomWidth: StyleSheet.hairlineWidth * 2 },
  bar: { position: 'absolute', top: 0, height: 52, borderRadius: 7, paddingHorizontal: 11, justifyContent: 'center', overflow: 'hidden' },
  ghost: { height: 9, borderRadius: 4, opacity: 0.4 },
  fade: { position: 'absolute', right: 0, top: 0, bottom: 0, width: 10, opacity: 0.6 },
});
