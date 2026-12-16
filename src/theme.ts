import { Platform, TextStyle } from 'react-native';

export const C = {
  bg: '#14101F',
  bgDeep: '#0C0916',
  surface: '#1E1830',
  surface2: '#2A2242',
  overlay: '#332A4E',
  border: '#3A3157',
  borderSoft: '#2C2545',

  violet: '#8B5CF6',
  violetBright: '#A78BFA',
  violetDeep: '#5B34C9',
  magenta: '#E455F7',
  amber: '#FFB020',
  amberSoft: '#FFD37A',
  coral: '#FF4D6D',
  mint: '#3DDC97',
  cyan: '#38BDF8',

  text: '#F4EFEA',
  textDim: '#B9B0D6',
  textFaint: '#8C82AD',

  success: '#3DDC97',
  warning: '#FFB020',
  danger: '#FF4D6D',
  info: '#38BDF8',
};

export const skillColors = {
  structure: C.violetBright,
  clarity: C.cyan,
  confidence: C.amber,
  delivery: C.magenta,
};

export const F = {
  display: Platform.select({ web: 'SpaceGrotesk_700Bold', default: 'SpaceGrotesk_700Bold' }),
  displayMed: 'SpaceGrotesk_500Medium',
  body: 'Inter_400Regular',
  bodySemi: 'Inter_600SemiBold',
};

export const t = {
  hero: { fontFamily: F.display, fontSize: 30, color: C.text, letterSpacing: -0.5 } as TextStyle,
  title: { fontFamily: F.display, fontSize: 22, color: C.text, letterSpacing: -0.3 } as TextStyle,
  section: { fontFamily: F.displayMed, fontSize: 16, color: C.text, letterSpacing: 0.2 } as TextStyle,
  body: { fontFamily: F.body, fontSize: 14, color: C.textDim, lineHeight: 21 } as TextStyle,
  small: { fontFamily: F.body, fontSize: 12, color: C.textFaint, lineHeight: 17 } as TextStyle,
  label: { fontFamily: F.bodySemi, fontSize: 11, color: C.textFaint, letterSpacing: 1.2 } as TextStyle,
};

export const radius = { card: 20, chip: 999, input: 14 };

export const shadow = Platform.select({
  web: { boxShadow: '0 12px 32px rgba(5,2,15,0.55)' },
  default: {
    shadowColor: '#05020F',
    shadowOpacity: 0.55,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 12 },
    elevation: 10,
  },
}) as object;

export function fmtClock(totalSec: number): string {
  const s = Math.max(0, Math.round(totalSec));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

export function fmtDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function scoreTone(score: number): string {
  if (score >= 80) return C.mint;
  if (score >= 60) return C.amber;
  if (score >= 40) return C.cyan;
  return C.coral;
}