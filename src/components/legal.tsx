import { Link, Stack } from 'expo-router';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Txt } from '@/components/ui';
import { useTheme } from '@/constants/theme';
import { BUSINESS } from '@/constants/business';

export const fill = (v: string) => v.trim() || '[por preencher]';
export const LIVRO = 'https://www.livroreclamacoes.pt';

export type Section = [string, (string | false)[]];

export function LegalPage({ title, sections }: { title: string; sections: Section[] }) {
  const t = useTheme();
  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 24, paddingBottom: 48, maxWidth: 680, width: '100%', alignSelf: 'center' }}>
      <Stack.Screen options={{ title }} />
      <Txt v="title" style={{ fontSize: 28, lineHeight: 32 }}>{title}</Txt>
      <Txt v="small" color={t.soft} style={{ marginTop: 6 }}>Atualizado a {BUSINESS.atualizado}</Txt>
      {sections.map(([h, ps]) => (
        <View key={h} style={{ marginTop: 24, gap: 8 }}>
          <Txt v="h3">{h}</Txt>
          {ps.filter(Boolean).map((p, i) => <Txt key={i} color={t.ink}>{p}</Txt>)}
        </View>
      ))}
    </ScrollView>
  );
}

// Links every screen with personal data or paid services needs nearby.
export function LegalLinks({ color, style }: { color?: string; style?: object }) {
  const t = useTheme();
  const c = color ?? t.soft;
  const link = { textDecorationLine: 'underline' as const };
  return (
    <View style={[st.row, style]}>
      <Link href="/privacidade" asChild><Pressable style={st.hit}><Txt v="small" color={c} style={link}>Política de Privacidade</Txt></Pressable></Link>
      <Link href="/termos" asChild><Pressable style={st.hit}><Txt v="small" color={c} style={link}>Termos e Condições</Txt></Pressable></Link>
      <Pressable style={st.hit} accessibilityRole="link" onPress={() => Linking.openURL(LIVRO)}><Txt v="small" color={c} style={link}>Livro de Reclamações</Txt></Pressable>
    </View>
  );
}

const st = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 18 },
  hit: { minHeight: 40, justifyContent: 'center' },
});
