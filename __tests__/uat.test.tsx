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

describe('UAT acceptance journeys', () => {
  it('UAT-1: a first-timer studies the example, then logs their own drill', async () => {
    await openApp();
    await fireEvent.press(screen.getByTestId('start-drill'));
    await waitFor(() => expect(screen.getByTestId('drill-input')).toBeTruthy());

    await fireEvent.press(screen.getByTestId('drill-example'));
    await waitFor(() => expect(screen.getByText('Worked example')).toBeTruthy());
    expect(
      screen.getByText('I have outgrown the role, not the people — and only one of those is a reason to stay.')
    ).toBeTruthy();
    expect(screen.getByText(/WHY IT WORKS/i)).toBeTruthy();
    expect(screen.getByText(/THE FOG VERSION — AVOID/i)).toBeTruthy();
    await fireEvent.press(screen.getByText('Got it — back to my take'));
    await waitFor(() => expect(screen.queryByText('Worked example')).toBeNull());

    const sentence = 'Focus and belonging are different needs, so I schedule both on purpose.';
    await fireEvent.changeText(screen.getByTestId('drill-input'), sentence);
    await fireEvent.press(screen.getByText('Lock it in'));

    await waitFor(() => expect(screen.getByText('Break down the take')).toBeTruthy());
    await act(async () => {
      screen.getAllByTestId('slider')[1].props.onValueChange(9);
    });
    await fireEvent.press(screen.getByText('Log this session'));
    await waitFor(() => expect(screen.getByText(/Take logged/)).toBeTruthy());

    await fireEvent.press(screen.getByTestId('tab-history'));
    await waitFor(() => expect(screen.getByTestId('history-search')).toBeTruthy());
    await fireEvent.changeText(screen.getByTestId('history-search'), 'on purpose');
    await waitFor(() => expect(screen.getAllByTestId(/^take-/).length).toBe(1));
    await fireEvent.press(screen.getAllByTestId(/^take-/)[0]);
    await waitFor(() => expect(screen.getByText('Take detail')).toBeTruthy());
    expect(screen.getByText(sentence)).toBeTruthy();
    await fireEvent.press(screen.getByTestId('detail-close'));
  }, 30000);

  it('UAT-2: a job-seeker rehearses a STAR answer end-to-end and sees progress', async () => {
    await openApp();
    await fireEvent.press(screen.getByText('Impromptu'));
    await waitFor(() => expect(screen.getByText('Set the stage')).toBeTruthy());
    await fireEvent.press(screen.getByText('STAR'));

    await fireEvent.press(screen.getByTestId('setup-example'));
    await waitFor(() => expect(screen.getByText(/I was the lead, so when error rates started climbing/)).toBeTruthy());
    await fireEvent.press(screen.getByTestId('example-close'));
    await waitFor(() => expect(screen.queryByText('Worked example')).toBeNull());

    await fireEvent.press(screen.getByText('Break down with STAR'));
    await waitFor(() => expect(screen.getByText('Break down your thoughts')).toBeTruthy());
    await fireEvent.changeText(
      screen.getByPlaceholderText(/Everything circling in your head/),
      'deadline moved, qa cut, risk table, staged rollout'
    );
    await fireEvent.press(screen.getByText('The scene:…'));
    await fireEvent.press(screen.getByText('Start speaking'));

    await waitFor(() => expect(screen.getByText(/Microphone unavailable/)).toBeTruthy());
    await fireEvent.press(screen.getByTestId('speak-start'));
    await tick(3300);
    await fireEvent.press(screen.getByTestId('speak-pause'));
    await fireEvent.press(screen.getByTestId('speak-pause'));
    await tick(1200);
    await fireEvent.press(screen.getByTestId('speak-finish'));

    await waitFor(() => expect(screen.getByText('Break down the take')).toBeTruthy());
    expect(screen.getByText('Solid groundwork. The arc is there — sharpen it.')).toBeTruthy();
    expect(screen.getByText('TIMER')).toBeTruthy();
    await fireEvent.press(screen.getByText('Log this session'));
    await waitFor(() => expect(screen.getByText(/Take logged/)).toBeTruthy());

    await fireEvent.press(screen.getByTestId('tab-progress'));
    await waitFor(() => expect(screen.getByText('takes logged')).toBeTruthy());
    expect(screen.getByText('8')).toBeTruthy();
    expect(screen.getByText(/SCORE TRAJECTORY/i)).toBeTruthy();
  }, 30000);

  it('UAT-3: a returning user finds, re-scores, deletes and restores a take', async () => {
    await openApp();
    await fireEvent.press(screen.getByTestId('tab-history'));
    await waitFor(() => expect(screen.getByTestId('history-search')).toBeTruthy());
    await fireEvent.changeText(screen.getByTestId('history-search'), 'compound');
    await waitFor(() => expect(screen.getAllByTestId(/^take-/).length).toBe(1));

    await fireEvent.press(screen.getByTestId('take-seed-9-20'));
    await waitFor(() => expect(screen.getByText('Take detail')).toBeTruthy());
    await fireEvent.press(screen.getByText('Re-score'));
    await waitFor(() => expect(screen.getAllByTestId('slider').length).toBe(4));
    await act(async () => {
      screen.getAllByTestId('slider')[0].props.onValueChange(10);
    });
    await fireEvent.press(screen.getByText('Save score'));
    await waitFor(() => expect(screen.getByText('Take re-scored')).toBeTruthy());
    expect(screen.getByTestId('score-seed-9-20').props.children).toBe(57);
    await fireEvent.press(screen.getByTestId('detail-close'));
    await waitFor(() => expect(screen.queryByText('Take detail')).toBeNull());

    await fireEvent.press(screen.getByTestId('delete-seed-9-20'));
    await waitFor(() => expect(screen.getByText('Take deleted')).toBeTruthy());
    expect(screen.queryAllByTestId(/^take-/).length).toBe(0);
    await fireEvent.press(screen.getByText('Undo'));
    await waitFor(() => expect(screen.getByText('Take restored')).toBeTruthy());
    expect(screen.getAllByTestId(/^take-/).length).toBe(1);
  }, 30000);
});