import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import App from '../App';
import ReviewScreen from '../src/screens/ReviewScreen';
import SessionDetail from '../src/components/SessionDetail';
import { frameworkById, promptById } from '../src/data';
import { Session } from '../src/store';

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.useRealTimers();
});

async function openApp() {
  await render(<App />);
  await waitFor(() => expect(screen.getByText('Articulate drill')).toBeTruthy());
}

const tick = (ms: number) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });

describe('Functional: topic-talk loop with What · Why · How', () => {
  it('runs setup → prep → timer speak → review → log → history', async () => {
    await openApp();
    await fireEvent.press(screen.getByText('Topic talk'));
    await waitFor(() => expect(screen.getByText('Set the stage')).toBeTruthy());
    await fireEvent.press(screen.getByText('What · Why · How'));
    await fireEvent.press(screen.getByText('Break down with What · Why · How'));

    await waitFor(() => expect(screen.getByText('Break down your thoughts')).toBeTruthy());
    await fireEvent.changeText(
      screen.getByPlaceholderText('Define the idea in plain words.'),
      'A meeting is a decision machine.'
    );
    await fireEvent.changeText(
      screen.getByPlaceholderText(/Everything circling in your head/),
      'no agenda, status theater, pre-read rule'
    );
    await fireEvent.press(screen.getByText('Start speaking'));

    await waitFor(() => expect(screen.getByText(/Microphone unavailable/)).toBeTruthy());
    await fireEvent.press(screen.getByTestId('speak-start'));
    await tick(3300);
    await fireEvent.press(screen.getByTestId('speak-finish'));

    await waitFor(() => expect(screen.getByText('Break down the take')).toBeTruthy());
    expect(screen.getByText('What · Why · How')).toBeTruthy();
    expect(screen.getByText('TIMER')).toBeTruthy();
    expect(screen.getByText('A meeting is a decision machine.')).toBeTruthy();
    await fireEvent.press(screen.getByText('Log this session'));
    await waitFor(() => expect(screen.getByText(/Take logged/)).toBeTruthy());

    await fireEvent.press(screen.getByTestId('tab-history'));
    await waitFor(() => expect(screen.getAllByTestId(/^take-/).length).toBe(8));
  }, 30000);
});

describe('Functional: setup controls', () => {
  it('switches framework, duration, shuffles the prompt and filters by category', async () => {
    await openApp();
    await fireEvent.press(screen.getByText('Impromptu'));
    await waitFor(() => expect(screen.getByText('Break down with PREP')).toBeTruthy());

    await fireEvent.press(screen.getByText('STAR'));
    await waitFor(() => expect(screen.getByText('Break down with STAR')).toBeTruthy());

    await fireEvent.press(screen.getByText('2 min'));
    await waitFor(() => expect(screen.getByText('Room for a story and a turn. Watch your pacing.')).toBeTruthy());

    const before = screen.getByTestId('setup-prompt').props.children;
    await fireEvent.press(screen.getByText('Shuffle'));
    await waitFor(() => expect(screen.getByTestId('setup-prompt').props.children).not.toBe(before));

    await fireEvent.press(screen.getByText('Work'));
    await waitFor(() => expect(screen.getByText('WORK')).toBeTruthy());
  });
});

describe('Functional: prep scaffolding', () => {
  it('inserts a phrase chip once (idempotent) and tracks beats and dump', async () => {
    await openApp();
    await fireEvent.press(screen.getByText('Impromptu'));
    await waitFor(() => expect(screen.getByText('Break down with PREP')).toBeTruthy());
    await fireEvent.press(screen.getByText('Break down with PREP'));
    await waitFor(() => expect(screen.getByText('Break down your thoughts')).toBeTruthy());

    const pointInput = () => screen.getByPlaceholderText('Your one-sentence answer. Land it first.');
    await fireEvent.press(screen.getByText('My take:…'));
    await fireEvent.press(screen.getByText('My take:…'));
    const value = pointInput().props.value as string;
    expect(value.split('My take:').length - 1).toBe(1);
    expect(screen.getByText(/1\/4 beats noted/)).toBeTruthy();

    await fireEvent.changeText(
      screen.getByPlaceholderText(/Everything circling in your head/),
      'fragments first, order later'
    );
    expect(
      screen.getByPlaceholderText(/Everything circling in your head/).props.value
    ).toBe('fragments first, order later');
  });
});

describe('Functional: drill guards and helpers', () => {
  it('blocks short sentences, appends word sparks, and shuffles the thought', async () => {
    await openApp();
    await fireEvent.press(screen.getByTestId('start-drill'));
    await waitFor(() => expect(screen.getByTestId('drill-input')).toBeTruthy());

    await fireEvent.changeText(screen.getByTestId('drill-input'), 'short');
    expect(screen.getByText('At least 8 characters')).toBeTruthy();
    await fireEvent.press(screen.getByText('Lock it in'));
    expect(screen.getByTestId('drill-input')).toBeTruthy();

    await fireEvent.changeText(screen.getByTestId('drill-input'), '');
    await fireEvent.press(screen.getByText('It comes down to…'));
    expect(screen.getByTestId('drill-input').props.value).toMatch(/^It comes down to/);

    await fireEvent.changeText(
      screen.getByTestId('drill-input'),
      'It comes down to focus versus belonging, and I need both on different days.'
    );
    expect(screen.getByText('Clear enough to lock')).toBeTruthy();

    const thoughtBefore = screen.getByTestId('drill-thought').props.children.join('');
    await fireEvent.press(screen.getByText('New thought'));
    await waitFor(() =>
      expect(screen.getByTestId('drill-thought').props.children.join('')).not.toBe(thoughtBefore)
    );
  });
});

describe('Functional: history search and re-score cancel', () => {
  it('searches case-insensitively and shows the no-results state', async () => {
    await openApp();
    await fireEvent.press(screen.getByTestId('tab-history'));
    await waitFor(() => expect(screen.getByTestId('history-search')).toBeTruthy());

    await fireEvent.changeText(screen.getByTestId('history-search'), 'TOAST A COLLEAGUE');
    await waitFor(() => expect(screen.getAllByTestId(/^take-/).length).toBe(1));

    await fireEvent.changeText(screen.getByTestId('history-search'), 'zzz-no-match');
    await waitFor(() =>
      expect(screen.getByText('No takes match that search. Loosen the filters.')).toBeTruthy()
    );

    await fireEvent.changeText(screen.getByTestId('history-search'), '');
    await waitFor(() => expect(screen.getAllByTestId(/^take-/).length).toBe(7));
  });

  it('cancelling a re-score leaves the original score untouched', async () => {
    await openApp();
    await fireEvent.press(screen.getByTestId('tab-history'));
    await waitFor(() => expect(screen.getByTestId('take-seed-1-8')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('take-seed-1-8'));
    await waitFor(() => expect(screen.getByText('Take detail')).toBeTruthy());

    await fireEvent.press(screen.getByText('Re-score'));
    await waitFor(() => expect(screen.getAllByTestId('slider').length).toBe(4));
    await act(async () => {
      screen.getAllByTestId('slider')[0].props.onValueChange(10);
    });
    await fireEvent.press(screen.getByText('Cancel'));
    await waitFor(() => expect(screen.queryByText('Save score')).toBeNull());
    expect(screen.getByTestId('score-seed-1-8').props.children).toBe(64);
    await fireEvent.press(screen.getByTestId('detail-close'));
  });
});

describe('Functional: training plan settings', () => {
  it('updates the daily goal on home and the default target in setup', async () => {
    await openApp();
    await fireEvent.press(screen.getByTestId('tab-progress'));
    await waitFor(() => expect(screen.getByText('Daily goal')).toBeTruthy());

    await fireEvent.press(screen.getByText('+'));
    await waitFor(() => expect(screen.getByText('15 min')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('tab-home'));
    await waitFor(() => expect(screen.getByText(/\/ 15 min/)).toBeTruthy());

    await fireEvent.press(screen.getByTestId('tab-progress'));
    await waitFor(() => expect(screen.getByText('Default target length')).toBeTruthy());
    await fireEvent.press(screen.getByText('2 min'));
    await fireEvent.press(screen.getByTestId('tab-home'));
    await waitFor(() => expect(screen.getByText('Impromptu')).toBeTruthy());
    await fireEvent.press(screen.getByText('Impromptu'));
    await waitFor(() =>
      expect(screen.getByText('Room for a story and a turn. Watch your pacing.')).toBeTruthy()
    );
  });
});

describe('Functional: worked examples follow the selected framework', () => {
  it('shows the right model answer in setup, prep and drill', async () => {
    await openApp();
    await fireEvent.press(screen.getByText('Impromptu'));
    await waitFor(() => expect(screen.getByTestId('setup-example')).toBeTruthy());

    await fireEvent.press(screen.getByText('Past · Present · Future'));
    await fireEvent.press(screen.getByTestId('setup-example'));
    await waitFor(() => expect(screen.getByText(/and I said yes to everything to keep the score climbing/)).toBeTruthy());
    await fireEvent.press(screen.getByTestId('example-close'));
    await waitFor(() => expect(screen.queryByText('Worked example')).toBeNull());

    await fireEvent.press(screen.getByText('STAR'));
    await fireEvent.press(screen.getByTestId('setup-example'));
    await waitFor(() => expect(screen.getByText(/I was the lead, so when error rates started climbing/)).toBeTruthy());
    await fireEvent.press(screen.getByTestId('example-close'));

    await fireEvent.press(screen.getByText('Break down with STAR'));
    await waitFor(() => expect(screen.getByTestId('prep-example')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('prep-example'));
    await waitFor(() => expect(screen.getByText(/I was the lead, so when error rates started climbing/)).toBeTruthy());
    await fireEvent.press(screen.getByTestId('example-close'));
    await fireEvent.press(screen.getByTestId('flow-close'));
    await waitFor(() => expect(screen.getByTestId('start-drill')).toBeTruthy());

    await fireEvent.press(screen.getByTestId('start-drill'));
    await waitFor(() => expect(screen.getByTestId('drill-example')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('drill-example'));
    await waitFor(() => expect(screen.getByText(/outgrown the role/)).toBeTruthy());
    expect(screen.getByText(/THE SENTENCE — SAY IT LIKE THIS/i)).toBeTruthy();
    expect(screen.getByText(/DELIVERY CUES/i)).toBeTruthy();
    expect(screen.getByText(/WHY IT WORKS/i)).toBeTruthy();
    await fireEvent.press(screen.getByTestId('example-close'));
  });
});
describe('Functional: real streaks and audio analysis', () => {
  it('shows a streak of one on first open, independent of seeded history', async () => {
    await openApp();
    expect(screen.getByText('1 day')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('tab-progress'));
    await waitFor(() => expect(screen.getByText('The arc')).toBeTruthy());
    expect(screen.getByText('1 day')).toBeTruthy();
    expect(screen.getByText('Momentum is building. Show up tomorrow to keep it.')).toBeTruthy();
  }, 20000);

  const ANALYSIS = {
    voicedSec: 24,
    silenceSec: 6,
    voicedPct: 80,
    pauseCount: 2,
    longestPauseSec: 3.1,
    avgDb: -22,
    peakDb: -8,
    variationDb: 4.2,
    cues: [
      { tone: 'fix' as const, text: '2 long pauses (longest 3.1s). Pause between beats, not inside a sentence — mid-sentence silence reads as searching for the word.' },
      { tone: 'good' as const, text: 'Continuous flow — 80% voiced time with no long dead air.' },
    ],
  };

  it('shows the audio analysis panel when reviewing a recorded take', async () => {
    await render(
      <ReviewScreen
        draft={{
          prompt: promptById('q12')!,
          framework: frameworkById('prep'),
          notes: { point: 'Remote-first, office-optional.' },
          targetSec: 90,
          spokenSec: 30,
          recorded: true,
          audioUri: 'file:///tmp/voxrep-test.m4a',
          analysis: ANALYSIS,
        }}
        onClose={() => {}}
        onSave={() => {}}
      />
    );
    await waitFor(() => expect(screen.getByTestId('audio-analysis')).toBeTruthy());
    expect(screen.getByText('AUDIO ANALYSIS')).toBeTruthy();
    expect(screen.getByText('80%')).toBeTruthy();
    expect(screen.getByText('3.1s')).toBeTruthy();
    expect(screen.getByText(/2 long pauses \(longest 3\.1s\)/)).toBeTruthy();
  }, 20000);

  it('keeps the analysis visible on a saved take detail', async () => {
    const session: Session = {
      id: 's-analysis',
      dateISO: new Date().toISOString(),
      promptId: 'q12',
      promptText: 'Should teams be remote-first?',
      promptKind: 'question',
      category: 'Work',
      frameworkId: 'prep',
      frameworkName: 'PREP',
      notes: { point: 'Remote-first, office-optional.' },
      targetSec: 90,
      spokenSec: 30,
      recorded: true,
      audioUri: 'file:///tmp/voxrep-test.m4a',
      rubric: { structure: 7, clarity: 7, confidence: 6, delivery: 6 },
      fillers: 2,
      score: 62,
      analysis: ANALYSIS,
    };
    await render(<SessionDetail session={session} onClose={() => {}} onUpdate={() => {}} />);
    await waitFor(() => expect(screen.getByTestId('audio-analysis')).toBeTruthy());
    expect(screen.getByText('±4.2 dB')).toBeTruthy();
  }, 20000);
});
