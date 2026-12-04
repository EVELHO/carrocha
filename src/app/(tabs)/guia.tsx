import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Gate } from '@/components/gate';
import { LegalLinks } from '@/components/legal';
import { Txt } from '@/components/ui';
import { useTheme, Y } from '@/constants/theme';
import { TIPS } from '@/data/cars';
import { useAccount } from '@/state/account';

const FREE = 3;

export default function Guia() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { user } = useAccount();
  const tips = user ? TIPS : TIPS.slice(0, FREE);
  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ paddingTop: insets.top + 20, paddingHorizontal: 20, paddingBottom: 40 }}>
      <Txt v="title">Antes de escolher, saiba isto</Txt>
      <Txt color={t.soft} style={{ marginTop: 10, marginBottom: 12 }}>Conselhos de quem vê carros todos os dias, para não se arrepender depois da compra.</Txt>
      {tips.map(([h, p]) => (
        <View key={h} style={[st_.tip, { borderTopColor: t.line }]}>
          <View style={st_.mark} />
          <View style={{ flex: 1 }}>
            <Txt v="h3">{h}</Txt>
            <Txt color={t.soft} style={{ marginTop: 6 }}>{p}</Txt>
          </View>
        </View>
      ))}
      {!user && <Gate style={{ marginTop: 8 }} title={`Leia os outros ${TIPS.length - FREE} conselhos`} />}
      <LegalLinks style={{ marginTop: 28 }} />
    </ScrollView>
  );
}

const st_ = StyleSheet.create({
  tip: { flexDirection: 'row', gap: 14, paddingVertical: 18, borderTopWidth: StyleSheet.hairlineWidth * 2 },
  mark: { width: 10, height: 10, borderRadius: 2, backgroundColor: Y, marginTop: 6, transform: [{ rotate: '45deg' }] },
});
