import React, { useEffect, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import { C, F, radius, shadow, t } from '../theme';
import { ArrowLeftIcon, CloseIcon } from './icons';

export function Card({ children, style, testID }: { children: React.ReactNode; style?: ViewStyle | ViewStyle[]; testID?: string }) {
  return <View testID={testID} style={[styles.card, style]}>{children}</View>;
}

export function SectionLabel({ children, right }: { children: string; right?: React.ReactNode }) {
  return (
    <View style={styles.sectionRow}>
      <Text style={t.label}>{children.toUpperCase()}</Text>
      {right}
    </View>
  );
}

export function Chip({
  label,
  active,
  onPress,
  color = C.violetBright,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  color?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        active && { backgroundColor: color + '26', borderColor: color },
        pressed && { opacity: 0.75 },
      ]}
    >
      <Text style={[styles.chipText, active && { color }]}>{label}</Text>
    </Pressable>
  );
}

export function PrimaryButton({
  label,
  onPress,
  colors = [C.violet, C.magenta],
  icon,
  disabled,
  style,
}: {
  label: string;
  onPress: () => void;
  colors?: [string, string];
  icon?: React.ReactNode;
  disabled?: boolean;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [{ opacity: disabled ? 0.4 : pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }, style]}
    >
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.primaryBtn}
      >
        {icon}
        <Text style={styles.primaryBtnText}>{label}</Text>
      </LinearGradient>
    </Pressable>
  );
}

export function GhostButton({
  label,
  onPress,
  icon,
  color = C.textDim,
  style,
  testID,
}: {
  label: string;
  onPress: () => void;
  icon?: React.ReactNode;
  color?: string;
  style?: ViewStyle;
  testID?: string;
}) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [styles.ghostBtn, pressed && { opacity: 0.7 }, style]}
    >
      {icon}
      <Text style={[styles.ghostBtnText, { color }]}>{label}</Text>
    </Pressable>
  );
}

export function FlowHeader({
  title,
  step,
  onBack,
  onClose,
}: {
  title: string;
  step?: string;
  onBack?: () => void;
  onClose: () => void;
}) {
  return (
    <View style={styles.flowHeader}>
      {onBack ? (
        <Pressable testID="flow-back" onPress={onBack} hitSlop={10} style={styles.iconBtn}>
          <ArrowLeftIcon size={20} color={C.textDim} />
        </Pressable>
      ) : (
        <View style={styles.iconBtn} />
      )}
      <View style={{ alignItems: 'center' }}>
        <Text style={styles.flowTitle}>{title}</Text>
        {step ? <Text style={styles.flowStep}>{step}</Text> : null}
      </View>
      <Pressable testID="flow-close" onPress={onClose} hitSlop={10} style={styles.iconBtn}>
        <CloseIcon size={18} color={C.textFaint} />
      </Pressable>
    </View>
  );
}

export function ScoreRing({
  score,
  size = 96,
  stroke = 8,
  color,
  label,
}: {
  score: number;
  size?: number;
  stroke?: number;
  color: string;
  label?: string;
}) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const frac = Math.max(0, Math.min(1, score / 100));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Defs>
          <SvgGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={color} />
            <Stop offset="1" stopColor={C.magenta} />
          </SvgGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={C.borderSoft} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="url(#ringGrad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circ}`}
          strokeDashoffset={circ * (1 - frac)}
          fill="none"
        />
      </Svg>
      <Text style={{ fontFamily: F.display, fontSize: size * 0.3, color: C.text }}>{Math.round(score)}</Text>
      {label ? <Text style={[t.small, { fontSize: 9, letterSpacing: 1 }]}>{label.toUpperCase()}</Text> : null}
    </View>
  );
}

export function SkillBar({
  label,
  value,
  max = 10,
  color,
}: {
  label: string;
  value: number;
  max?: number;
  color: string;
}) {
  const [anim] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(anim, { toValue: value / max, duration: 600, useNativeDriver: false }).start();
  }, [value, max, anim]);
  const width = anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  return (
    <View style={{ marginBottom: 12 }}>
      <View style={styles.skillRow}>
        <Text style={styles.skillLabel}>{label}</Text>
        <Text style={[styles.skillValue, { color }]}>{value.toFixed(1)}</Text>
      </View>
      <View style={styles.skillTrack}>
        <Animated.View style={[styles.skillFill, { width, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const BAR_COUNT = 28;

interface Bar {
  anim: Animated.Value;
  weight: number;
}

export function Waveform({ level, active, color = C.amber }: { level: number; active: boolean; color?: string }) {
  const [bars] = useState<Bar[]>(() =>
    Array.from({ length: BAR_COUNT }, (_, i) => ({
      anim: new Animated.Value(0.08),
      weight: 0.4 + ((i * 37) % 55) / 100,
    }))
  );

  useEffect(() => {
    if (!active) {
      bars.forEach((b) => Animated.timing(b.anim, { toValue: 0.08, duration: 250, useNativeDriver: false }).start());
      return;
    }
    bars.forEach((b, i) => {
      const center = 1 - Math.abs(i - BAR_COUNT / 2) / (BAR_COUNT / 2);
      const jitter = 0.35 + Math.random() * 0.65;
      const target = Math.max(0.08, Math.min(1, level * jitter * (0.5 + center * 0.8)));
      Animated.timing(b.anim, { toValue: target, duration: 130, useNativeDriver: false }).start();
    });
  }, [level, active, bars]);

  return (
    <View style={styles.waveRow}>
      {bars.map((b, i) => (
        <Animated.View
          key={i}
          style={{
            width: 4,
            borderRadius: 2,
            backgroundColor: color,
            opacity: 0.55 + b.weight * 0.45,
            height: b.anim.interpolate({ inputRange: [0, 1], outputRange: [4, 56] }),
          }}
        />
      ))}
    </View>
  );
}

export function Stepper({
  value,
  onChange,
  min = 0,
  max = 99,
  step = 1,
  suffix,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
}) {
  return (
    <View style={styles.stepper}>
      <Pressable
        onPress={() => onChange(Math.max(min, value - step))}
        style={({ pressed }) => [styles.stepBtn, pressed && { opacity: 0.6 }]}
      >
        <Text style={styles.stepBtnText}>−</Text>
      </Pressable>
      <Text style={styles.stepValue}>
        {value}
        {suffix ? <Text style={t.small}> {suffix}</Text> : null}
      </Text>
      <Pressable
        onPress={() => onChange(Math.min(max, value + step))}
        style={({ pressed }) => [styles.stepBtn, pressed && { opacity: 0.6 }]}
      >
        <Text style={styles.stepBtnText}>+</Text>
      </Pressable>
    </View>
  );
}

export function ProgressBar({ frac, color, height = 6 }: { frac: number; color: string; height?: number }) {
  return (
    <View style={[styles.progressTrack, { height }]}>
      <View
        style={{
          width: `${Math.max(0, Math.min(1, frac)) * 100}%`,
          height: '100%',
          backgroundColor: color,
          borderRadius: height,
        }}
      />
    </View>
  );
}

export function Tag({ text, color }: { text: string; color: string }) {
  return (
    <View style={[styles.tag, { backgroundColor: color + '22', borderColor: color + '55' }]}>
      <Text style={[styles.tagText, { color }]}>{text}</Text>
    </View>
  );
}

export function injectWebScrollbar() {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;
  const style = document.createElement('style');
  style.textContent = `
    * { scrollbar-width: thin; scrollbar-color: ${C.violetDeep} ${C.bgDeep}; }
    *::-webkit-scrollbar { width: 8px; height: 8px; }
    *::-webkit-scrollbar-track { background: ${C.bgDeep}; }
    *::-webkit-scrollbar-thumb { background: ${C.violetDeep}; border-radius: 8px; }
    *::-webkit-scrollbar-thumb:hover { background: ${C.violet}; }
    input, textarea { outline: none; }
  `;
  document.head.appendChild(style);
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: C.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: C.borderSoft,
    padding: 18,
    ...shadow,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    marginTop: 22,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.chip,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.surface,
    marginRight: 8,
  },
  chipText: { fontFamily: F.bodySemi, fontSize: 12, color: C.textFaint },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 16,
  },
  primaryBtnText: { fontFamily: F.displayMed, fontSize: 16, color: '#FFF', letterSpacing: 0.3 },
  ghostBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.surface,
  },
  ghostBtnText: { fontFamily: F.bodySemi, fontSize: 13 },
  flowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
  },
  flowTitle: { fontFamily: F.displayMed, fontSize: 16, color: C.text },
  flowStep: { fontFamily: F.body, fontSize: 11, color: C.textFaint, marginTop: 1 },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.borderSoft,
  },
  skillRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  skillLabel: { fontFamily: F.bodySemi, fontSize: 12, color: C.textDim },
  skillValue: { fontFamily: F.displayMed, fontSize: 12 },
  skillTrack: { height: 7, borderRadius: 4, backgroundColor: C.borderSoft, overflow: 'hidden' },
  skillFill: { height: '100%', borderRadius: 4 },
  waveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    height: 60,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: C.surface2,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: C.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: { fontFamily: F.displayMed, fontSize: 18, color: C.text, lineHeight: 21 },
  stepValue: { fontFamily: F.display, fontSize: 17, color: C.text, minWidth: 44, textAlign: 'center' },
  progressTrack: {
    backgroundColor: C.borderSoft,
    borderRadius: 6,
    overflow: 'hidden',
    width: '100%',
  },
  tag: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  tagText: { fontFamily: F.bodySemi, fontSize: 10, letterSpacing: 0.5 },
});