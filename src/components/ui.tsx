import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet, Text, View, type TextProps, type ViewStyle } from 'react-native';

import { F, useTheme } from '@/constants/theme';
import { P, type PKey, type Car } from '@/data/cars';

export const tick = () => {
  if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
};

type V = 'title' | 'h2' | 'h3' | 'body' | 'small' | 'label' | 'big';
const VS: Record<V, object> = {
  title: { fontFamily: F.display, fontSize: 30, lineHeight: 34, letterSpacing: -0.3 },
  h2: { fontFamily: F.display, fontSize: 22, lineHeight: 27 },
  h3: { fontFamily: F.b, fontSize: 17, lineHeight: 22 },
  body: { fontFamily: F.r, fontSize: 16, lineHeight: 23 },
  small: { fontFamily: F.r, fontSize: 14, lineHeight: 19 },
  label: { fontFamily: F.sb, fontSize: 15, lineHeight: 19 },
  big: { fontFamily: F.display, fontSize: 34, lineHeight: 36 },
};

export function Txt({ v = 'body', color, style, ...rest }: TextProps & { v?: V; color?: string }) {
  const t = useTheme();
  return <Text {...rest} style={[VS[v], { color: color ?? t.ink }, style]} />;
}

export function Chip({ label, on, onPress, dotColor, inBand, disabled }: { label: string; on: boolean; onPress: () => void; dotColor?: string; inBand?: boolean; disabled?: boolean }) {
  const t = useTheme();
  const ink = inBand ? t.bandInk : t.ink;
  const bg = inBand ? t.band : t.bg;
  return (
    <Pressable
      onPress={() => { tick(); onPress(); }}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ selected: on, disabled }}
      style={({ pressed }) => [
        s.chip,
        { borderColor: on ? ink : inBand ? 'rgba(27,29,34,0.3)' : t.line, backgroundColor: on ? ink : 'transparent', opacity: disabled ? 0.4 : pressed ? 0.7 : 1 },
        inBand && t.dark && !on && { borderColor: 'rgba(255,216,74,0.35)' },
      ]}>
      {dotColor ? <View style={[s.dot, on ? { backgroundColor: dotColor, borderColor: bg } : { borderColor: dotColor }]} /> : null}
      <Text style={{ fontFamily: F.sb, fontSize: 15, color: on ? bg : ink }}>{label}</Text>
    </Pressable>
  );
}

export function ScoreBars({ car, order }: { car: Car; order: PKey[] }) {
  const t = useTheme();
  return (
    <View style={{ gap: 7 }}>
      {order.map((k) => (
        <View key={k} style={s.barRow} accessible accessibilityLabel={`${P[k].l}: ${car.s[k]} em 10`}>
          <Txt v="small" style={{ width: 128 }} numberOfLines={1}>{P[k].l}</Txt>
          <View style={[s.track, { backgroundColor: t.track }]}>
            <View style={{ width: `${car.s[k] * 10}%`, height: '100%', borderRadius: 5, backgroundColor: P[k].c }} />
          </View>
          <Txt v="small" color={t.soft} style={{ width: 40, textAlign: 'right', fontVariant: ['tabular-nums'] }}>{car.s[k]}/10</Txt>
        </View>
      ))}
    </View>
  );
}

export function Note({ text }: { text: string }) {
  const t = useTheme();
  if (!text) return null;
  return (
    <View style={[s.note, { backgroundColor: t.dark ? '#2a2a22' : '#fff6cc' }]}>
      <Txt v="small"><Text style={{ fontFamily: F.b }}>Bom saber: </Text>{text}</Txt>
    </View>
  );
}

export function Button({ label, onPress, kind = 'solid', style }: { label: string; onPress: () => void; kind?: 'solid' | 'outline' | 'yellow'; style?: ViewStyle }) {
  const t = useTheme();
  const bg = kind === 'solid' ? t.ink : kind === 'yellow' ? '#ffcc00' : 'transparent';
  const fg = kind === 'solid' ? t.bg : kind === 'yellow' ? '#1b1d22' : t.ink;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [s.btn, { backgroundColor: bg, borderColor: kind === 'outline' ? t.ink : bg, opacity: pressed ? 0.75 : 1 }, style]}>
      <Text style={{ fontFamily: F.b, fontSize: 16, color: fg }}>{label}</Text>
    </Pressable>
  );
}

export const s = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 40, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1.5 },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  track: { flex: 1, height: 10, borderRadius: 5, overflow: 'hidden' },
  note: { borderRadius: 10, paddingVertical: 10, paddingHorizontal: 12 },
  check: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', minHeight: 44, paddingVertical: 4 },
  box: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  btn: { minHeight: 50, borderRadius: 999, paddingHorizontal: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
});

// Required-consent checkbox for forms that collect personal data.
export function Check({ on, onPress, children, dark }: { on: boolean; onPress: () => void; children: React.ReactNode; dark?: boolean }) {
  const t = useTheme();
  const ink = dark ? '#1b1d22' : t.ink;
  return (
    <Pressable onPress={() => { tick(); onPress(); }} accessibilityRole="checkbox" accessibilityState={{ checked: on }} style={s.check}>
      <View style={[s.box, { borderColor: ink }, on && { backgroundColor: '#ffcc00', borderColor: '#1b1d22' }]}>
        {on ? <Text style={{ fontFamily: F.xb, fontSize: 14, color: '#1b1d22', lineHeight: 16 }}>✓</Text> : null}
      </View>
      <View style={{ flex: 1 }}>{children}</View>
    </Pressable>
  );
}
