import AsyncStorage from '@react-native-async-storage/async-storage';
import { PromptKind } from './data';
import { AudioAnalysis } from './analysis';

export interface Rubric {
  structure: number;
  clarity: number;
  confidence: number;
  delivery: number;
}

export interface Session {
  id: string;
  dateISO: string;
  promptId: string;
  promptText: string;
  promptKind: PromptKind;
  category: string;
  frameworkId: string;
  frameworkName: string;
  notes: Record<string, string>;
  targetSec: number;
  spokenSec: number;
  recorded: boolean;
  audioUri?: string;
  rubric: Rubric;
  fillers: number;
  score: number;
  analysis?: AudioAnalysis;
}

export interface Settings {
  dailyGoalMin: number;
  defaultTargetSec: number;
}

const SESSIONS_KEY = 'voxrep.sessions.v1';
const SETTINGS_KEY = 'voxrep.settings.v1';
const SEED_KEY = 'voxrep.seeded.v1';
const OPEN_DAYS_KEY = 'voxrep.opendays.v1';

export const DEFAULT_SETTINGS: Settings = { dailyGoalMin: 10, defaultTargetSec: 90 };

export function computeScore(rubric: Rubric, fillers: number): number {
  const avg = (rubric.structure + rubric.clarity + rubric.confidence + rubric.delivery) / 4;
  const penalty = Math.min(15, fillers * 1.5);
  return Math.max(0, Math.min(100, Math.round(avg * 10 - penalty)));
}

function daysAgo(n: number, hour: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, 12 + n * 3, 0, 0);
  return d.toISOString();
}

function seedSessions(): Session[] {
  const mk = (
    n: number,
    hour: number,
    promptId: string,
    promptText: string,
    promptKind: PromptKind,
    category: string,
    frameworkId: string,
    frameworkName: string,
    notes: Record<string, string>,
    targetSec: number,
    spokenSec: number,
    rubric: Rubric,
    fillers: number
  ): Session => ({
    id: `seed-${n}-${hour}`,
    dateISO: daysAgo(n, hour),
    promptId,
    promptText,
    promptKind,
    category,
    frameworkId,
    frameworkName,
    notes,
    targetSec,
    spokenSec,
    recorded: false,
    rubric,
    fillers,
    score: computeScore(rubric, fillers),
  });
  return [
    mk(1, 8, 'q8', 'Is social media a net positive for society?', 'question', 'Ideas', 'prep', 'PREP',
      { point: 'Net negative for teens, net positive for adults — the dose makes the poison.', reason: 'Comparison is the thief of joy, and feeds are comparison machines.', example: 'My own screen time: 4h/day felt informed, 45min/day felt connected.', point2: 'Design for connection, not consumption — that flips the sign.' },
      90, 96, { structure: 8, clarity: 7, confidence: 7, delivery: 6 }, 4),
    mk(2, 19, 't17', 'The habit that changed your life, explained so others can copy it.', 'topic', 'Growth', 'wwh', 'What · Why · How',
      { what: 'A 10-minute walk before opening any screen.', why: 'It puts a gap between waking and reacting.', how: 'Shoes by the door, phone in a drawer, walk before coffee.' },
      120, 118, { structure: 8, clarity: 8, confidence: 7, delivery: 7 }, 2),
    mk(3, 9, 'q1', 'Tell me about a time you disagreed with your manager. What did you do?', 'question', 'Work', 'star', 'STAR',
      { situation: 'Launch date moved up two weeks; QA window cut to nothing.', task: 'I owned release quality and had to push back without burning trust.', action: 'Built a risk table overnight, proposed a staged rollout instead of a delay.', result: 'Shipped on time to 10% of users; caught two critical bugs before full rollout.' },
      90, 104, { structure: 9, clarity: 7, confidence: 6, delivery: 6 }, 5),
    mk(4, 12, 'd3', 'I like working from home and I miss people and both are true.', 'drill', 'Clarity', 'drill', 'One-liner',
      { words: 'Working from home gives me focus, and the office gives me belonging — I need both, on different days.' },
      60, 41, { structure: 8, clarity: 8, confidence: 7, delivery: 7 }, 0),
    mk(5, 18, 't5', 'Attention is the scarcest resource of the decade. What should we do about it?', 'topic', 'Ideas', 'ppf', 'Past · Present · Future',
      { past: 'Information was scarce; attention was the default state.', present: 'Information is infinite; attention is auctioned to the loudest bidder.', future: 'Treat attention like a budget — schedule it, defend it, spend it on purpose.' },
      120, 111, { structure: 7, clarity: 7, confidence: 6, delivery: 6 }, 6),
    mk(7, 8, 'q17', 'Toast a colleague who is leaving the team.', 'question', 'Social', 'prep', 'PREP',
      { point: 'Sam made this team braver.', reason: 'They asked the questions everyone else swallowed.', example: 'The demo where they said "this will break" — and saved the launch.', point2: 'Go be brave somewhere new. We will miss it here.' },
      60, 58, { structure: 7, clarity: 8, confidence: 6, delivery: 7 }, 1),
    mk(9, 20, 't6', 'Explain compound interest so a ten-year-old never forgets it.', 'topic', 'Ideas', 'wwh', 'What · Why · How',
      { what: 'A snowball that rolls downhill and picks up more snow as it grows.', why: 'Small things done for a long time become enormous things.', how: 'One coin that doubles each week: week 10 beats a thousand coins saved once.' },
      90, 92, { structure: 6, clarity: 7, confidence: 5, delivery: 5 }, 7),
  ];
}

export async function loadSessions(): Promise<Session[]> {
  try {
    const seeded = await AsyncStorage.getItem(SEED_KEY);
    const raw = await AsyncStorage.getItem(SESSIONS_KEY);
    if (raw) return JSON.parse(raw) as Session[];
    if (!seeded) {
      const seeds = seedSessions();
      await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(seeds));
      await AsyncStorage.setItem(SEED_KEY, '1');
      return seeds;
    }
    return [];
  } catch {
    return [];
  }
}

export async function saveSessions(sessions: Session[]): Promise<void> {
  await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
}

export async function loadSettings(): Promise<Settings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {}
  return DEFAULT_SETTINGS;
}

export async function saveSettings(s: Settings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
}

export function dayKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

export async function recordOpenDay(): Promise<string[]> {
  const today = dayKey(new Date().toISOString());
  try {
    const raw = await AsyncStorage.getItem(OPEN_DAYS_KEY);
    const days: string[] = raw ? JSON.parse(raw) : [];
    if (!days.includes(today)) {
      days.push(today);
      await AsyncStorage.setItem(OPEN_DAYS_KEY, JSON.stringify(days.slice(-500)));
    }
    return days;
  } catch {
    return [today];
  }
}

// Streaks count real consecutive days the app was opened, never seeded demo data.
export function currentStreak(openDays: string[]): number {
  const days = new Set(openDays);
  let streak = 0;
  const cursor = new Date();
  if (!days.has(dayKey(cursor.toISOString()))) cursor.setDate(cursor.getDate() - 1);
  while (days.has(dayKey(cursor.toISOString()))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function todayMinutes(sessions: Session[]): number {
  const today = dayKey(new Date().toISOString());
  return Math.round(
    sessions.filter((s) => dayKey(s.dateISO) === today).reduce((a, s) => a + s.spokenSec, 0) / 60
  );
}

export function totalMinutes(sessions: Session[]): number {
  return Math.round(sessions.reduce((a, s) => a + s.spokenSec, 0) / 60);
}

export function avgScore(sessions: Session[]): number {
  if (sessions.length === 0) return 0;
  return Math.round(sessions.reduce((a, s) => a + s.score, 0) / sessions.length);
}

export function skillAverages(sessions: Session[]): Rubric {
  if (sessions.length === 0) return { structure: 0, clarity: 0, confidence: 0, delivery: 0 };
  const sum = sessions.reduce(
    (a, s) => ({
      structure: a.structure + s.rubric.structure,
      clarity: a.clarity + s.rubric.clarity,
      confidence: a.confidence + s.rubric.confidence,
      delivery: a.delivery + s.rubric.delivery,
    }),
    { structure: 0, clarity: 0, confidence: 0, delivery: 0 }
  );
  const n = sessions.length;
  return {
    structure: sum.structure / n,
    clarity: sum.clarity / n,
    confidence: sum.confidence / n,
    delivery: sum.delivery / n,
  };
}