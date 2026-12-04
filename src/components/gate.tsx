import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { Button } from '@/components/ui';
import { ASPHALT, F, Y } from '@/constants/theme';

// What the free account unlocks, shown wherever a guest hits locked content.
export const PERKS = [
  'A lista completa, ordenada pelas suas prioridades',
  'As notas de cada carro e os avisos "Bom saber"',
  'Os usados recomendados, ano a ano',
  'A simulação de crédito para cada carro',
  'Guardar carros para comparar depois',
];

export function Gate({ title, perks = PERKS, style }: { title: string; perks?: string[]; style?: ViewStyle }) {
  return (
    <View style={[st.card, style]}>
      {/* road-edge stripe: the visual sign for "the road continues past here" */}
      <View style={st.stripe}>{Array.from({ length: 14 }, (_, i) => <View key={i} style={st.dash} />)}</View>
      <View style={{ padding: 20, gap: 14 }}>
        <Text style={st.title}>{title}</Text>
        <View style={{ gap: 8 }}>
          {perks.map((p) => (
            <View key={p} style={{ flexDirection: 'row', gap: 10 }}>
              <Text style={{ color: Y, fontFamily: F.xb, fontSize: 15 }}>✓</Text>
              <Text style={st.perk}>{p}</Text>
            </View>
          ))}
        </View>
        <Button label="Criar conta grátis" kind="yellow" onPress={() => router.push('/conta')} style={{ marginTop: 4 }} />
        <Pressable onPress={() => router.push({ pathname: '/conta', params: { modo: 'entrar' } })} accessibilityRole="button" style={st.link}>
          <Text style={st.linkText}>Já tenho conta</Text>
        </Pressable>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  card: { backgroundColor: ASPHALT, borderRadius: 18, overflow: 'hidden' },
  stripe: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingTop: 16, overflow: 'hidden' },
  dash: { width: 22, height: 5, borderRadius: 1, backgroundColor: Y },
  title: { fontFamily: F.display, fontSize: 22, lineHeight: 27, color: '#fff' },
  perk: { flex: 1, fontFamily: F.r, fontSize: 15, lineHeight: 21, color: '#dcdad4' },
  link: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  linkText: { fontFamily: F.sb, fontSize: 15, color: '#fff', textDecorationLine: 'underline' },
});
