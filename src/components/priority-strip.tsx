import { useRef, useState } from 'react';
import { PanResponder, StyleSheet, Text, View, type PanResponderInstance } from 'react-native';

import { tick } from '@/components/ui';
import { F, useTheme } from '@/constants/theme';
import { P } from '@/data/cars';
import { usePrefs } from '@/state/prefs';

// One bar shared between the chosen priorities; drag a divider to move weight between neighbours.
export function PriorityStrip() {
  const t = useTheme();
  const { st, moveDivider } = usePrefs();
  const [width, setWidth] = useState(0);
  const live = useRef({ st, width, moveDivider });
  live.current = { st, width, moveDivider };
  const responders = useRef<Record<number, PanResponderInstance>>({});

  const boundary = (i: number) => live.current.st.order.slice(0, i + 1).reduce((a, k) => a + (live.current.st.w[k] ?? 0), 0);

  const responder = (i: number) => {
    if (!responders.current[i]) {
      let start = 0;
      let lastStep = 0;
      responders.current[i] = PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => { start = boundary(i); lastStep = Math.round(start / 5); tick(); },
        onPanResponderMove: (_, g) => {
          const w = live.current.width || 1;
          const pos = start + (g.dx / w) * 100;
          live.current.moveDivider(i, pos);
          const step = Math.round(pos / 5);
          if (step !== lastStep) { lastStep = step; tick(); }
        },
      });
    }
    return responders.current[i];
  };

  let x = 0;
  return (
    <View
      style={[st_.strip, { backgroundColor: t.bandInk }]}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessibilityLabel="Peso de cada prioridade">
      {st.order.map((k) => {
        const w = st.w[k] ?? 0;
        const size = w >= 30 ? 28 : w >= 20 ? 22 : 17;
        return (
          <View key={k} style={[st_.seg, { flexBasis: `${w}%`, backgroundColor: P[k].c }]}>
            {w >= 20 && <Text numberOfLines={1} style={st_.segLabel}>{P[k].l}</Text>}
            <Text style={[st_.segPct, { fontSize: size }]} numberOfLines={1}>{Math.round(w)}%</Text>
          </View>
        );
      })}
      {width > 0 && st.order.slice(0, -1).map((k, i) => {
        x += st.w[k] ?? 0;
        const n = st.order[i + 1];
        return (
          <View
            key={'d' + i}
            {...responder(i).panHandlers}
            accessible
            accessibilityRole="adjustable"
            accessibilityLabel={`Divisória entre ${P[k].l} e ${P[n].l}`}
            accessibilityValue={{ text: `${P[k].l} ${Math.round(st.w[k] ?? 0)}%, ${P[n].l} ${Math.round(st.w[n] ?? 0)}%` }}
            accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
            onAccessibilityAction={(e) => moveDivider(i, boundary(i) + (e.nativeEvent.actionName === 'increment' ? 5 : -5))}
            hitSlop={{ left: 8, right: 8 }}
            style={[st_.div, { left: (x / 100) * width - 22 }]}>
            <View style={[st_.line, { backgroundColor: t.band }]} />
            <View style={[st_.knob, { backgroundColor: t.band }]} />
          </View>
        );
      })}
    </View>
  );
}

const st_ = StyleSheet.create({
  strip: { flexDirection: 'row', height: 132, borderRadius: 16, overflow: 'hidden' },
  seg: { paddingHorizontal: 12, paddingVertical: 12, justifyContent: 'space-between', overflow: 'hidden' },
  segLabel: { color: '#fff', fontFamily: F.sb, fontSize: 14 },
  segPct: { color: '#fff', fontFamily: F.display, fontSize: 28 },
  div: { position: 'absolute', top: 0, bottom: 0, width: 44, alignItems: 'center', justifyContent: 'center' },
  line: { position: 'absolute', top: 0, bottom: 0, width: 4 },
  knob: { width: 18, height: 42, borderRadius: 9, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 3 },
});
