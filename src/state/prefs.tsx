import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { FUELS, K, NEW, PRESETS, USED, YEARS, score, type Car, type Fuel, type PKey, type Weights } from '@/data/cars';

export type Prefs = {
  order: PKey[];
  w: Weights;
  cond: 'novo' | 'usado';
  year: number;
  fuel: 'Todos' | Fuel;
  budget: number; // 0 = any price
};

const START: Prefs = { order: ['space', 'economy', 'upkeep'], w: { space: 40, economy: 35, upkeep: 25 }, cond: 'novo', year: 2017, fuel: 'Todos', budget: 0 };
const KEY = 'quecarro-prefs-v1';
export const MAX = 6;
const MIN = 5;

type Draft = { carro: string; distrito: string; servico: string };

type Ctx = {
  st: Prefs;
  set: (p: Partial<Prefs>) => void;
  toggle: (k: PKey) => void;
  preset: (name: string) => void;
  moveDivider: (i: number, pos: number) => void;
  ranked: (Car & { m: number })[];
  draft: Draft;
  setDraft: (d: Partial<Draft>) => void;
};

const C = createContext<Ctx | null>(null);

function valid(s: any): s is Prefs {
  return s && Array.isArray(s.order) && s.order.length > 0 && s.order.every((k: string) => (K as string[]).includes(k))
    && ['novo', 'usado'].includes(s.cond) && YEARS.includes(s.year) && FUELS.includes(s.fuel) && typeof s.budget === 'number';
}

function normalize(order: PKey[], w: Weights): Weights {
  const sum = order.reduce((a, k) => a + (w[k] ?? 0), 0) || 1;
  return Object.fromEntries(order.map((k) => [k, ((w[k] ?? 0) * 100) / sum]));
}

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [st, setSt] = useState<Prefs>(START);
  const [draft, setDraftState] = useState<Draft>({ carro: '', distrito: '', servico: 'ver' });
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        const s = raw ? JSON.parse(raw) : null;
        if (valid(s)) setSt(s);
      })
      .catch(() => {})
      .finally(() => (loaded.current = true));
  }, []);

  useEffect(() => {
    if (loaded.current) AsyncStorage.setItem(KEY, JSON.stringify(st)).catch(() => {});
  }, [st]);

  const value = useMemo<Ctx>(() => {
    const src = st.cond === 'usado' ? USED.filter((c) => (c.b ?? 2026) >= st.year) : NEW;
    const ranked = src
      .filter((c) => (!st.budget || c.p <= st.budget) && (st.fuel === 'Todos' || c.f === st.fuel))
      .map((c) => ({ ...c, m: score(c, st.order, st.w) }))
      .sort((a, b) => b.m - a.m || a.p - b.p);
    return {
      st,
      ranked,
      draft,
      set: (p) => setSt((s) => ({ ...s, ...p })),
      setDraft: (d) => setDraftState((x) => ({ ...x, ...d })),
      toggle: (k) =>
        setSt((s) => {
          if (s.order.includes(k)) {
            if (s.order.length === 1) return s;
            const order = s.order.filter((x) => x !== k);
            return { ...s, order, w: normalize(order, s.w) };
          }
          if (s.order.length >= MAX) return s;
          const n = s.order.length + 1;
          const w: Weights = Object.fromEntries(s.order.map((x) => [x, ((s.w[x] ?? 0) * (n - 1)) / n]));
          w[k] = 100 / n;
          return { ...s, order: [...s.order, k], w };
        }),
      preset: (name) => {
        const p = PRESETS[name];
        setSt((s) => ({ ...s, order: Object.keys(p) as PKey[], w: { ...p } }));
      },
      moveDivider: (i, pos) =>
        setSt((s) => {
          const a = s.order[i], b = s.order[i + 1];
          const start = s.order.slice(0, i).reduce((t, k) => t + (s.w[k] ?? 0), 0);
          const end = start + (s.w[a] ?? 0) + (s.w[b] ?? 0);
          const x = Math.max(start + MIN, Math.min(end - MIN, pos));
          return { ...s, w: { ...s.w, [a]: x - start, [b]: end - x } };
        }),
    };
  }, [st, draft]);

  return <C.Provider value={value}>{children}</C.Provider>;
}

export function usePrefs() {
  const c = useContext(C);
  if (!c) throw new Error('usePrefs outside PrefsProvider');
  return c;
}
