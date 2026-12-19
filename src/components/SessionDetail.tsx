import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View, StyleSheet } from 'react-native';
import Slider from '@react-native-community/slider';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { C, F, fmtClock, fmtDate, scoreTone, skillColors, t } from '../theme';
import { frameworkById } from '../data';
import { Rubric, Session, computeScore } from '../store';
import AnalysisPanel from './AnalysisPanel';
import { Card, GhostButton, PrimaryButton, ProgressBar, ScoreRing, SectionLabel, Stepper, Tag } from './ui';
import { CloseIcon, PauseIcon, PlayIcon } from './icons';

interface Props {
  session: Session | null;
  onClose: () => void;
  onUpdate: (s: Session) => void;
}

const SKILLS: { key: keyof Rubric; label: string }[] = [
  { key: 'structure', label: 'Structure' },
  { key: 'clarity', label: 'Clarity' },
  { key: 'confidence', label: 'Confidence' },
  { key: 'delivery', label: 'Delivery' },
];

function Playback({ uri, fallbackSec }: { uri: string; fallbackSec: number }) {
  const player = useAudioPlayer(uri);
  const status = useAudioPlayerStatus(player);
  const toggle = () => {
    if (status.playing) player.pause();
    else {
      if (status.duration > 0 && status.currentTime >= status.duration - 0.05) player.seekTo(0);
      player.play();
    }
  };
  return (
    <Card style={{ padding: 14 }}>
      <View style={styles.playRow}>
        <Pressable onPress={toggle} style={({ pressed }) => [styles.playBtn, pressed && { opacity: 0.75 }]}>
          {status.playing ? <PauseIcon size={18} color="#FFF" /> : <PlayIcon size={18} color="#FFF" />}
        </Pressable>
        <View style={{ flex: 1 }}>
          <ProgressBar frac={status.duration > 0 ? status.currentTime / status.duration : 0} color={C.violetBright} />
          <View style={styles.timeRow}>
            <Text style={t.small}>{fmtClock(status.currentTime)}</Text>
            <Text style={t.small}>{fmtClock(status.duration || fallbackSec)}</Text>
          </View>
        </View>
      </View>
    </Card>
  );
}

export default function SessionDetail({ session, onClose, onUpdate }: Props) {
  const [editing, setEditing] = useState(false);
  const [rubric, setRubric] = useState<Rubric>(session?.rubric ?? { structure: 7, clarity: 7, confidence: 6, delivery: 6 });
  const [fillers, setFillers] = useState(session?.fillers ?? 0);

  if (!session) return null;
  const fw = frameworkById(session.frameworkId);
  const noted = fw.slots.filter((s) => (session.notes[s.key] ?? '').trim().length > 0);
  const liveScore = editing ? computeScore(rubric, fillers) : session.score;
  const tone = scoreTone(liveScore);

  const save = () => {
    onUpdate({ ...session, rubric, fillers, score: computeScore(rubric, fillers) });
    setEditing(false);
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.headerRow}>
            <Text style={styles.headerTitle}>{editing ? 'Re-score this take' : 'Take detail'}</Text>
            <Pressable testID="detail-close" onPress={onClose} hitSlop={10} style={styles.closeBtn}>
              <CloseIcon size={16} color={C.textDim} />
            </Pressable>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }} keyboardShouldPersistTaps="handled">
            <View style={styles.topRow}>
              <ScoreRing score={liveScore} color={tone} size={88} label="score" />
              <View style={{ flex: 1 }}>
                <Text style={styles.promptText}>{session.promptText}</Text>
                <View style={styles.metaRow}>
                  <Tag text={session.frameworkName} color={C.violetBright} />
                  <Tag text={session.category.toUpperCase()} color={C.cyan} />
                  <Tag text={session.recorded ? 'RECORDED' : 'TIMER'} color={C.textFaint} />
                </View>
                <Text style={[t.small, { marginTop: 7 }]}>
                  {fmtDate(session.dateISO)} · spoke {fmtClock(session.spokenSec)} of {fmtClock(session.targetSec)} target · {fillers} filler{fillers === 1 ? '' : 's'}
                </Text>
              </View>
            </View>

            {session.audioUri ? (
              <>
                <SectionLabel>Recording</SectionLabel>
                <Playback uri={session.audioUri} fallbackSec={session.spokenSec} />
              </>
            ) : null}

            {session.analysis ? (
              <>
                <SectionLabel>Audio analysis</SectionLabel>
                <AnalysisPanel analysis={session.analysis} />
              </>
            ) : null}

            <SectionLabel
              right={
                !editing ? (
                  <Pressable onPress={() => setEditing(true)} hitSlop={8}>
                    <Text style={styles.editLink}>Re-score</Text>
                  </Pressable>
                ) : undefined
              }
            >
              Pillars
            </SectionLabel>
            <Card>
              {SKILLS.map((s) =>
                editing ? (
                  <View key={s.key} style={{ marginBottom: 12 }}>
                    <View style={styles.skillRow}>
                      <Text style={[styles.skillLabel, { color: skillColors[s.key] }]}>{s.label}</Text>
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
                ) : (
                  <View key={s.key} style={{ marginBottom: 11 }}>
                    <View style={styles.skillRow}>
                      <Text style={[styles.skillLabel, { color: skillColors[s.key] }]}>{s.label}</Text>
                      <Text style={[styles.skillValue, { color: skillColors[s.key] }]}>{session.rubric[s.key].toFixed(1)}</Text>
                    </View>
                    <ProgressBar frac={session.rubric[s.key] / 10} color={skillColors[s.key]} height={6} />
                  </View>
                )
              )}
              {editing && (
                <>
                  <View style={styles.fillerRow}>
                    <Text style={[styles.skillLabel, { color: C.textDim, flex: 1 }]}>Filler words</Text>
                    <Stepper value={fillers} onChange={setFillers} min={0} max={60} />
                  </View>
                  <View style={styles.editActions}>
                    <GhostButton label="Cancel" onPress={() => { setRubric(session.rubric); setFillers(session.fillers); setEditing(false); }} style={{ flex: 1 }} />
                    <PrimaryButton label="Save score" colors={[C.mint, C.cyan]} onPress={save} style={{ flex: 1.4 }} />
                  </View>
                </>
              )}
            </Card>

            {noted.length > 0 && (
              <>
                <SectionLabel>Skeleton</SectionLabel>
                <Card>
                  {noted.map((s, i) => (
                    <View key={s.key} style={{ marginBottom: i === noted.length - 1 ? 0 : 12 }}>
                      <Text style={styles.noteLabel}>{s.label}</Text>
                      <Text style={styles.noteText}>{session.notes[s.key]}</Text>
                    </View>
                  ))}
                </Card>
              </>
            )}

            {session.notes.dump ? (
              <>
                <SectionLabel>Brain dump</SectionLabel>
                <Card>
                  <Text style={styles.noteText}>{session.notes.dump}</Text>
                </Card>
              </>
            ) : null}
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
  topRow: { flexDirection: 'row', gap: 15, alignItems: 'center' },
  promptText: { fontFamily: F.displayMed, fontSize: 15, color: C.text, lineHeight: 20, marginBottom: 8 },
  metaRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  playRow: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  playBtn: {
    width: 42, height: 42, borderRadius: 21, backgroundColor: C.violet,
    alignItems: 'center', justifyContent: 'center',
  },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 5 },
  skillRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  skillLabel: { fontFamily: F.bodySemi, fontSize: 12 },
  skillValue: { fontFamily: F.displayMed, fontSize: 12 },
  editLink: { fontFamily: F.bodySemi, fontSize: 12, color: C.violetBright },
  fillerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 },
  editActions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  noteLabel: { fontFamily: F.bodySemi, fontSize: 11, color: C.violetBright, letterSpacing: 1, marginBottom: 3 },
  noteText: { fontFamily: F.body, fontSize: 13, color: C.textDim, lineHeight: 19 },
});