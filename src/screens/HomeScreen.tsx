import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { C, F, fmtClock, fmtDate, scoreTone, shadow, t } from '../theme';
import { FRAMEWORKS, PROMPTS, Prompt, PromptKind } from '../data';
import { Session, Settings, currentStreak, todayMinutes } from '../store';
import { Card, ProgressBar, SectionLabel, Tag } from '../components/ui';
import { BoltIcon, FlameIcon, MicIcon, NoteIcon, ShuffleIcon } from '../components/icons';

interface Props {
  sessions: Session[];
  settings: Settings;
  onStart: (mode: PromptKind | 'any', prompt?: Prompt, frameworkId?: string) => void;
  onOpenSession: (s: Session) => void;
}

export default function HomeScreen({ sessions, settings, onStart, onOpenSession }: Props) {
  const dayIndex = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    return Math.floor((now.getTime() - start.getTime()) / 86400000);
  }, []);
  const [sparkOffset, setSparkOffset] = useState(0);
  const sparkPool = useMemo(() => PROMPTS.filter((p) => p.kind !== 'drill'), []);
  const spark = sparkPool[(dayIndex + sparkOffset) % sparkPool.length];
  const streak = currentStreak(sessions);
  const todayMin = todayMinutes(sessions);
  const goalFrac = settings.dailyGoalMin > 0 ? todayMin / settings.dailyGoalMin : 0;
  const recent = sessions.slice(0, 3);

  return (
    <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.wordmark}>
          <View style={styles.logoDot}>
            <MicIcon size={16} color="#FFF" strokeWidth={2.2} />
          </View>
          <Text style={styles.logoText}>PODIUM</Text>
        </View>
        <View style={[styles.streakChip, streak > 0 && { borderColor: C.amber + '66', backgroundColor: C.amber + '1A' }]}>
          <FlameIcon size={15} color={streak > 0 ? C.amber : C.textFaint} />
          <Text style={[styles.streakText, streak > 0 && { color: C.amber }]}>
            {streak} day{streak === 1 ? '' : 's'}
          </Text>
        </View>
      </View>

      <Text style={styles.mission}>Train the gap between thinking and saying.</Text>

      <Card style={{ padding: 14 }}>
        <View style={styles.goalRow}>
          <Text style={t.small}>Daily stage time</Text>
          <Text style={styles.goalValue}>
            {todayMin}<Text style={t.small}> / {settings.dailyGoalMin} min</Text>
          </Text>
        </View>
        <ProgressBar frac={goalFrac} color={goalFrac >= 1 ? C.mint : C.violetBright} />
        {goalFrac >= 1 ? (
          <Text style={[t.small, { color: C.mint, marginTop: 6 }]}>Goal hit. The stage is yours today.</Text>
        ) : null}
      </Card>

      <Pressable onPress={() => onStart('any', spark)} style={({ pressed }) => [{ opacity: pressed ? 0.9 : 1, marginTop: 16 }]}>
        <LinearGradient
          colors={[C.violetDeep, C.violet, C.magenta]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.hero, shadow]}
        >
          <View style={styles.heroTop}>
            <Text style={styles.heroLabel}>{"TODAY’S SPARK"}</Text>
            <Pressable
              onPress={(e) => {
                e.stopPropagation?.();
                setSparkOffset((o) => o + 1);
              }}
              hitSlop={8}
              style={styles.shuffleBtn}
            >
              <ShuffleIcon size={16} color="#FFF" />
            </Pressable>
          </View>
          <Text style={styles.heroText}>{spark.text}</Text>
          <Text style={styles.heroHint}>{spark.hint}</Text>
          <View style={styles.heroCta}>
            <MicIcon size={15} color={C.violetDeep} strokeWidth={2.2} />
            <Text style={styles.heroCtaText}>Take the stage</Text>
          </View>
        </LinearGradient>
      </Pressable>

      <SectionLabel>Choose your arena</SectionLabel>
      <View style={styles.modeRow}>
        <Pressable style={({ pressed }) => [styles.modeCard, pressed && { opacity: 0.8 }]} onPress={() => onStart('question')}>
          <View style={[styles.modeIcon, { backgroundColor: C.coral + '22' }]}>
            <BoltIcon size={18} color={C.coral} />
          </View>
          <Text style={styles.modeTitle}>Impromptu</Text>
          <Text style={styles.modeDesc}>A question lands. Think fast, answer with structure.</Text>
        </Pressable>
        <Pressable style={({ pressed }) => [styles.modeCard, pressed && { opacity: 0.8 }]} onPress={() => onStart('topic')}>
          <View style={[styles.modeIcon, { backgroundColor: C.cyan + '22' }]}>
            <NoteIcon size={18} color={C.cyan} />
          </View>
          <Text style={styles.modeTitle}>Topic talk</Text>
          <Text style={styles.modeDesc}>Own a subject. Build a mini-talk with a clear arc.</Text>
        </Pressable>
      </View>

      <Pressable testID="start-drill" onPress={() => onStart('drill')} style={({ pressed }) => [styles.drillCard, pressed && { opacity: 0.85 }]}>
        <View style={styles.drillIcon}>
          <BoltIcon size={20} color={C.mint} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.drillTitle}>Articulate drill</Text>
          <Text style={styles.drillDesc}>A tangled thought. Sixty seconds. One precise sentence. The purest thought-to-words rep.</Text>
        </View>
        <Text style={styles.drillArrow}>→</Text>
      </Pressable>

      <SectionLabel>Thinking frameworks</SectionLabel>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 20 }}>
        {FRAMEWORKS.map((f, i) => {
          const colors = [C.violetBright, C.cyan, C.amber, C.mint];
          const col = colors[i % colors.length];
          return (
            <Pressable key={f.id} onPress={() => onStart('any', undefined, f.id)} style={({ pressed }) => [styles.fwCard, pressed && { opacity: 0.8 }]}>
              <Tag text={f.name} color={col} />
              <Text style={styles.fwTagline}>{f.tagline}</Text>
              <Text style={t.small}>{f.bestFor}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {recent.length > 0 && (
        <>
          <SectionLabel>Recent takes</SectionLabel>
          {recent.map((s) => (
            <Pressable key={s.id} onPress={() => onOpenSession(s)} style={({ pressed }) => [styles.recentRow, pressed && { opacity: 0.75 }]}>
              <View style={[styles.scoreBadge, { borderColor: scoreTone(s.score) }]}>
                <Text style={[styles.scoreBadgeText, { color: scoreTone(s.score) }]}>{s.score}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.recentTitle} numberOfLines={1}>{s.promptText}</Text>
                <Text style={t.small}>
                  {fmtDate(s.dateISO)} · {fmtClock(s.spokenSec)} · {s.frameworkName}
                </Text>
              </View>
            </Pressable>
          ))}
        </>
      )}
      <View style={{ height: 120 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20, paddingTop: 8 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, marginTop: 6 },
  wordmark: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  logoDot: {
    width: 30, height: 30, borderRadius: 10,
    backgroundColor: C.violet, alignItems: 'center', justifyContent: 'center',
  },
  logoText: { fontFamily: F.display, fontSize: 19, color: C.text, letterSpacing: 3 },
  streakChip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 11, paddingVertical: 6, borderRadius: 999,
    borderWidth: 1, borderColor: C.border, backgroundColor: C.surface,
  },
  streakText: { fontFamily: F.bodySemi, fontSize: 12, color: C.textFaint },
  mission: { fontFamily: F.body, fontSize: 13, color: C.textDim, marginBottom: 14, marginTop: -6 },
  drillCard: {
    flexDirection: 'row', alignItems: 'center', gap: 13, marginTop: 12,
    backgroundColor: C.surface, borderRadius: 20, borderWidth: 1,
    borderColor: C.mint + '55', padding: 16, ...shadow,
  },
  drillIcon: {
    width: 42, height: 42, borderRadius: 14, backgroundColor: C.mint + '1E',
    alignItems: 'center', justifyContent: 'center',
  },
  drillTitle: { fontFamily: F.displayMed, fontSize: 15.5, color: C.mint, marginBottom: 3 },
  drillDesc: { fontFamily: F.body, fontSize: 12, color: C.textDim, lineHeight: 17 },
  drillArrow: { fontFamily: F.display, fontSize: 20, color: C.mint },
  goalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  goalValue: { fontFamily: F.displayMed, fontSize: 14, color: C.text },
  hero: { borderRadius: 22, padding: 20 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  heroLabel: { fontFamily: F.bodySemi, fontSize: 11, color: 'rgba(255,255,255,0.75)', letterSpacing: 2 },
  shuffleBtn: {
    width: 30, height: 30, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center',
  },
  heroText: { fontFamily: F.display, fontSize: 21, color: '#FFF', lineHeight: 28, letterSpacing: -0.3 },
  heroHint: { fontFamily: F.body, fontSize: 12.5, color: 'rgba(255,255,255,0.78)', marginTop: 10, lineHeight: 18 },
  heroCta: {
    flexDirection: 'row', alignItems: 'center', gap: 7, alignSelf: 'flex-start',
    backgroundColor: '#FFF', borderRadius: 999, paddingHorizontal: 16, paddingVertical: 9, marginTop: 16,
  },
  heroCtaText: { fontFamily: F.displayMed, fontSize: 13.5, color: C.violetDeep },
  modeRow: { flexDirection: 'row', gap: 12 },
  modeCard: {
    flex: 1, backgroundColor: C.surface, borderRadius: 20, borderWidth: 1,
    borderColor: C.borderSoft, padding: 16, ...shadow,
  },
  modeIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  modeTitle: { fontFamily: F.displayMed, fontSize: 16, color: C.text, marginBottom: 5 },
  modeDesc: { fontFamily: F.body, fontSize: 12, color: C.textFaint, lineHeight: 17 },
  fwCard: {
    width: 190, backgroundColor: C.surface, borderRadius: 18, borderWidth: 1,
    borderColor: C.borderSoft, padding: 14, marginRight: 10, gap: 8,
  },
  fwTagline: { fontFamily: F.bodySemi, fontSize: 13, color: C.text, lineHeight: 18 },
  recentRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: C.surface, borderRadius: 16, borderWidth: 1, borderColor: C.borderSoft,
    padding: 12, marginBottom: 8,
  },
  scoreBadge: {
    width: 42, height: 42, borderRadius: 14, borderWidth: 1.5,
    alignItems: 'center', justifyContent: 'center', backgroundColor: C.surface2,
  },
  scoreBadgeText: { fontFamily: F.display, fontSize: 15 },
  recentTitle: { fontFamily: F.bodySemi, fontSize: 13, color: C.text, marginBottom: 3 },
});