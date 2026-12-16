import {
  Rubric,
  Session,
  avgScore,
  computeScore,
  currentStreak,
  dayKey,
  skillAverages,
  todayMinutes,
  totalMinutes,
} from '../src/store';
import { FRAMEWORKS, ONE_LINER, frameworkById, phrasesFor, promptById, randomPrompt } from '../src/data';
import { C, fmtClock, scoreTone } from '../src/theme';
import { EXAMPLES, exampleFor } from '../src/examples';

const BASE_RUBRIC: Rubric = { structure: 7, clarity: 7, confidence: 7, delivery: 7 };

function mk(over: Partial<Session> = {}): Session {
  return {
    id: 'x',
    dateISO: new Date().toISOString(),
    promptId: 'q1',
    promptText: 'prompt',
    promptKind: 'question',
    category: 'Work',
    frameworkId: 'prep',
    frameworkName: 'PREP',
    notes: {},
    targetSec: 90,
    spokenSec: 60,
    recorded: false,
    rubric: { ...BASE_RUBRIC },
    fillers: 0,
    score: 70,
    ...over,
  };
}

function daysAgoISO(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(12, 0, 0, 0);
  return d.toISOString();
}

describe('computeScore', () => {
  it('maps a perfect rubric with no fillers to 100', () => {
    expect(computeScore({ structure: 10, clarity: 10, confidence: 10, delivery: 10 }, 0)).toBe(100);
  });

  it('maps a mid rubric to its average × 10', () => {
    expect(computeScore({ structure: 5, clarity: 5, confidence: 5, delivery: 5 }, 0)).toBe(50);
  });

  it('subtracts 1.5 points per filler word', () => {
    expect(computeScore({ structure: 8, clarity: 8, confidence: 8, delivery: 8 }, 4)).toBe(74);
  });

  it('caps the filler penalty at 15 points', () => {
    expect(computeScore({ structure: 8, clarity: 8, confidence: 8, delivery: 8 }, 20)).toBe(65);
    expect(computeScore({ structure: 8, clarity: 8, confidence: 8, delivery: 8 }, 60)).toBe(65);
  });

  it('never goes below 0', () => {
    expect(computeScore({ structure: 0, clarity: 0, confidence: 0, delivery: 0 }, 60)).toBe(0);
    expect(computeScore({ structure: 1, clarity: 1, confidence: 1, delivery: 1 }, 30)).toBe(0);
  });

  it('rounds half-up and supports half-point rubric values', () => {
    expect(computeScore({ structure: 7, clarity: 7, confidence: 7, delivery: 8 }, 0)).toBe(73);
    expect(computeScore({ structure: 7.5, clarity: 7.5, confidence: 7.5, delivery: 7.5 }, 0)).toBe(75);
  });
});

describe('streaks and minutes', () => {
  it('counts consecutive days ending today', () => {
    const sessions = [mk({ dateISO: daysAgoISO(0) }), mk({ dateISO: daysAgoISO(1) }), mk({ dateISO: daysAgoISO(2) })];
    expect(currentStreak(sessions)).toBe(3);
  });

  it('survives a missing today by starting from yesterday', () => {
    const sessions = [mk({ dateISO: daysAgoISO(1) }), mk({ dateISO: daysAgoISO(2) })];
    expect(currentStreak(sessions)).toBe(2);
  });

  it('stops at a gap', () => {
    const sessions = [mk({ dateISO: daysAgoISO(0) }), mk({ dateISO: daysAgoISO(1) }), mk({ dateISO: daysAgoISO(3) })];
    expect(currentStreak(sessions)).toBe(2);
  });

  it('is zero for an empty library or only-old takes', () => {
    expect(currentStreak([])).toBe(0);
    expect(currentStreak([mk({ dateISO: daysAgoISO(3) })])).toBe(0);
  });

  it('counts multiple takes on one day once for the streak', () => {
    const sessions = [mk({ dateISO: daysAgoISO(0) }), mk({ dateISO: daysAgoISO(0) })];
    expect(currentStreak(sessions)).toBe(1);
  });

  it('sums only today for todayMinutes and everything for totalMinutes', () => {
    const sessions = [
      mk({ dateISO: daysAgoISO(0), spokenSec: 120 }),
      mk({ dateISO: daysAgoISO(0), spokenSec: 60 }),
      mk({ dateISO: daysAgoISO(1), spokenSec: 300 }),
    ];
    expect(todayMinutes(sessions)).toBe(3);
    expect(totalMinutes(sessions)).toBe(8);
  });

  it('rounds minutes to the nearest whole minute', () => {
    expect(totalMinutes([mk({ spokenSec: 89 })])).toBe(1);
    expect(totalMinutes([mk({ spokenSec: 29 })])).toBe(0);
  });
});

describe('score aggregates', () => {
  it('averages scores and returns 0 for an empty library', () => {
    expect(avgScore([])).toBe(0);
    expect(avgScore([mk({ score: 60 }), mk({ score: 70 }), mk({ score: 81 })])).toBe(70);
  });

  it('averages each pillar independently', () => {
    const sessions = [
      mk({ rubric: { structure: 8, clarity: 6, confidence: 4, delivery: 2 } }),
      mk({ rubric: { structure: 4, clarity: 6, confidence: 8, delivery: 10 } }),
    ];
    expect(skillAverages(sessions)).toEqual({ structure: 6, clarity: 6, confidence: 6, delivery: 6 });
    expect(skillAverages([])).toEqual({ structure: 0, clarity: 0, confidence: 0, delivery: 0 });
  });
});

describe('prompt selection', () => {
  it('respects the requested kind', () => {
    for (let i = 0; i < 30; i++) {
      expect(randomPrompt('question').kind).toBe('question');
      expect(randomPrompt('topic').kind).toBe('topic');
      expect(randomPrompt('drill').kind).toBe('drill');
    }
  });

  it('never serves a drill from the mixed arena', () => {
    for (let i = 0; i < 60; i++) {
      expect(randomPrompt('any').kind).not.toBe('drill');
    }
  });

  it('respects the category filter', () => {
    for (let i = 0; i < 30; i++) {
      const p = randomPrompt('question', 'Work');
      expect(p.kind).toBe('question');
      expect(p.category).toBe('Work');
    }
  });

  it('avoids the excluded prompt while the pool has alternatives', () => {
    for (let i = 0; i < 40; i++) {
      expect(randomPrompt('drill', undefined, 'd1').id).not.toBe('d1');
    }
  });

  it('combines category filter with exclusion', () => {
    for (let i = 0; i < 30; i++) {
      const p = randomPrompt('question', 'Work', 'q1');
      expect(p.category).toBe('Work');
      expect(p.id).not.toBe('q1');
    }
  });
});

describe('framework and phrase lookup', () => {
  it('maps drill to the One-liner framework and unknown ids to the first framework', () => {
    expect(frameworkById('drill')).toBe(ONE_LINER);
    expect(frameworkById('nope')).toBe(FRAMEWORKS[0]);
    for (const f of FRAMEWORKS) expect(frameworkById(f.id)).toBe(f);
  });

  it('returns starter phrases for every framework slot and a fallback elsewhere', () => {
    for (const f of [...FRAMEWORKS, ONE_LINER]) {
      for (const s of f.slots) {
        expect(phrasesFor(f.id, s.key).length).toBeGreaterThan(0);
      }
    }
    expect(phrasesFor('unknown', 'unknown').length).toBeGreaterThan(0);
  });

  it('finds prompts by id and returns undefined for unknown ids', () => {
    expect(promptById('q1')?.text).toContain('disagreed with your manager');
    expect(promptById('nope')).toBeUndefined();
  });
});

describe('formatting helpers', () => {
  it('formats clocks as m:ss with rounding and a floor at zero', () => {
    expect(fmtClock(0)).toBe('0:00');
    expect(fmtClock(65)).toBe('1:05');
    expect(fmtClock(3600)).toBe('60:00');
    expect(fmtClock(-5)).toBe('0:00');
    expect(fmtClock(59.6)).toBe('1:00');
  });

  it('assigns score tones at the documented thresholds', () => {
    expect(scoreTone(80)).toBe(C.mint);
    expect(scoreTone(79)).toBe(C.amber);
    expect(scoreTone(60)).toBe(C.amber);
    expect(scoreTone(59)).toBe(C.cyan);
    expect(scoreTone(40)).toBe(C.cyan);
    expect(scoreTone(39)).toBe(C.coral);
  });

  it('keys days by local calendar date', () => {
    const d = new Date(2026, 11, 16, 9, 0, 0);
    expect(dayKey(d.toISOString())).toBe('2026-11-16');
  });
});

describe('worked examples coverage and integrity', () => {
  it('provides an example for every framework and the drill', () => {
    for (const f of [...FRAMEWORKS, ONE_LINER]) {
      const ex = exampleFor(f.id);
      expect(ex.frameworkId).toBe(f.id);
    }
    expect(EXAMPLES.length).toBe(FRAMEWORKS.length + 1);
  });

  it('falls back to a real example for unknown frameworks', () => {
    expect(exampleFor('nope').frameworkId).toBe(EXAMPLES[0].frameworkId);
  });

  it('keys every skeleton beat to a real slot of its framework', () => {
    for (const ex of EXAMPLES) {
      const fw = frameworkById(ex.frameworkId);
      if (ex.frameworkId === 'drill') {
        expect(ex.slots.length).toBe(0);
        continue;
      }
      expect(ex.slots.map((s) => s.key)).toEqual(fw.slots.map((s) => s.key));
      for (const s of ex.slots) expect(s.text.trim().length).toBeGreaterThan(10);
    }
  });

  it('gives every example a full model answer, a fog contrast, cues and reasons', () => {
    for (const ex of EXAMPLES) {
      expect(ex.promptText.length).toBeGreaterThan(10);
      expect(ex.weak.length).toBeGreaterThan(10);
      expect(ex.spoken.length).toBeGreaterThan(30);
      expect(ex.cues.length).toBeGreaterThanOrEqual(3);
      expect(ex.why.length).toBeGreaterThanOrEqual(3);
      if (ex.frameworkId !== 'drill') expect(ex.dump?.length).toBeGreaterThan(10);
    }
  });

  it('uses real prompts from the library so the example matches an actual task', () => {
    for (const ex of EXAMPLES) {
      const match = [...Array(20)].some((_, i) => promptById(`q${i + 1}`)?.text === ex.promptText)
        || [...Array(18)].some((_, i) => promptById(`t${i + 1}`)?.text === ex.promptText)
        || [...Array(12)].some((_, i) => promptById(`d${i + 1}`)?.text === ex.promptText);
      expect(match).toBe(true);
    }
  });
});