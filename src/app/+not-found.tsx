import { router } from 'expo-router';
import { View } from 'react-native';

import { Button, Txt } from '@/components/ui';
import { useTheme } from '@/constants/theme';

export default function NotFound() {
  const t = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: t.bg, padding: 24, paddingTop: 48, gap: 14, maxWidth: 560, width: '100%', alignSelf: 'center' }}>
      <Txt v="title">Esta página não existe</Txt>
      <Txt color={t.soft}>O link pode estar errado ou a página mudou de sítio.</Txt>
      <Button label="Ir para o início" kind="yellow" onPress={() => router.replace('/')} style={{ alignSelf: 'flex-start' }} />
    </View>
  );
}
