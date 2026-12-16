import React from 'react';
import { Modal, Pressable, ScrollView, Text, View, StyleSheet } from 'react-native';
import { C, F, t } from '../theme';
import { frameworkById } from '../data';
import { WorkedExample } from '../examples';
import { Card, PrimaryButton, SectionLabel, Tag } from './ui';
import { CloseIcon } from './icons';

interface Props {
  example: WorkedExample | null;
  onClose: () => void;
}

export default function ExampleSheet({ example, onClose }: Props) {
  if (!example) return null;
  const fw = frameworkById(example.frameworkId);
  const slotLabel = (key: string) => fw.slots.find((s) => s.key === key)?.label ?? key;

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.headerRow}>
            <Text style={styles.headerTitle}>Worked example</Text>
            <Pressable testID="example-close" onPress={onClose} hitSlop={10} style={styles.closeBtn}>
              <CloseIcon size={16} color={C.textDim} />
            </Pressable>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }} keyboardShouldPersistTaps="handled">
            <View style={styles.metaRow}>
              <Tag text={fw.name} color={C.violetBright} />
              <Tag text={example.kind === 'drill' ? 'DRILL' : example.kind.toUpperCase()} color={C.cyan} />
            </View>

            <SectionLabel>The task</SectionLabel>
            <Card>
              <Text style={styles.promptText}>{example.promptText}</Text>
            </Card>

            <SectionLabel>The fog version — avoid</SectionLabel>
            <Card style={{ borderColor: 'rgba(255,77,109,0.35)' }}>
              <Text style={styles.weakText}>{example.weak}</Text>
              <Text style={[t.small, { marginTop: 7 }]}>Hedges, no position, nothing the listener can hold.</Text>
            </Card>

            {example.dump ? (
              <>
                <SectionLabel>Raw thinking — fragments first</SectionLabel>
                <Card>
                  <Text style={styles.noteText}>{example.dump}</Text>
                </Card>
              </>
            ) : null}

            {example.slots.length > 0 && (
              <>
                <SectionLabel>The skeleton</SectionLabel>
                <Card>
                  {example.slots.map((s, i) => (
                    <View key={s.key} style={{ marginBottom: i === example.slots.length - 1 ? 0 : 12 }}>
                      <Text style={styles.noteLabel}>{`${i + 1}. ${slotLabel(s.key)}`}</Text>
                      <Text style={styles.noteText}>{s.text}</Text>
                    </View>
                  ))}
                </Card>
              </>
            )}

            <SectionLabel>{example.kind === 'drill' ? 'The sentence — say it like this' : 'The full take — say it like this'}</SectionLabel>
            <Card style={{ borderColor: 'rgba(61,220,151,0.35)' }}>
              <Text style={styles.spokenText}>{example.spoken}</Text>
            </Card>

            <SectionLabel>Delivery cues</SectionLabel>
            <Card>
              {example.cues.map((c, i) => (
                <View key={i} style={styles.bulletRow}>
                  <Text style={[styles.bulletDot, { color: C.amber }]}>•</Text>
                  <Text style={styles.bulletText}>{c}</Text>
                </View>
              ))}
            </Card>

            <SectionLabel>Why it works</SectionLabel>
            <Card>
              {example.why.map((w, i) => (
                <View key={i} style={styles.bulletRow}>
                  <Text style={[styles.bulletDot, { color: C.mint }]}>•</Text>
                  <Text style={styles.bulletText}>{w}</Text>
                </View>
              ))}
            </Card>

            <PrimaryButton label="Got it — back to my take" onPress={onClose} style={{ marginTop: 16 }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(8,5,18,0.72)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: C.bg, borderTopLeftRadius: 26, borderTopRightRadius: 26,
    borderWidth: 1, borderColor: C.border, maxHeight: '88%',
    paddingHorizontal: 20, paddingTop: 10,
  },
  handle: { width: 42, height: 4, borderRadius: 2, backgroundColor: C.border, alignSelf: 'center', marginBottom: 12 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  headerTitle: { fontFamily: F.display, fontSize: 19, color: C.text },
  closeBtn: {
    width: 32, height: 32, borderRadius: 11, backgroundColor: C.surface,
    borderWidth: 1, borderColor: C.borderSoft, alignItems: 'center', justifyContent: 'center',
  },
  metaRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  promptText: { fontFamily: F.displayMed, fontSize: 15, color: C.text, lineHeight: 21 },
  weakText: { fontFamily: F.body, fontSize: 13, color: C.coral, lineHeight: 19, fontStyle: 'italic' },
  noteLabel: { fontFamily: F.bodySemi, fontSize: 11, color: C.violetBright, letterSpacing: 1, marginBottom: 3 },
  noteText: { fontFamily: F.body, fontSize: 13, color: C.textDim, lineHeight: 19 },
  spokenText: { fontFamily: F.body, fontSize: 14, color: C.text, lineHeight: 22 },
  bulletRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  bulletDot: { fontSize: 14, lineHeight: 19 },
  bulletText: { flex: 1, fontFamily: F.body, fontSize: 13, color: C.textDim, lineHeight: 19 },
});