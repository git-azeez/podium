import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, Text, View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { C, F, fmtClock, shadow, t } from '../theme';
import { Framework, Prompt } from '../data';
import { AudioAnalysis, MeterSample, analyzeAudio } from '../analysis';
import { FlowHeader, GhostButton, Tag, Waveform } from '../components/ui';
import { CheckIcon, MicIcon, PauseIcon, PlayIcon, StopIcon } from '../components/icons';

export interface SpeakResult {
  spokenSec: number;
  audioUri?: string;
  recorded: boolean;
  analysis?: AudioAnalysis | null;
}

interface Props {
  prompt: Prompt;
  framework: Framework;
  notes: Record<string, string>;
  targetSec: number;
  onBack: () => void;
  onClose: () => void;
  onFinish: (r: SpeakResult) => void;
}

type Phase = 'idle' | 'running' | 'paused';
type MicState = 'pending' | 'ready' | 'denied';

const RING = 168;
const RING_STROKE = 6;

export default function SpeakScreen({ prompt, framework, notes, targetSec, onBack, onClose, onFinish }: Props) {
  const recorder = useAudioRecorder({ ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true });
  const recState = useAudioRecorderState(recorder, 120);
  const [mic, setMic] = useState<MicState>('pending');
  const [timerOnly, setTimerOnly] = useState(false);
  const [phase, setPhase] = useState<Phase>('idle');
  const [elapsed, setElapsed] = useState(0);
  const [level, setLevel] = useState(0);
  const [finishing, setFinishing] = useState(false);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const meteringRef = useRef<number | undefined>(undefined);
  const samplesRef = useRef<MeterSample[]>([]);
  const elapsedRef = useRef(0);

  useEffect(() => {
    meteringRef.current = recState.metering;
  }, [recState.metering]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const perm = await requestRecordingPermissionsAsync();
        if (!perm.granted) {
          if (!cancelled) setMic('denied');
          return;
        }
        await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
        await recorder.prepareToRecordAsync();
        if (!cancelled) setMic('ready');
      } catch {
        if (!cancelled) setMic('denied');
      }
    })();
    return () => {
      cancelled = true;
      if (tickRef.current) clearInterval(tickRef.current);
      if (recorder.isRecording) {
        recorder.stop().catch(() => {});
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const useMic = mic === 'ready' && !timerOnly;

  useEffect(() => {
    if (phase !== 'running') {
      if (tickRef.current) clearInterval(tickRef.current);
      tickRef.current = null;
      return;
    }
    tickRef.current = setInterval(() => {
      const t = Math.round((elapsedRef.current + 0.1) * 10) / 10;
      elapsedRef.current = t;
      setElapsed(t);
      const m = meteringRef.current;
      if (typeof m === 'number' && m > -160) {
        if (useMic) samplesRef.current.push({ t, db: m });
        setLevel(Math.max(0.05, Math.min(1, (m + 55) / 50)));
      } else {
        const time = Date.now() / 1000;
        setLevel(0.4 + 0.3 * Math.abs(Math.sin(time * 2.1)) + Math.random() * 0.2);
      }
    }, 100);
    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
      tickRef.current = null;
    };
  }, [phase, useMic]);

  const start = async () => {
    if (useMic) {
      try {
        recorder.record();
      } catch {
        setTimerOnly(true);
      }
    }
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
    setPhase('running');
  };

  const pause = () => {
    if (useMic) {
      try {
        recorder.pause();
      } catch {}
    }
    setPhase('paused');
  };

  const resume = () => {
    if (useMic) {
      try {
        recorder.record();
      } catch {}
    }
    setPhase('running');
  };

  const finish = async () => {
    if (finishing || elapsed < 3) return;
    setFinishing(true);
    if (tickRef.current) clearInterval(tickRef.current);
    let uri: string | undefined;
    let recorded = false;
    if (useMic && recorder.isRecording) {
      try {
        await recorder.stop();
        uri = recorder.uri ?? undefined;
        recorded = !!uri;
      } catch {
        recorded = false;
      }
    } else if (useMic && phase === 'paused') {
      try {
        await recorder.stop();
        uri = recorder.uri ?? undefined;
        recorded = !!uri;
      } catch {}
    }
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const spokenSec = Math.round(elapsed);
    const analysis = recorded ? analyzeAudio(samplesRef.current, spokenSec) : null;
    onFinish({ spokenSec, audioUri: uri, recorded, analysis });
  };

  const frac = Math.min(1, elapsed / targetSec);
  const over = elapsed > targetSec;
  const r = (RING - RING_STROKE) / 2;
  const circ = 2 * Math.PI * r;
  const ringColor = over ? C.mint : phase === 'running' ? C.coral : C.violet;
  const notedSlots = framework.slots.filter((s) => (notes[s.key] ?? '').trim().length > 0);

  return (
    <View style={{ flex: 1 }}>
      <FlowHeader title="On stage" step="3 of 4 · Speak" onBack={phase === 'idle' ? onBack : undefined} onClose={onClose} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.promptCard}>
          <Text style={styles.promptText}>{prompt.text}</Text>
          {notedSlots.length > 0 && (
            <View style={styles.beats}>
              {notedSlots.map((s) => (
                <View key={s.key} style={styles.beat}>
                  <Text style={styles.beatLabel}>{s.label}</Text>
                  <Text style={styles.beatText} numberOfLines={2}>{notes[s.key]}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {mic === 'denied' && (
          <View style={styles.micBanner}>
            <Text style={[t.small, { color: C.amber }]}>
              Microphone unavailable — you can still practice with the timer. Your take will be saved without audio.
            </Text>
          </View>
        )}

        <View style={styles.stage}>
          <Waveform level={level} active={phase === 'running'} color={over ? C.mint : C.amber} />
          <View style={styles.ringWrap}>
            <Svg width={RING} height={RING} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
              <Circle cx={RING / 2} cy={RING / 2} r={r} stroke={C.borderSoft} strokeWidth={RING_STROKE} fill="none" />
              <Circle
                cx={RING / 2}
                cy={RING / 2}
                r={r}
                stroke={ringColor}
                strokeWidth={RING_STROKE}
                strokeLinecap="round"
                strokeDasharray={`${circ}`}
                strokeDashoffset={circ * (1 - frac)}
                fill="none"
              />
            </Svg>
            <Text style={styles.clock}>{fmtClock(elapsed)}</Text>
            <Text style={t.small}>target {fmtClock(targetSec)}</Text>
            {over && <Tag text="TARGET REACHED" color={C.mint} />}
          </View>

          {phase === 'idle' ? (
            <Pressable testID="speak-start" onPress={start} disabled={mic === 'pending'} style={({ pressed }) => [{ opacity: mic === 'pending' ? 0.5 : pressed ? 0.85 : 1 }]}>
              <LinearGradient
                colors={useMic ? [C.coral, C.magenta] : [C.violet, C.magenta]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.bigBtn, shadow]}
              >
                <MicIcon size={26} color="#FFF" strokeWidth={2} />
              </LinearGradient>
            </Pressable>
          ) : (
            <View style={styles.controlsRow}>
              <Pressable testID="speak-pause" onPress={phase === 'running' ? pause : resume} style={({ pressed }) => [styles.ctrlBtn, pressed && { opacity: 0.75 }]}>
                {phase === 'running' ? <PauseIcon size={22} color={C.text} /> : <PlayIcon size={22} color={C.text} />}
              </Pressable>
              <Pressable testID="speak-finish" onPress={finish} disabled={elapsed < 3 || finishing} style={({ pressed }) => [{ opacity: elapsed < 3 || finishing ? 0.4 : pressed ? 0.85 : 1 }]}>
                <LinearGradient colors={[C.coral, C.magenta]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.bigBtn, shadow]}>
                  <StopIcon size={24} color="#FFF" />
                </LinearGradient>
              </Pressable>
              <View style={[styles.ctrlBtn, { opacity: 0 }]}>
                <CheckIcon size={22} color={C.text} />
              </View>
            </View>
          )}

          <Text style={styles.stageHint}>
            {mic === 'pending'
              ? 'Warming up the microphone…'
              : phase === 'idle'
              ? useMic
                ? 'Tap to record. Breathe, then land your first point.'
                : 'Tap to start the timer. Speak out loud — the room is yours.'
              : phase === 'paused'
              ? 'Paused. Gather your next beat, then resume.'
              : over
              ? 'Over target — wrap toward your closing point.'
              : 'Speak to the beats above. One idea per breath.'}
          </Text>

          {phase === 'idle' && mic === 'ready' && (
            <GhostButton
              label={timerOnly ? 'Use the microphone instead' : 'Practice without recording'}
              onPress={() => setTimerOnly((v) => !v)}
              style={{ marginTop: 14 }}
            />
          )}
          {phase !== 'idle' && (
            <Text style={[t.small, { marginTop: 12 }]}>
              {useMic ? 'Recording · audio stays on this device' : 'Timer practice · no audio recorded'}
            </Text>
          )}
        </View>
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20, paddingBottom: 20 },
  promptCard: {
    backgroundColor: C.surface, borderRadius: 18, borderWidth: 1,
    borderColor: C.borderSoft, padding: 16,
  },
  promptText: { fontFamily: F.displayMed, fontSize: 16, color: C.text, lineHeight: 22 },
  beats: { marginTop: 12, gap: 8 },
  beat: {
    backgroundColor: C.surface2, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 7,
    borderLeftWidth: 3, borderLeftColor: C.violet,
  },
  beatLabel: { fontFamily: F.bodySemi, fontSize: 10, color: C.violetBright, letterSpacing: 1, marginBottom: 2 },
  beatText: { fontFamily: F.body, fontSize: 12.5, color: C.textDim, lineHeight: 17 },
  micBanner: {
    backgroundColor: C.amber + '14', borderWidth: 1, borderColor: C.amber + '44',
    borderRadius: 12, padding: 12, marginTop: 12,
  },
  stage: { alignItems: 'center', marginTop: 26 },
  ringWrap: {
    width: RING, height: RING, alignItems: 'center', justifyContent: 'center',
    marginVertical: 22, gap: 3,
  },
  clock: { fontFamily: F.display, fontSize: 42, color: C.text, letterSpacing: -1 },
  bigBtn: {
    width: 84, height: 84, borderRadius: 42,
    alignItems: 'center', justifyContent: 'center',
  },
  controlsRow: { flexDirection: 'row', alignItems: 'center', gap: 22 },
  ctrlBtn: {
    width: 54, height: 54, borderRadius: 27,
    backgroundColor: C.surface2, borderWidth: 1, borderColor: C.border,
    alignItems: 'center', justifyContent: 'center',
  },
  stageHint: {
    fontFamily: F.body, fontSize: 13, color: C.textDim, textAlign: 'center',
    marginTop: 18, lineHeight: 19, paddingHorizontal: 20,
  },
});