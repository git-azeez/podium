import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, Text, TextInput, View, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { C, F, radius, t } from '../theme';
import { Prompt, phrasesFor } from '../data';
import { FlowHeader, PrimaryButton, Tag } from '../components/ui';
import ExampleSheet from '../components/ExampleSheet';
import { exampleFor } from '../examples';
import { BoltIcon, CheckIcon } from '../components/icons';

export interface DrillResult {
  words: string;
  secUsed: number;
}

interface Props {
  prompt: Prompt;
  onClose: () => void;
  onShuffle: () => void;
  onLock: (r: DrillResult) => void;
}

const LIMIT = 60;
const RING = 92;

export default function DrillScreen({ prompt, onClose, onShuffle, onLock }: Props) {
  const [words, setWords] = useState('');
  const [left, setLeft] = useState(LIMIT);
  const [showExample, setShowExample] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    timer.current = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, []);

  const urgent = left <= 10;
  const ready = words.trim().length >= 8;
  const r = (RING - 6) / 2;
  const circ = 2 * Math.PI * r;
  const ringColor = left === 0 ? C.coral : urgent ? C.amber : C.mint;

  const addPhrase = (p: string) => {
    setWords((w) => (w.trim().length === 0 ? p + ' ' : w.trimEnd() + ' ' + p + ' '));
  };

  const lock = () => {
    if (!ready) return;
    if (timer.current) clearInterval(timer.current);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    onLock({ words: words.trim(), secUsed: LIMIT - left });
  };

  return (
    <View style={{ flex: 1 }}>
      <FlowHeader title="Articulate drill" step="Thought → words · 60 seconds" onClose={onClose} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={styles.thoughtCard}>
          <View style={styles.thoughtTop}>
            <Tag text="THE TANGLED THOUGHT" color={C.mint} />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Pressable testID="drill-example" onPress={() => setShowExample(true)} hitSlop={8} style={styles.shuffleBtn}>
                <Text style={styles.shuffleText}>See example</Text>
              </Pressable>
              <Pressable onPress={onShuffle} hitSlop={8} style={styles.shuffleBtn}>
                <Text style={styles.shuffleText}>New thought</Text>
              </Pressable>
            </View>
          </View>
          <Text testID="drill-thought" style={styles.thoughtText}>“{prompt.text}”</Text>
          <View style={styles.challengeRow}>
            <BoltIcon size={14} color={C.amber} />
            <Text style={styles.challengeText}>{prompt.hint}</Text>
          </View>
        </View>

        <View style={styles.clockRow}>
          <View style={styles.ringWrap}>
            <Svg width={RING} height={RING} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
              <Circle cx={RING / 2} cy={RING / 2} r={r} stroke={C.borderSoft} strokeWidth={6} fill="none" />
              <Circle
                cx={RING / 2}
                cy={RING / 2}
                r={r}
                stroke={ringColor}
                strokeWidth={6}
                strokeLinecap="round"
                strokeDasharray={`${circ}`}
                strokeDashoffset={circ * (1 - left / LIMIT)}
                fill="none"
              />
            </Svg>
            <Text style={[styles.clockNum, { color: ringColor }]}>{left}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.clockTitle}>
              {left === 0 ? 'Time. Say it as it is.' : urgent ? 'Last breaths — commit.' : 'Find the sentence inside the fog.'}
            </Text>
            <Text style={t.small}>
              One sentence. No “sort of”, no “maybe”, no hiding. The thought is allowed to be messy — your words are not.
            </Text>
          </View>
        </View>

        <TextInput
          testID="drill-input"
          value={words}
          onChangeText={setWords}
          placeholder="Your one sentence…"
          placeholderTextColor={C.textFaint}
          multiline
          autoFocus
          style={[styles.input, ready && { borderColor: C.mint + '77' }]}
        />
        <View style={styles.countRow}>
          <Text style={t.small}>{words.trim().length} characters</Text>
          <Text style={[t.small, ready && { color: C.mint }]}>{ready ? 'Clear enough to lock' : 'At least 8 characters'}</Text>
        </View>

        <Text style={[t.label, { marginTop: 16, marginBottom: 8 }]}>WORD SPARKS — TAP TO BORROW</Text>
        <View style={styles.phraseRow}>
          {phrasesFor('drill', 'words').map((p) => (
            <Pressable key={p} onPress={() => addPhrase(p)} style={({ pressed }) => [styles.phraseChip, pressed && { opacity: 0.7 }]}>
              <Text style={styles.phraseText}>{p}…</Text>
            </Pressable>
          ))}
        </View>

        <View style={{ height: 22 }} />
        <PrimaryButton
          label="Lock it in"
          colors={[C.mint, C.cyan]}
          icon={<CheckIcon size={18} color="#FFF" />}
          disabled={!ready}
          onPress={lock}
        />
        <View style={{ height: 30 }} />
      </ScrollView>
      <ExampleSheet example={showExample ? exampleFor('drill') : null} onClose={() => setShowExample(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20, paddingBottom: 20 },
  thoughtCard: {
    backgroundColor: C.surface, borderRadius: 20, borderWidth: 1,
    borderColor: C.mint + '44', padding: 18,
  },
  thoughtTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  shuffleBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: C.surface2 },
  shuffleText: { fontFamily: F.bodySemi, fontSize: 11, color: C.violetBright },
  thoughtText: { fontFamily: F.displayMed, fontSize: 18, color: C.text, lineHeight: 26 },
  challengeRow: { flexDirection: 'row', gap: 7, alignItems: 'flex-start', marginTop: 12 },
  challengeText: { flex: 1, fontFamily: F.body, fontSize: 12.5, color: C.amberSoft, lineHeight: 18 },
  clockRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 20, marginBottom: 16 },
  ringWrap: { width: RING, height: RING, alignItems: 'center', justifyContent: 'center' },
  clockNum: { fontFamily: F.display, fontSize: 30 },
  clockTitle: { fontFamily: F.displayMed, fontSize: 15, color: C.text, marginBottom: 4 },
  input: {
    fontFamily: F.body, fontSize: 16, color: C.text, lineHeight: 24,
    backgroundColor: C.surface2, borderRadius: radius.input, borderWidth: 1.5,
    borderColor: C.border, paddingHorizontal: 14, paddingVertical: 14, minHeight: 96,
    textAlignVertical: 'top',
  },
  countRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 7 },
  phraseRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  phraseChip: {
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999,
    backgroundColor: C.surface, borderWidth: 1, borderColor: C.violet + '55',
  },
  phraseText: { fontFamily: F.bodySemi, fontSize: 12, color: C.violetBright },
});