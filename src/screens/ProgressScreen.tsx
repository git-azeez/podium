import React, { useMemo } from 'react';
import { ScrollView, Text, View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Circle, Line, Text as SvgText, Defs, LinearGradient as SvgGrad, Stop } from 'react-native-svg';
import { C, F, fmtDate, scoreTone, shadow, skillColors, t } from '../theme';
import { CATEGORIES } from '../data';
import { Session, Settings, avgScore, currentStreak, skillAverages, totalMinutes } from '../store';
import { Card, Chip, ProgressBar, SectionLabel, SkillBar, Stepper } from '../components/ui';
import { FlameIcon } from '../components/icons';

interface Props {
  sessions: Session[];
  settings: Settings;
  onSettings: (s: Settings) => void;
}

const CHART_W = 320;
const CHART_H = 130;

function TrendChart({ sessions }: { sessions: Session[] }) {
  const data = useMemo(() => [...sessions].sort((a, b) => a.dateISO.localeCompare(b.dateISO)).slice(-8), [sessions]);
  if (data.length < 2) {
    return (
      <Card>
        <Text style={[t.small, { textAlign: 'center', paddingVertical: 20 }]}>
          Log at least two takes and your score arc appears here.
        </Text>
      </Card>
    );
  }
  const padX = 26;
  const padY = 18;
  const xs = data.map((_, i) => padX + (i * (CHART_W - padX * 2)) / (data.length - 1));
  const ys = data.map((s) => CHART_H - padY - (s.score / 100) * (CHART_H - padY * 2));
  const line = xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${ys[i].toFixed(1)}`).join(' ');
  const area = `${line} L${xs[xs.length - 1].toFixed(1)},${CHART_H - 6} L${xs[0].toFixed(1)},${CHART_H - 6} Z`;
  return (
    <Card style={{ padding: 12 }}>
      <Svg width="100%" viewBox={`0 0 ${CHART_W} ${CHART_H}`}>
        <Defs>
          <SvgGrad id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={C.violet} stopOpacity="0.45" />
            <Stop offset="1" stopColor={C.violet} stopOpacity="0.02" />
          </SvgGrad>
          <SvgGrad id="trendLine" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={C.cyan} />
            <Stop offset="1" stopColor={C.magenta} />
          </SvgGrad>
        </Defs>
        {[25, 50, 75].map((g) => {
          const y = CHART_H - padY - (g / 100) * (CHART_H - padY * 2);
          return <Line key={g} x1={padX} y1={y} x2={CHART_W - padX} y2={y} stroke={C.borderSoft} strokeWidth={1} strokeDasharray="3 5" />;
        })}
        <Path d={area} fill="url(#trendFill)" />
        <Path d={line} stroke="url(#trendLine)" strokeWidth={2.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {data.map((s, i) => (
          <React.Fragment key={s.id}>
            <Circle cx={xs[i]} cy={ys[i]} r={4} fill={scoreTone(s.score)} stroke={C.bg} strokeWidth={1.5} />
            <SvgText x={xs[i]} y={ys[i] - 9} fontSize={9} fill={C.textDim} textAnchor="middle" fontFamily={F.bodySemi}>
              {s.score}
            </SvgText>
            <SvgText x={xs[i]} y={CHART_H - 2} fontSize={7.5} fill={C.textFaint} textAnchor="middle">
              {fmtDate(s.dateISO)}
            </SvgText>
          </React.Fragment>
        ))}
      </Svg>
    </Card>
  );
}

export default function ProgressScreen({ sessions, settings, onSettings }: Props) {
  const streak = currentStreak(sessions);
  const totalMin = totalMinutes(sessions);
  const avg = avgScore(sessions);
  const best = sessions.reduce((m, s) => Math.max(m, s.score), 0);
  const skills = skillAverages(sessions);
  const catCounts = CATEGORIES.map((c) => ({ c, n: sessions.filter((s) => s.category === c).length })).filter((x) => x.n > 0);
  const maxCat = catCounts.reduce((m, x) => Math.max(m, x.n), 1);
  const catColors = [C.violetBright, C.cyan, C.amber, C.coral, C.mint, C.magenta];

  return (
    <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      <Text style={[t.hero, { marginTop: 10 }]}>The arc</Text>
      <Text style={[t.body, { marginBottom: 16 }]}>Speaking is a muscle. Here is the training log.</Text>

      <LinearGradient colors={[C.violetDeep, C.violet]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.streakCard, shadow]}>
        <View style={styles.streakIcon}>
          <FlameIcon size={26} color={C.amber} strokeWidth={2} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.streakNum}>
            {streak} day{streak === 1 ? '' : 's'}
          </Text>
          <Text style={styles.streakSub}>
            {streak === 0
              ? 'The stage is cold. One take lights it up.'
              : streak < 3
              ? 'Momentum is building. Keep the stage warm.'
              : 'A real streak. Your voice is getting reps.'}
          </Text>
        </View>
      </LinearGradient>

      <View style={styles.statGrid}>
        <Card style={styles.statCard}>
          <Text style={styles.statNum}>{totalMin}</Text>
          <Text style={t.small}>minutes on stage</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statNum}>{sessions.length}</Text>
          <Text style={t.small}>takes logged</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={[styles.statNum, { color: scoreTone(avg) }]}>{avg}</Text>
          <Text style={t.small}>average score</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={[styles.statNum, { color: scoreTone(best) }]}>{best}</Text>
          <Text style={t.small}>personal best</Text>
        </Card>
      </View>

      <SectionLabel>Score trajectory</SectionLabel>
      <TrendChart sessions={sessions} />

      <SectionLabel>Pillar averages</SectionLabel>
      <Card>
        <SkillBar label="Structure" value={skills.structure} color={skillColors.structure} />
        <SkillBar label="Clarity" value={skills.clarity} color={skillColors.clarity} />
        <SkillBar label="Confidence" value={skills.confidence} color={skillColors.confidence} />
        <SkillBar label="Delivery" value={skills.delivery} color={skillColors.delivery} />
        <Text style={[t.small, { marginTop: 2 }]}>
          Lowest pillar first: that is where your next rep pays the most.
        </Text>
      </Card>

      {catCounts.length > 0 && (
        <>
          <SectionLabel>Arena mix</SectionLabel>
          <Card>
            {catCounts.map((x, i) => (
              <View key={x.c} style={{ marginBottom: 10 }}>
                <View style={styles.catRow}>
                  <Text style={styles.catLabel}>{x.c}</Text>
                  <Text style={t.small}>{x.n} take{x.n === 1 ? '' : 's'}</Text>
                </View>
                <ProgressBar frac={x.n / maxCat} color={catColors[i % catColors.length]} height={6} />
              </View>
            ))}
          </Card>
        </>
      )}

      <SectionLabel>Training plan</SectionLabel>
      <Card style={{ gap: 16 }}>
        <View style={styles.settingRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.settingLabel}>Daily goal</Text>
            <Text style={t.small}>Minutes of speaking per day.</Text>
          </View>
          <Stepper
            value={settings.dailyGoalMin}
            onChange={(v) => onSettings({ ...settings, dailyGoalMin: v })}
            min={5}
            max={60}
            step={5}
            suffix="min"
          />
        </View>
        <View>
          <Text style={[styles.settingLabel, { marginBottom: 8 }]}>Default target length</Text>
          <View style={{ flexDirection: 'row' }}>
            {[60, 90, 120, 180].map((d) => (
              <Chip
                key={d}
                label={`${d / 60} min`}
                active={settings.defaultTargetSec === d}
                color={C.amber}
                onPress={() => onSettings({ ...settings, defaultTargetSec: d })}
              />
            ))}
          </View>
        </View>
      </Card>
      <View style={{ height: 120 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20, paddingTop: 8 },
  streakCard: {
    flexDirection: 'row', alignItems: 'center', gap: 15,
    borderRadius: 22, padding: 18, marginBottom: 14,
  },
  streakIcon: {
    width: 52, height: 52, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center',
  },
  streakNum: { fontFamily: F.display, fontSize: 26, color: '#FFF' },
  streakSub: { fontFamily: F.body, fontSize: 12.5, color: 'rgba(255,255,255,0.8)', marginTop: 2, lineHeight: 17 },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statCard: { width: '48%', flexGrow: 1, padding: 14, gap: 3 },
  statNum: { fontFamily: F.display, fontSize: 26, color: C.text },
  catRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  catLabel: { fontFamily: F.bodySemi, fontSize: 12.5, color: C.text },
  settingRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingLabel: { fontFamily: F.displayMed, fontSize: 14, color: C.text, marginBottom: 2 },
});