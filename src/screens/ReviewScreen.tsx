import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View, StyleSheet } from 'react-native';
import Slider from '@react-native-community/slider';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { C, F, fmtClock, skillColors, t } from '../theme';
import { Framework, Prompt } from '../data';
import { Rubric, computeScore } from '../store';
import { AudioAnalysis } from '../analysis';
import AnalysisPanel from '../components/AnalysisPanel';
import { Card, FlowHeader, PrimaryButton, ProgressBar, ScoreRing, SectionLabel, Stepper, Tag } from '../components/ui';
import { PauseIcon, PlayIcon } from '../components/icons';

export interface ReviewDraft {
  prompt: Prompt;
  framework: Framework;
  notes: Record<string, string>;
  targetSec: number;
  spokenSec: number;
  audioUri?: string;
  recorded: boolean;
  analysis?: AudioAnalysis | null;
}

interface Props {
  draft: ReviewDraft;
  onClose: () => void;
  onSave: (rubric: Rubric, fillers: number) => void;
}

const SKILLS: { key: keyof Rubric; label: string; desc: string }[] = [
  { key: 'structure', label: 'Structure', desc: 'Did your beats land in order?' },
  { key: 'clarity', label: 'Clarity', desc: 'One idea per sentence, no fog?' },
  { key: 'confidence', label: 'Confidence', desc: 'Did you own the room?' },
  { key: 'delivery', label: 'Delivery', desc: 'Pace, pauses, and energy?' },
];

function verdict(score: number): { text: string; color: string } {
  if (score >= 85) return { text: 'Stage-ready. That one belongs on a real stage.', color: C.mint };
  if (score >= 70) return { text: 'Strong take. Tighten the weakest beat and go again.', color: C.amber };
  if (score >= 50) return { text: 'Solid groundwork. The arc is there — sharpen it.', color: C.cyan };
  return { text: 'Every rep counts. Run it back with a simpler skeleton.', color: C.coral };
}

export default function ReviewScreen({ draft, onClose, onSave }: Props) {
  const [rubric, setRubric] = useState<Rubric>({ structure: 7, clarity: 7, confidence: 6, delivery: 6 });
  const [fillers, setFillers] = useState(3);
  const player = useAudioPlayer(draft.audioUri ?? null);
  const status = useAudioPlayerStatus(player);

  const score = computeScore(rubric, fillers);
  const v = verdict(score);
  const noted = useMemo(
    () => draft.framework.slots.filter((s) => (draft.notes[s.key] ?? '').trim().length > 0),
    [draft]
  );

  const togglePlay = () => {
    if (status.playing) {
      player.pause();
    } else {
      if (status.duration > 0 && status.currentTime >= status.duration - 0.05) {
        player.seekTo(0);
      }
      player.play();
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <FlowHeader title="Break down the take" step="4 of 4 · Analyze" onClose={onClose} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Card style={styles.summaryCard}>
          <ScoreRing score={score} color={v.color} label="score" size={104} />
          <View style={{ flex: 1 }}>
            <Text style={styles.promptText} numberOfLines={3}>{draft.prompt.text}</Text>
            <View style={styles.metaRow}>
              <Tag text={draft.framework.name} color={C.violetBright} />
              <Tag text={fmtClock(draft.spokenSec)} color={draft.spokenSec > draft.targetSec ? C.amber : C.mint} />
              <Tag text={draft.recorded ? 'RECORDED' : 'TIMER'} color={C.cyan} />
            </View>
            <Text style={[t.small, { color: v.color, marginTop: 8 }]}>{v.text}</Text>
          </View>
        </Card>

        {draft.audioUri ? (
          <>
            <SectionLabel>Listen back</SectionLabel>
            <Card style={{ padding: 14 }}>
              <View style={styles.playRow}>
                <Pressable onPress={togglePlay} style={({ pressed }) => [styles.playBtn, pressed && { opacity: 0.75 }]}>
                  {status.playing ? <PauseIcon size={20} color="#FFF" /> : <PlayIcon size={20} color="#FFF" />}
                </Pressable>
                <View style={{ flex: 1 }}>
                  <ProgressBar frac={status.duration > 0 ? status.currentTime / status.duration : 0} color={C.violetBright} />
                  <View style={styles.timeRow}>
                    <Text style={t.small}>{fmtClock(status.currentTime)}</Text>
                    <Text style={t.small}>{fmtClock(status.duration || draft.spokenSec)}</Text>
                  </View>
                </View>
              </View>
              <Text style={[t.small, { marginTop: 4 }]}>
                Listen once for structure, once for filler words. Be honest, not harsh.
              </Text>
            </Card>
          </>
        ) : null}

        {draft.analysis ? (
          <>
            <SectionLabel>Audio analysis</SectionLabel>
            <AnalysisPanel analysis={draft.analysis} />
          </>
        ) : null}

        <SectionLabel>Rate the four pillars</SectionLabel>
        <Card>
          {SKILLS.map((s) => (
            <View key={s.key} style={{ marginBottom: 14 }}>
              <View style={styles.sliderHeader}>
                <View>
                  <Text style={[styles.skillLabel, { color: skillColors[s.key] }]}>{s.label}</Text>
                  <Text style={t.small}>{s.desc}</Text>
                </View>
                <Text style={[styles.skillValue, { color: skillColors[s.key] }]}>{rubric[s.key].toFixed(1)}</Text>
              </View>
              <Slider
                value={rubric[s.key]}
                onValueChange={(val) => setRubric((r) => ({ ...r, [s.key]: Math.round(val * 2) / 2 }))}
                minimumValue={0}
                maximumValue={10}
                step={0.5}
                minimumTrackTintColor={skillColors[s.key]}
                maximumTrackTintColor={C.borderSoft}
                thumbTintColor={skillColors[s.key]}
              />
            </View>
          ))}
          <View style={styles.fillerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.skillLabel}>Filler words</Text>
              <Text style={t.small}>Count the “um”, “uh”, “like” moments you caught.</Text>
            </View>
            <Stepper value={fillers} onChange={setFillers} min={0} max={60} />
          </View>
        </Card>

        {noted.length > 0 && (
          <>
            <SectionLabel>Your skeleton vs. the take</SectionLabel>
            <Card>
              {noted.map((s, i) => (
                <View key={s.key} style={[styles.noteRow, i > 0 && { borderTopWidth: 1, borderTopColor: C.borderSoft, paddingTop: 10 }]}>
                  <Text style={styles.noteLabel}>{s.label}</Text>
                  <Text style={styles.noteText}>{draft.notes[s.key]}</Text>
                </View>
              ))}
              <Text style={[t.small, { marginTop: 10 }]}>
                Did you hit every beat? If one went missing, that is your next rep.
              </Text>
            </Card>
          </>
        )}

        <View style={{ height: 22 }} />
        <PrimaryButton label="Log this session" colors={[C.mint, C.cyan]} onPress={() => onSave(rubric, fillers)} />
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20, paddingBottom: 20 },
  summaryCard: { flexDirection: 'row', gap: 16, alignItems: 'center' },
  promptText: { fontFamily: F.displayMed, fontSize: 15, color: C.text, lineHeight: 20, marginBottom: 8 },
  metaRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  playRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  playBtn: {
    width: 46, height: 46, borderRadius: 23, backgroundColor: C.violet,
    alignItems: 'center', justifyContent: 'center',
  },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 5 },
  sliderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  skillLabel: { fontFamily: F.displayMed, fontSize: 14 },
  skillValue: { fontFamily: F.display, fontSize: 17 },
  fillerRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderTopWidth: 1, borderTopColor: C.borderSoft, paddingTop: 14,
  },
  noteRow: { marginBottom: 10 },
  noteLabel: { fontFamily: F.bodySemi, fontSize: 11, color: C.violetBright, letterSpacing: 1, marginBottom: 3 },
  noteText: { fontFamily: F.body, fontSize: 13, color: C.textDim, lineHeight: 19 },
});