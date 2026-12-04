import { router } from 'expo-router';
import { FlatList, Pressable, Text, View } from 'react-native';

import { tick } from '@/components/ui';
import { F, useTheme } from '@/constants/theme';
import { DIST } from '@/data/cars';
import { usePrefs } from '@/state/prefs';

export default function Distrito() {
  const t = useTheme();
  const { draft, setDraft } = usePrefs();
  return (
    <FlatList
      data={DIST}
      keyExtractor={(d) => d}
      style={{ backgroundColor: t.bg }}
      contentContainerStyle={{ paddingVertical: 8 }}
      renderItem={({ item }) => {
        const on = draft.distrito === item;
        return (
          <Pressable
            onPress={() => { tick(); setDraft({ distrito: item }); router.back(); }}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            style={({ pressed }) => ({ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 52, paddingHorizontal: 20, backgroundColor: pressed ? t.track : 'transparent' })}>
            <Text style={{ fontFamily: on ? F.b : F.r, fontSize: 17, color: t.ink }}>{item}</Text>
            {on ? <Text style={{ fontFamily: F.b, fontSize: 17, color: t.ink }}>✓</Text> : null}
          </Pressable>
        );
      }}
      ItemSeparatorComponent={() => <View style={{ height: 1, marginLeft: 20, backgroundColor: t.line }} />}
    />
  );
}
