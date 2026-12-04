import { useColorScheme } from 'react-native';

// Road-marking yellow on asphalt; one paint colour per priority (see data/cars.ts).
export const Y = '#ffcc00';
export const ASPHALT = '#1b1d22';

const light = {
  bg: '#ffffff',
  ink: ASPHALT,
  soft: '#5d6069',
  band: Y,
  bandInk: ASPHALT,
  bandSoft: '#4a3f05',
  line: '#e6e4dd',
  track: '#efede6',
  chip: '#fff6cc',
  tar: ASPHALT,
  gas: ASPHALT,
  gasText: '#ffffff',
  shade: 'rgba(27,29,34,0.05)',
};

const dark: typeof light = {
  bg: '#15171b',
  ink: '#eceae4',
  soft: '#a3a6ad',
  band: '#24262b',
  bandInk: '#ffd84a',
  bandSoft: '#c9c3ad',
  line: '#2c2f35',
  track: '#2a2d33',
  chip: '#30333a',
  tar: '#0d0e11',
  gas: '#eceae4',
  gasText: ASPHALT,
  shade: 'rgba(236,234,228,0.05)',
};

export type Theme = typeof light;

export function useTheme(): Theme & { dark: boolean } {
  const dark_ = useColorScheme() === 'dark';
  return { ...(dark_ ? dark : light), dark: dark_ };
}

export const F = {
  display: 'ArchivoBlack_400Regular',
  r: 'Archivo_400Regular',
  m: 'Archivo_500Medium',
  sb: 'Archivo_600SemiBold',
  b: 'Archivo_700Bold',
  xb: 'Archivo_800ExtraBold',
};
