import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Inter_400Regular,
  Inter_600SemiBold,
  useFonts,
} from '@expo-google-fonts/inter';
import {
  SpaceGrotesk_500Medium,
  SpaceGrotesk_700Bold,
} from '@expo-google-fonts/space-grotesk';
import { C, F, scoreTone, t } from './src/theme';
import { Prompt, PromptKind, frameworkById, randomPrompt } from './src/data';
import {
  Rubric,
  Session,
  Settings,
  DEFAULT_SETTINGS,
  computeScore,
  currentStreak,
  loadSessions,
  loadSettings,
  recordOpenDay,
  saveSessions,
  saveSettings,
} from './src/store';
import { AudioAnalysis } from './src/analysis';
import { injectWebScrollbar } from './src/components/ui';
import { ChartIcon, HomeIcon, MicIcon, StackIcon } from './src/components/icons';
import SessionDetail from './src/components/SessionDetail';
import HomeScreen from './src/screens/HomeScreen';
import SetupScreen, { SetupConfig } from './src/screens/SetupScreen';
import PrepScreen from './src/screens/PrepScreen';
import SpeakScreen, { SpeakResult } from './src/screens/SpeakScreen';
import DrillScreen, { DrillResult } from './src/screens/DrillScreen';
import ReviewScreen from './src/screens/ReviewScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import ProgressScreen from './src/screens/ProgressScreen';

type Tab = 'home' | 'progress' | 'history';

type Flow =
  | { stage: 'setup'; mode: PromptKind | 'any'; prompt?: Prompt; frameworkId?: string }
  | { stage: 'drill'; prompt: Prompt }
  | { stage: 'prep'; prompt: Prompt; frameworkId: string; targetSec: number }
  | { stage: 'speak'; prompt: Prompt; frameworkId: string; targetSec: number; notes: Record<string, string> }
  | {
      stage: 'review';
      prompt: Prompt;
      frameworkId: string;
      targetSec: number;
      notes: Record<string, string>;
      spokenSec: number;
      audioUri?: string;
      recorded: boolean;
      analysis?: AudioAnalysis | null;
    };

interface Toast {
  id: number;
  msg: string;
  color: string;
  actionLabel?: string;
  onAction?: () => void;
}

function FadeIn({ children, k }: { children: React.ReactNode; k: string }) {
  const [op] = useState(() => new Animated.Value(0));
  useEffect(() => {
    op.setValue(0);
    Animated.timing(op, { toValue: 1, duration: 240, useNativeDriver: true }).start();
  }, [k, op]);
  return <Animated.View style={{ flex: 1, opacity: op }}>{children}</Animated.View>;
}

function Shell() {
  const insets = useSafeAreaInsets();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [openDays, setOpenDays] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>('home');
  const [flow, setFlow] = useState<Flow | null>(null);
  const [detail, setDetail] = useState<Session | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sessionsRef = useRef<Session[]>([]);

  useEffect(() => {
    sessionsRef.current = sessions;
  }, [sessions]);

  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
  }, []);

  useEffect(() => {
    injectWebScrollbar();
    (async () => {
      const [s, cfg, days] = await Promise.all([loadSessions(), loadSettings(), recordOpenDay()]);
      setSessions(s);
      setSettings(cfg);
      setOpenDays(days);
      setReady(true);
    })();
  }, []);

  const showToast = useCallback((msg: string, color: string, actionLabel?: string, onAction?: () => void) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    const id = Date.now();
    setToast({ id, msg, color, actionLabel, onAction });
    toastTimer.current = setTimeout(() => setToast((cur) => (cur?.id === id ? null : cur)), 4500);
  }, []);

  const persist = (next: Session[]) => {
    setSessions(next);
    saveSessions(next);
  };

  const startFlow = (mode: PromptKind | 'any', prompt?: Prompt, frameworkId?: string) => {
    if (mode === 'drill') {
      setFlow({ stage: 'drill', prompt: prompt ?? randomPrompt('drill') });
      return;
    }
    setFlow({ stage: 'setup', mode, prompt, frameworkId });
  };

  const handleSave = (rubric: Rubric, fillers: number) => {
    if (!flow || flow.stage !== 'review') return;
    const fw = frameworkById(flow.frameworkId);
    const session: Session = {
      id: `s-${Date.now()}`,
      dateISO: new Date().toISOString(),
      promptId: flow.prompt.id,
      promptText: flow.prompt.text,
      promptKind: flow.prompt.kind,
      category: flow.prompt.category,
      frameworkId: fw.id,
      frameworkName: fw.name,
      notes: flow.notes,
      targetSec: flow.targetSec,
      spokenSec: flow.spokenSec,
      recorded: flow.recorded,
      audioUri: flow.audioUri,
      rubric,
      fillers,
      score: computeScore(rubric, fillers),
      analysis: flow.analysis ?? undefined,
    };
    persist([session, ...sessionsRef.current]);
    setFlow(null);
    setTab('home');
    showToast(`Take logged — score ${session.score}`, scoreTone(session.score));
  };

  const handleDelete = (id: string) => {
    const cur = sessionsRef.current;
    const idx = cur.findIndex((s) => s.id === id);
    if (idx < 0) return;
    const removed = cur[idx];
    persist(cur.filter((s) => s.id !== id));
    if (detail?.id === id) setDetail(null);
    showToast('Take deleted', C.coral, 'Undo', () => {
      const now = sessionsRef.current;
      const next = [...now];
      next.splice(Math.min(idx, next.length), 0, removed);
      persist(next);
      showToast('Take restored', C.mint);
    });
  };

  const handleUpdate = (s: Session) => {
    persist(sessionsRef.current.map((x) => (x.id === s.id ? s : x)));
    setDetail(s);
    showToast('Take re-scored', C.violetBright);
  };

  const updateSettings = (s: Settings) => {
    setSettings(s);
    saveSettings(s);
  };

  if (!ready) {
    return (
      <View style={styles.splash}>
        <View style={styles.splashLogo}>
          <MicIcon size={26} color="#FFF" strokeWidth={2.2} />
        </View>
        <Text style={styles.splashText}>VOXREP</Text>
      </View>
    );
  }

  const renderFlow = () => {
    if (!flow) return null;
    switch (flow.stage) {
      case 'setup':
        return (
          <SetupScreen
            mode={flow.mode}
            initialPrompt={flow.prompt}
            initialFrameworkId={flow.frameworkId}
            defaultTargetSec={settings.defaultTargetSec}
            onBack={() => setFlow(null)}
            onClose={() => setFlow(null)}
            onNext={(cfg: SetupConfig) =>
              setFlow({ stage: 'prep', prompt: cfg.prompt, frameworkId: cfg.frameworkId, targetSec: cfg.targetSec })
            }
          />
        );
      case 'drill':
        return (
          <DrillScreen
            key={flow.prompt.id}
            prompt={flow.prompt}
            onClose={() => setFlow(null)}
            onShuffle={() => setFlow({ stage: 'drill', prompt: randomPrompt('drill', undefined, flow.prompt.id) })}
            onLock={(r: DrillResult) =>
              setFlow({
                stage: 'review',
                prompt: flow.prompt,
                frameworkId: 'drill',
                targetSec: 60,
                notes: { words: r.words },
                spokenSec: r.secUsed,
                recorded: false,
              })
            }
          />
        );
      case 'prep':
        return (
          <PrepScreen
            prompt={flow.prompt}
            framework={frameworkById(flow.frameworkId)}
            targetSec={flow.targetSec}
            onBack={() => setFlow({ stage: 'setup', mode: flow.prompt.kind, prompt: flow.prompt, frameworkId: flow.frameworkId })}
            onClose={() => setFlow(null)}
            onStart={(notes) => setFlow({ ...flow, stage: 'speak', notes })}
          />
        );
      case 'speak':
        return (
          <SpeakScreen
            prompt={flow.prompt}
            framework={frameworkById(flow.frameworkId)}
            notes={flow.notes}
            targetSec={flow.targetSec}
            onBack={() => setFlow({ stage: 'prep', prompt: flow.prompt, frameworkId: flow.frameworkId, targetSec: flow.targetSec })}
            onClose={() => setFlow(null)}
            onFinish={(r: SpeakResult) => setFlow({ ...flow, stage: 'review', ...r })}
          />
        );
      case 'review':
        return (
          <ReviewScreen
            draft={{
              prompt: flow.prompt,
              framework: frameworkById(flow.frameworkId),
              notes: flow.notes,
              targetSec: flow.targetSec,
              spokenSec: flow.spokenSec,
              audioUri: flow.audioUri,
              recorded: flow.recorded,
              analysis: flow.analysis ?? undefined,
            }}
            onClose={() => setFlow(null)}
            onSave={handleSave}
          />
        );
    }
  };

  const barPad = Math.max(insets.bottom, 10);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style="light" />
      <View style={{ flex: 1, paddingTop: insets.top }}>
        {flow ? (
          <FadeIn k={flow.stage}>{renderFlow()}</FadeIn>
        ) : (
          <FadeIn k={tab}>
            {tab === 'home' && (
              <HomeScreen sessions={sessions} settings={settings} streak={currentStreak(openDays)} onStart={startFlow} onOpenSession={setDetail} />
            )}
            {tab === 'progress' && <ProgressScreen sessions={sessions} settings={settings} streak={currentStreak(openDays)} onSettings={updateSettings} />}
            {tab === 'history' && <HistoryScreen sessions={sessions} onDelete={handleDelete} onOpen={setDetail} />}
          </FadeIn>
        )}
      </View>

      {toast && (
        <View style={[styles.toast, { bottom: flow ? 24 : 150 + barPad, borderColor: toast.color + '66' }]}>
          <View style={[styles.toastDot, { backgroundColor: toast.color }]} />
          <Text style={styles.toastText}>{toast.msg}</Text>
          {toast.actionLabel && (
            <Pressable
              onPress={() => {
                setToast(null);
                toast.onAction?.();
              }}
              hitSlop={8}
            >
              <Text style={[styles.toastAction, { color: toast.color }]}>{toast.actionLabel}</Text>
            </Pressable>
          )}
        </View>
      )}

      {!flow && (
        <>
          <View style={[styles.fabFloat, { bottom: barPad + 74 }]}>
            <Pressable onPress={() => startFlow('any')} style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.95 : 1 }] }]}>
              <LinearGradient colors={[C.coral, C.magenta]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.fab}>
                <MicIcon size={26} color="#FFF" strokeWidth={2.2} />
              </LinearGradient>
            </Pressable>
          </View>
          <View style={[styles.tabBar, { paddingBottom: barPad }]}>
            <TabButton testID="tab-home" label="Stage" active={tab === 'home'} onPress={() => setTab('home')} icon={<HomeIcon size={21} color={tab === 'home' ? C.violetBright : C.textFaint} />} />
            <TabButton testID="tab-progress" label="Arc" active={tab === 'progress'} onPress={() => setTab('progress')} icon={<ChartIcon size={21} color={tab === 'progress' ? C.violetBright : C.textFaint} />} />
            <TabButton testID="tab-history" label="Takes" active={tab === 'history'} onPress={() => setTab('history')} icon={<StackIcon size={21} color={tab === 'history' ? C.violetBright : C.textFaint} />} />
          </View>
        </>
      )}

      <SessionDetail
        key={detail ? `${detail.id}:${detail.score}` : 'none'}
        session={detail}
        onClose={() => setDetail(null)}
        onUpdate={handleUpdate}
      />
    </View>
  );
}

function TabButton({ label, active, onPress, icon, testID }: { label: string; active: boolean; onPress: () => void; icon: React.ReactNode; testID: string }) {
  return (
    <Pressable testID={testID} onPress={onPress} style={({ pressed }) => [styles.tabBtn, pressed && { opacity: 0.7 }]}>
      {icon}
      <Text style={[styles.tabLabel, active && { color: C.violetBright }]}>{label}</Text>
    </Pressable>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_700Bold,
  });

  if (!fontsLoaded) {
    return <View style={{ flex: 1, backgroundColor: C.bg }} />;
  }

  return (
    <SafeAreaProvider>
      <View style={styles.outer}>
        <View style={styles.phone}>
          <Shell />
        </View>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  outer: { flex: 1, backgroundColor: C.bgDeep, alignItems: 'center' },
  phone: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 480 : undefined,
    backgroundColor: C.bg,
    overflow: 'hidden',
    ...Platform.select({
      web: { borderLeftWidth: 1, borderRightWidth: 1, borderColor: C.borderSoft },
      default: {},
    }),
  },
  splash: { flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', gap: 14 },
  splashLogo: {
    width: 62, height: 62, borderRadius: 20, backgroundColor: C.violet,
    alignItems: 'center', justifyContent: 'center',
  },
  splashText: { fontFamily: F.display, fontSize: 20, color: C.text, letterSpacing: 4 },
  tabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    borderTopWidth: 1,
    borderTopColor: C.borderSoft,
    paddingTop: 8,
    paddingHorizontal: 8,
  },
  tabBtn: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 4 },
  tabLabel: { fontFamily: F.bodySemi, fontSize: 10, color: C.textFaint, letterSpacing: 0.5 },
  fabFloat: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  fab: {
    width: 62, height: 62, borderRadius: 31,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 4, borderColor: C.bg,
    shadowColor: C.magenta, shadowOpacity: 0.45, shadowRadius: 14, shadowOffset: { width: 0, height: 4 },
    elevation: 12,
  },
  toast: {
    position: 'absolute', left: 20, right: 20,
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: C.overlay, borderRadius: 14, borderWidth: 1,
    paddingHorizontal: 14, paddingVertical: 12,
    shadowColor: '#05020F', shadowOpacity: 0.5, shadowRadius: 16, shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  toastDot: { width: 8, height: 8, borderRadius: 4 },
  toastText: { flex: 1, fontFamily: F.bodySemi, fontSize: 13, color: C.text },
  toastAction: { fontFamily: F.displayMed, fontSize: 13, letterSpacing: 0.5 },
});