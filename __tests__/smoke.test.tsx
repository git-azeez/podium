import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import App from '../App';
import { loadSessions } from '../src/store';

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.useRealTimers();
});

async function openApp() {
  await render(<App />);
  await waitFor(() => expect(screen.getByText('Articulate drill')).toBeTruthy());
}

describe('Smoke: the app boots and every surface opens', () => {
  it('boots to a populated home with all three tabs', async () => {
    await openApp();
    expect(screen.getByText('Train the gap between thinking and saying.')).toBeTruthy();
    expect(screen.getByTestId('tab-home')).toBeTruthy();
    expect(screen.getByTestId('tab-progress')).toBeTruthy();
    expect(screen.getByTestId('tab-history')).toBeTruthy();
    expect(screen.getByText('Is social media a net positive for society?')).toBeTruthy();
    expect(screen.getByText(/RECENT TAKES/i)).toBeTruthy();
  });

  it('tours all three tabs and back', async () => {
    await openApp();
    await fireEvent.press(screen.getByTestId('tab-progress'));
    await waitFor(() => expect(screen.getByText('The arc')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('tab-history'));
    await waitFor(() => expect(screen.getByText('Your takes')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('tab-home'));
    await waitFor(() => expect(screen.getByText('Articulate drill')).toBeTruthy());
  });

  it('opens and closes every arena', async () => {
    await openApp();
    await fireEvent.press(screen.getByText('Impromptu'));
    await waitFor(() => expect(screen.getByText('Set the stage')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('flow-close'));
    await waitFor(() => expect(screen.getByText('Articulate drill')).toBeTruthy());

    await fireEvent.press(screen.getByText('Topic talk'));
    await waitFor(() => expect(screen.getByText('Set the stage')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('flow-close'));
    await waitFor(() => expect(screen.getByText('Articulate drill')).toBeTruthy());

    await fireEvent.press(screen.getByTestId('start-drill'));
    await waitFor(() => expect(screen.getByTestId('drill-input')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('flow-close'));
    await waitFor(() => expect(screen.getByText('Articulate drill')).toBeTruthy());
  });

  it('launches a framework from the home carousel and backs out', async () => {
    await openApp();
    await fireEvent.press(screen.getAllByText('STAR')[0]);
    await waitFor(() => expect(screen.getByText('Break down with STAR')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('flow-back'));
    await waitFor(() => expect(screen.getByText('Articulate drill')).toBeTruthy());
  });

  it('opens and closes the take detail drawer', async () => {
    await openApp();
    await fireEvent.press(screen.getByTestId('tab-history'));
    await waitFor(() => expect(screen.getByTestId('take-seed-1-8')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('take-seed-1-8'));
    await waitFor(() => expect(screen.getByText('Take detail')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('detail-close'));
    await waitFor(() => expect(screen.queryByText('Take detail')).toBeNull());
  });

  it('opens and closes the worked example from setup, prep and drill', async () => {
    await openApp();
    await fireEvent.press(screen.getByText('Impromptu'));
    await waitFor(() => expect(screen.getByTestId('setup-example')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('setup-example'));
    await waitFor(() => expect(screen.getByText('Worked example')).toBeTruthy());
    expect(screen.getByText(/Here is the reason: the default should optimize/)).toBeTruthy();
    await fireEvent.press(screen.getByTestId('example-close'));
    await waitFor(() => expect(screen.queryByText('Worked example')).toBeNull());

    await fireEvent.press(screen.getByText('Break down with PREP'));
    await waitFor(() => expect(screen.getByTestId('prep-example')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('prep-example'));
    await waitFor(() => expect(screen.getByText('Worked example')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('example-close'));
    await waitFor(() => expect(screen.queryByText('Worked example')).toBeNull());
    await fireEvent.press(screen.getByTestId('flow-close'));
    await waitFor(() => expect(screen.getByTestId('start-drill')).toBeTruthy());

    await fireEvent.press(screen.getByTestId('start-drill'));
    await waitFor(() => expect(screen.getByTestId('drill-example')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('drill-example'));
    await waitFor(() => expect(screen.getByText(/outgrown the role/)).toBeTruthy());
    await fireEvent.press(screen.getByTestId('example-close'));
    await waitFor(() => expect(screen.queryByText('Worked example')).toBeNull());
  });

  it('persists the seeded library on first boot', async () => {
    await openApp();
    expect(await AsyncStorage.getItem('podium.seeded.v1')).toBe('1');
    const stored = await loadSessions();
    expect(stored.length).toBe(7);
  });
});