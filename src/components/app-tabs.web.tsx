import { TabList, TabSlot, TabTrigger, Tabs, type TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, Text, View } from 'react-native';

import { F, useTheme } from '@/constants/theme';

// Web preview only: a bottom tab bar that mirrors the native one.
const TABS = [
  ['index', '/', 'Escolher'],
  ['usados', '/usados', 'Usados'],
  ['guia', '/guia', 'Guia'],
  ['ver', '/ver', 'Ver carro'],
] as const;

function TabButton({ children, isFocused, ...props }: TabTriggerSlotProps) {
  const t = useTheme();
  return (
    <Pressable {...(props as any)} style={{ flex: 1, alignItems: 'center', paddingVertical: 10 }}>
      <View style={{ width: 28, height: 4, borderRadius: 2, marginBottom: 6, backgroundColor: isFocused ? '#ffcc00' : 'transparent' }} />
      <Text style={{ fontFamily: isFocused ? F.b : F.m, fontSize: 12, color: isFocused ? t.ink : t.soft }}>{children}</Text>
    </Pressable>
  );
}

export default function AppTabs() {
  const t = useTheme();
  return (
    <Tabs style={{ flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center', backgroundColor: t.bg }}>
      <TabSlot style={{ flex: 1 }} />
      <TabList style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: t.line, backgroundColor: t.bg }}>
        {TABS.map(([name, href, label]) => (
          <TabTrigger key={name} name={name} href={href} asChild>
            <TabButton>{label}</TabButton>
          </TabTrigger>
        ))}
      </TabList>
    </Tabs>
  );
}
