import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View, StyleSheet } from 'react-native';
import { C, F, fmtClock, radius, t } from '../theme';
import { Framework, Prompt, phrasesFor } from '../data';
import { Card, FlowHeader, GhostButton, PrimaryButton, SectionLabel, Tag } from '../components/ui';
import ExampleSheet from '../components/ExampleSheet';
import { exampleFor } from '../examples';
import { MicIcon } from '../components/icons';

interface Props {
  prompt: Prompt;
  framework: Framework;
  targetSec: number;
  onBack: () => void;
  onClose: () => void;
  onStart: (notes: Record<string, string>) => void;
}

const SLOT_COLORS = [C.violetBright, C.cyan, C.amber, C.mint];

export default function PrepScreen({ prompt, framework, targetSec, onBack, onClose, onStart }: Props) {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [dump, setDump] = useState('');
  const [prepSec, setPrepSec] = useState(0);
  const [showExample, setShowExample] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    timer.current = setInterval(() => setPrepSec((s) => s + 1), 1000);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, []);

  const filled = framework.slots.filter((s) => (notes[s.key] ?? '').trim().length > 0).length;

  return (
    <View style={{ flex: 1 }}>
      <FlowHeader title="Break down your thoughts" step="2 of 4 · Think" onBack={onBack} onClose={onClose} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Card style={{ padding: 14 }}>
          <Text style={styles.promptText}>{prompt.text}</Text>
          <Text style={[t.small, { marginTop: 8, color: C.textDim }]}>{prompt.hint}</Text>
        </Card>

        <View style={styles.metaRow}>
          <Tag text={framework.name} color={C.violetBright} />
          <Text style={t.small}>
            Think time {fmtClock(prepSec)} · {filled}/{framework.slots.length} beats noted · target {fmtClock(targetSec)}
          </Text>
        </View>

        <GhostButton
          testID="prep-example"
          label="See a worked example"
          color={C.violetBright}
          onPress={() => setShowExample(true)}
          style={{ marginTop: 12 }}
        />

        <SectionLabel>Empty your head first — fragments, not sentences</SectionLabel>
        <TextInput
          value={dump}
          onChangeText={setDump}
          placeholder="Everything circling in your head about this. Messy is fine — words come before order."
          placeholderTextColor={C.textFaint}
          multiline
          style={styles.dumpInput}
        />

        <SectionLabel>Now shape it — keywords into beats</SectionLabel>
        {framework.slots.map((slot, i) => {
          const col = SLOT_COLORS[i % SLOT_COLORS.length];
          return (
            <View key={slot.key} style={styles.slotCard}>
              <View style={styles.slotHeader}>
                <View style={[styles.slotNum, { backgroundColor: col + '22', borderColor: col + '66' }]}>
                  <Text style={[styles.slotNumText, { color: col }]}>{i + 1}</Text>
                </View>
                <Text style={[styles.slotLabel, { color: col }]}>{slot.label}</Text>
              </View>
              <TextInput
                value={notes[slot.key] ?? ''}
                onChangeText={(v) => setNotes((n) => ({ ...n, [slot.key]: v }))}
                placeholder={slot.placeholder}
                placeholderTextColor={C.textFaint}
                multiline
                style={styles.input}
              />
              <View style={styles.phraseRow}>
                {phrasesFor(framework.id, slot.key).map((p) => (
                  <Pressable
                    key={p}
                    onPress={() =>
                      setNotes((n) => {
                        const cur = n[slot.key] ?? '';
                        if (cur.includes(p)) return n;
                        return { ...n, [slot.key]: cur.trim().length === 0 ? p + ' ' : cur.trimEnd() + ' ' + p + ' ' };
                      })
                    }
                    style={({ pressed }) => [styles.phraseChip, { borderColor: col + '55' }, pressed && { opacity: 0.7 }]}
                  >
                    <Text style={[styles.phraseText, { color: col }]}>{p}…</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          );
        })}

        <Text style={[t.small, { marginTop: 4 }]}>
          Notes are your scaffolding, not a script. On stage, glance at the beats and speak in your own words.
        </Text>

        <View style={{ height: 20 }} />
        <PrimaryButton
          label="Start speaking"
          colors={[C.amber, C.coral]}
          icon={<MicIcon size={18} color="#FFF" strokeWidth={2.2} />}
          onPress={() => onStart({ ...notes, ...(dump.trim() ? { dump: dump.trim() } : {}) })}
        />
        <View style={{ height: 30 }} />
      </ScrollView>
      <ExampleSheet example={showExample ? exampleFor(framework.id) : null} onClose={() => setShowExample(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20, paddingBottom: 20 },
  promptText: { fontFamily: F.displayMed, fontSize: 16, color: C.text, lineHeight: 22 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12, flexWrap: 'wrap' },
  slotCard: {
    backgroundColor: C.surface, borderRadius: radius.input, borderWidth: 1,
    borderColor: C.borderSoft, padding: 14, marginBottom: 10,
  },
  slotHeader: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 8 },
  slotNum: {
    width: 24, height: 24, borderRadius: 8, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  slotNumText: { fontFamily: F.display, fontSize: 12 },
  slotLabel: { fontFamily: F.displayMed, fontSize: 14, letterSpacing: 0.3 },
  input: {
    fontFamily: F.body, fontSize: 14, color: C.text, lineHeight: 20,
    backgroundColor: C.surface2, borderRadius: 10, borderWidth: 1, borderColor: C.borderSoft,
    paddingHorizontal: 12, paddingVertical: 10, minHeight: 58, textAlignVertical: 'top',
  },
  dumpInput: {
    fontFamily: F.body, fontSize: 14, color: C.text, lineHeight: 20,
    backgroundColor: C.surface, borderRadius: radius.input, borderWidth: 1,
    borderColor: C.violet + '44', paddingHorizontal: 14, paddingVertical: 12,
    minHeight: 84, textAlignVertical: 'top',
  },
  phraseRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 9 },
  phraseChip: {
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999,
    backgroundColor: C.surface2, borderWidth: 1,
  },
  phraseText: { fontFamily: F.bodySemi, fontSize: 11 },
});