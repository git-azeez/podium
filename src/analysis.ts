export interface MeterSample {
  t: number;
  db: number;
}

export type CueTone = 'good' | 'warn' | 'fix';

export interface AudioCue {
  tone: CueTone;
  text: string;
}

export interface AudioAnalysis {
  voicedSec: number;
  silenceSec: number;
  voicedPct: number;
  pauseCount: number;
  longestPauseSec: number;
  avgDb: number;
  peakDb: number;
  variationDb: number;
  cues: AudioCue[];
}

const VOICED_DB = -45;
const PAUSE_SEC = 1.2;

const round1 = (n: number) => Math.round(n * 10) / 10;

export function analyzeAudio(samples: MeterSample[], spokenSec: number): AudioAnalysis | null {
  const real = samples.filter((s) => Number.isFinite(s.db) && s.db > -160);
  if (real.length < 20 || spokenSec < 3) return null;

  const span = real[real.length - 1].t - real[0].t;
  const dt = Math.min(0.5, Math.max(0.05, span / (real.length - 1)));

  const voiced = real.filter((s) => s.db > VOICED_DB);
  if (voiced.length < 5) return null;

  const voicedSec = round1(voiced.length * dt);
  const silenceSec = round1(Math.max(0, spokenSec - voicedSec));
  const voicedPct = Math.max(0, Math.min(100, Math.round((voicedSec / spokenSec) * 100)));

  let pauseCount = 0;
  let longestPauseSec = 0;
  let runStart: number | null = null;
  let seenVoice = false;
  for (const s of real) {
    if (s.db > VOICED_DB) {
      if (runStart !== null) {
        const len = s.t - runStart;
        if (len >= PAUSE_SEC) {
          pauseCount += 1;
          longestPauseSec = Math.max(longestPauseSec, len);
        }
        runStart = null;
      }
      seenVoice = true;
    } else if (seenVoice && runStart === null) {
      runStart = s.t;
    }
  }
  longestPauseSec = round1(longestPauseSec);

  const avgDb = round1(voiced.reduce((a, s) => a + s.db, 0) / voiced.length);
  const peakDb = round1(Math.max(...voiced.map((s) => s.db)));
  const variance = voiced.reduce((a, s) => a + (s.db - avgDb) ** 2, 0) / voiced.length;
  const variationDb = round1(Math.sqrt(variance));

  const cues: AudioCue[] = [];
  if (pauseCount >= 3 || longestPauseSec >= 2.5) {
    cues.push({
      tone: 'fix',
      text: `${pauseCount} long pause${pauseCount === 1 ? '' : 's'} (longest ${longestPauseSec}s). Pause between beats, not inside a sentence — mid-sentence silence reads as searching for the word.`,
    });
  }
  if (voicedPct < 55) {
    cues.push({
      tone: 'fix',
      text: `Only ${voicedPct}% of the take was voiced. Tighten the gaps between beats — aim for 70%+ speaking time.`,
    });
  }
  if (peakDb > -3) {
    cues.push({
      tone: 'warn',
      text: `Peaks hit ${peakDb} dB — you are right on top of the mic. Back off a hand-width so the loud words do not clip.`,
    });
  } else if (avgDb < -38) {
    cues.push({
      tone: 'warn',
      text: `Average level ${avgDb} dB is quiet. Project from the diaphragm or move closer — quiet reads as unsure.`,
    });
  }
  if (variationDb > 7) {
    cues.push({
      tone: 'warn',
      text: `Volume swung ±${variationDb} dB. Anchor your loudness to your first sentence so the close does not fade.`,
    });
  }
  if (cues.length === 0) {
    cues.push({
      tone: 'good',
      text: `Steady level (±${variationDb} dB) with no dead air over ${PAUSE_SEC}s — the delivery signal looks clean. Keep this shape.`,
    });
  } else if (pauseCount === 0 && voicedPct >= 70) {
    cues.push({
      tone: 'good',
      text: `Continuous flow — ${voicedPct}% voiced time with no long dead air.`,
    });
  }

  return { voicedSec, silenceSec, voicedPct, pauseCount, longestPauseSec, avgDb, peakDb, variationDb, cues };
}