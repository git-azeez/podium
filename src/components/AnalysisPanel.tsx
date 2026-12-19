import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { C, F, t } from '../theme';
import { AudioAnalysis, CueTone } from '../analysis';
import { Card } from './ui';

const TONE_COLOR: Record<CueTone, string> = { good: C.mint, warn: C.amber, fix: C.coral };

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function AnalysisPanel({ analysis }: { analysis: AudioAnalysis }) {
  return (
    <Card testID="audio-analysis">
      <View style={styles.statGrid}>
        <Stat label="Voiced time" value={`${analysis.voicedPct}%`} />
        <Stat label="Long pauses" value={`${analysis.pauseCount}`} />
        <Stat label="Longest pause" value={`${analysis.longestPauseSec}s`} />
        <Stat label="Volume swing" value={`±${analysis.variationDb} dB`} />
      </View>
      <Text style={[t.small, { marginTop: 2, marginBottom: 10 }]}>
        Measured from your mic level while you spoke — {analysis.voicedSec}s voiced, {analysis.silenceSec}s silent, avg {analysis.avgDb} dB.
      </Text>
      {analysis.cues.map((c, i) => (
        <View key={i} style={styles.cueRow}>
          <View style={[styles.cueDot, { backgroundColor: TONE_COLOR[c.tone] }]} />
          <Text style={styles.cueText}>{c.text}</Text>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10 },
  stat: { width: '50%', paddingVertical: 6 },
  statValue: { fontFamily: F.display, fontSize: 19, color: C.text },
  statLabel: { fontFamily: F.bodySemi, fontSize: 10, color: C.textFaint, letterSpacing: 0.8, marginTop: 1 },
  cueRow: { flexDirection: 'row', gap: 9, marginBottom: 8, alignItems: 'flex-start' },
  cueDot: { width: 7, height: 7, borderRadius: 4, marginTop: 5 },
  cueText: { flex: 1, fontFamily: F.body, fontSize: 12.5, color: C.textDim, lineHeight: 18 },
});