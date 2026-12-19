import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import App from '../App';

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.useRealTimers();
});

async function openApp() {
  await render(<App />);
  await waitFor(() => expect(screen.getByText('Articulate drill')).toBeTruthy());
}

const tick = (ms: number) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });

describe('Voxrep end-to-end flows', () => {
  it('opens populated with seeded records and the three arenas', async () => {
    await openApp();
    expect(screen.getByText('Train the gap between thinking and saying.')).toBeTruthy();
    expect(screen.getByText('Impromptu')).toBeTruthy();
    expect(screen.getByText('Topic talk')).toBeTruthy();
    expect(screen.getByText('PREP')).toBeTruthy();
    expect(screen.getByText('STAR')).toBeTruthy();
    expect(screen.getByText(/RECENT TAKES/i)).toBeTruthy();
    expect(screen.getByText('Is social media a net positive for society?')).toBeTruthy();
  });

  it('completes the drill loop: thought → sentence → review → log → search → re-score → delete → undo', async () => {
    await openApp();
    await fireEvent.press(screen.getByTestId('start-drill'));
    await waitFor(() => expect(screen.getByTestId('drill-input')).toBeTruthy());
    expect(screen.getByText(/THE TANGLED THOUGHT/)).toBeTruthy();

    const sentence = 'Focus and belonging are different needs, so I schedule both on purpose.';
    await fireEvent.changeText(screen.getByTestId('drill-input'), sentence);
    await fireEvent.press(screen.getByText('Lock it in'));

    await waitFor(() => expect(screen.getByText('Break down the take')).toBeTruthy());
    expect(screen.getByText(sentence)).toBeTruthy();
    await fireEvent.press(screen.getByText('Log this session'));

    await waitFor(() => expect(screen.getByText(/Take logged/)).toBeTruthy());

    await fireEvent.press(screen.getByTestId('tab-history'));
    await waitFor(() => expect(screen.getByTestId('history-search')).toBeTruthy());
    await fireEvent.changeText(screen.getByTestId('history-search'), 'on purpose');
    await waitFor(() => expect(screen.getAllByTestId(/^take-/).length).toBe(1));

    const rowId = screen.getAllByTestId(/^take-/)[0].props.testID.replace('take-', '');
    await fireEvent.press(screen.getByTestId(`take-${rowId}`));
    await waitFor(() => expect(screen.getByText('Take detail')).toBeTruthy());
    expect(screen.getByText(sentence)).toBeTruthy();

    await fireEvent.press(screen.getByText('Re-score'));
    await waitFor(() => expect(screen.getAllByTestId('slider').length).toBe(4));
    await act(async () => {
      screen.getAllByTestId('slider')[0].props.onValueChange(10);
    });
    await fireEvent.press(screen.getByText('Save score'));
    await waitFor(() => expect(screen.getByText('Take re-scored')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('detail-close'));

    await waitFor(() => expect(screen.queryByText('Take detail')).toBeNull());
    await fireEvent.press(screen.getByTestId(`delete-${rowId}`));
    await waitFor(() => expect(screen.getByText('Take deleted')).toBeTruthy());
    expect(screen.queryAllByTestId(/^take-/).length).toBe(0);
    await fireEvent.press(screen.getByText('Undo'));
    await waitFor(() => expect(screen.getAllByTestId(/^take-/).length).toBe(1));
  });

  it('completes the talk loop with mic denied: setup → prep → timer speak → review → log → progress', async () => {
    await render(<App />);
    await waitFor(() => expect(screen.getByText('Impromptu')).toBeTruthy());

    await fireEvent.press(screen.getByText('Impromptu'));
    await waitFor(() => expect(screen.getByText('Set the stage')).toBeTruthy());
    await fireEvent.press(screen.getByText('STAR'));
    await fireEvent.press(screen.getByText('2 min'));
    await fireEvent.press(screen.getByText('Break down with STAR'));

    await waitFor(() => expect(screen.getByText('Break down your thoughts')).toBeTruthy());
    await fireEvent.changeText(
      screen.getByPlaceholderText(/Everything circling in your head/),
      'deadline moved, qa cut, risk table, staged rollout'
    );
    await fireEvent.press(screen.getByText('The scene:…'));
    expect(screen.getByDisplayValue(/The scene:/)).toBeTruthy();
    await fireEvent.press(screen.getByText('Start speaking'));

    await waitFor(() => expect(screen.getByText(/Microphone unavailable/)).toBeTruthy());
    await fireEvent.press(screen.getByTestId('speak-start'));
    await tick(3300);
    await fireEvent.press(screen.getByTestId('speak-pause'));
    await fireEvent.press(screen.getByTestId('speak-pause'));
    await tick(1200);
    await fireEvent.press(screen.getByTestId('speak-finish'));

    await waitFor(() => expect(screen.getByText('Break down the take')).toBeTruthy());
    expect(screen.getByText('TIMER')).toBeTruthy();
    await fireEvent.press(screen.getByText('Log this session'));
    await waitFor(() => expect(screen.getByText(/Take logged/)).toBeTruthy());

    await fireEvent.press(screen.getByTestId('tab-progress'));
    await waitFor(() => expect(screen.getByText('takes logged')).toBeTruthy());
    expect(screen.getByText('8')).toBeTruthy();
    expect(screen.getByText(/SCORE TRAJECTORY/i)).toBeTruthy();
    expect(screen.getByText(/PILLAR AVERAGES/i)).toBeTruthy();
  }, 30000);

  it('filters history by kind and sorts by score', async () => {
    await openApp();
    await fireEvent.press(screen.getByTestId('tab-history'));
    await waitFor(() => expect(screen.getByText('Drills')).toBeTruthy());
    await fireEvent.press(screen.getByText('Drills'));
    await waitFor(() => expect(screen.getAllByTestId(/^take-/).length).toBe(1));
    expect(screen.getByText('One-liner')).toBeTruthy();
    await fireEvent.press(screen.getByText('All'));
    await waitFor(() => expect(screen.getAllByTestId(/^take-/).length).toBe(7));
    await fireEvent.press(screen.getByText('Newest ↓'));
    await waitFor(() => expect(screen.getByText('Top score ↓')).toBeTruthy());
    const scores = screen.getAllByTestId(/^take-/).map((r) => {
      const id = r.props.testID.replace('take-', '');
      return Number(screen.getByTestId(`score-${id}`).props.children);
    });
    const sorted = [...scores].sort((a, b) => b - a);
    expect(scores).toEqual(sorted);
  });
});