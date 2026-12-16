import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View, StyleSheet } from 'react-native';
import { C, F, radius, t } from '../theme';
import { CATEGORIES, FRAMEWORKS, Prompt, PromptKind, frameworkById, randomPrompt } from '../data';
import { Card, Chip, FlowHeader, GhostButton, PrimaryButton, SectionLabel, Tag } from '../components/ui';
import ExampleSheet from '../components/ExampleSheet';
import { exampleFor } from '../examples';
import { ShuffleIcon } from '../components/icons';

export interface SetupConfig {
  prompt: Prompt;
  frameworkId: string;
  targetSec: number;
}

interface Props {
  mode: PromptKind | 'any';
  initialPrompt?: Prompt;
  initialFrameworkId?: string;
  defaultTargetSec: number;
  onBack: () => void;
  onClose: () => void;
  onNext: (cfg: SetupConfig) => void;
}

const DURATIONS = [60, 90, 120, 180];

export default function SetupScreen({ mode, initialPrompt, initialFrameworkId, defaultTargetSec, onBack, onClose, onNext }: Props) {
  const [category, setCategory] = useState<string | undefined>(undefined);
  const [prompt, setPrompt] = useState<Prompt>(() => initialPrompt ?? randomPrompt(mode));
  const [frameworkId, setFrameworkId] = useState(initialFrameworkId ?? 'prep');
  const [targetSec, setTargetSec] = useState(
    DURATIONS.includes(defaultTargetSec) ? defaultTargetSec : 90
  );
  const [showExample, setShowExample] = useState(false);

  const shuffle = (cat?: string) => {
    setCategory(cat);
    setPrompt(randomPrompt(mode, cat, prompt.id));
  };

  return (
    <View style={{ flex: 1 }}>
      <FlowHeader title="Set the stage" step="1 of 4 · Choose" onBack={onBack} onClose={onClose} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <SectionLabel
          right={
            <Pressable onPress={() => shuffle(category)} hitSlop={8} style={styles.shuffleBtn}>
              <ShuffleIcon size={15} color={C.violetBright} />
              <Text style={styles.shuffleText}>Shuffle</Text>
            </Pressable>
          }
        >
          Your prompt
        </SectionLabel>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
          <Chip label="All" active={!category} onPress={() => shuffle(undefined)} />
          {CATEGORIES.map((c) => (
            <Chip key={c} label={c} active={category === c} onPress={() => shuffle(c)} />
          ))}
        </ScrollView>
        <Card style={styles.promptCard}>
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
            <Tag text={prompt.kind === 'question' ? 'QUESTION' : 'TOPIC'} color={prompt.kind === 'question' ? C.coral : C.cyan} />
            <Tag text={prompt.category.toUpperCase()} color={C.violetBright} />
          </View>
          <Text testID="setup-prompt" style={styles.promptText}>{prompt.text}</Text>
          <Text style={[t.small, { marginTop: 10, color: C.textDim }]}>{prompt.hint}</Text>
        </Card>

        <SectionLabel>Break it down with</SectionLabel>
        {FRAMEWORKS.map((f, i) => {
          const colors = [C.violetBright, C.cyan, C.amber, C.mint];
          const col = colors[i % colors.length];
          const active = frameworkId === f.id;
          return (
            <Pressable
              key={f.id}
              onPress={() => setFrameworkId(f.id)}
              style={({ pressed }) => [
                styles.fwRow,
                active && { borderColor: col, backgroundColor: col + '14' },
                pressed && { opacity: 0.8 },
              ]}
            >
              <View style={[styles.fwRadio, active && { borderColor: col }]}>
                {active && <View style={[styles.fwRadioDot, { backgroundColor: col }]} />}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.fwName, active && { color: col }]}>{f.name}</Text>
                <Text style={t.small}>{f.tagline}</Text>
              </View>
            </Pressable>
          );
        })}

        <SectionLabel>Target time</SectionLabel>
        <View style={{ flexDirection: 'row' }}>
          {DURATIONS.map((d) => (
            <Chip
              key={d}
              label={`${d / 60} min`}
              active={targetSec === d}
              onPress={() => setTargetSec(d)}
              color={C.amber}
            />
          ))}
        </View>
        <Text style={[t.small, { marginTop: 10 }]}>
          {targetSec <= 60
            ? 'A tight minute. One point, one proof, done.'
            : targetSec <= 90
            ? 'The classic impromptu window. Enough for a full arc.'
            : targetSec <= 120
            ? 'Room for a story and a turn. Watch your pacing.'
            : 'A mini-talk. Signpost your sections out loud.'}
        </Text>

        <View style={{ height: 24 }} />
        <GhostButton
          testID="setup-example"
          label={`See a worked ${frameworkById(frameworkId).name} example`}
          color={C.violetBright}
          onPress={() => setShowExample(true)}
          style={{ marginBottom: 12 }}
        />
        <PrimaryButton
          label={`Break down with ${frameworkById(frameworkId).name}`}
          onPress={() => onNext({ prompt, frameworkId, targetSec })}
        />
        <View style={{ height: 30 }} />
      </ScrollView>
      <ExampleSheet example={showExample ? exampleFor(frameworkId) : null} onClose={() => setShowExample(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20, paddingBottom: 20 },
  shuffleBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  shuffleText: { fontFamily: F.bodySemi, fontSize: 12, color: C.violetBright },
  promptCard: { borderColor: C.violet + '55' },
  promptText: { fontFamily: F.displayMed, fontSize: 18, color: C.text, lineHeight: 25 },
  fwRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: C.surface, borderRadius: radius.input, borderWidth: 1,
    borderColor: C.borderSoft, padding: 14, marginBottom: 8,
  },
  fwRadio: {
    width: 20, height: 20, borderRadius: 10, borderWidth: 2,
    borderColor: C.border, alignItems: 'center', justifyContent: 'center',
  },
  fwRadioDot: { width: 10, height: 10, borderRadius: 5 },
  fwName: { fontFamily: F.displayMed, fontSize: 15, color: C.text, marginBottom: 2 },
});