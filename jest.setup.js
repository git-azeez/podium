/* eslint-disable no-undef */
global.IS_REACT_ACT_ENVIRONMENT = true;

// RN's Animated falls back to the JS driver under Jest (no native animated module),
// so FadeIn/SkillBar opacity ticks land outside act. Known-benign; keep all other errors visible.
const originalConsoleError = console.error;
console.error = (...args) => {
  if (
    typeof args[0] === 'string' &&
    args[0].includes('An update to %s inside a test was not wrapped in act') &&
    args[1] === 'Animated(View)'
  ) {
    return;
  }
  originalConsoleError(...args);
};

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);

jest.mock('@expo-google-fonts/inter', () => ({
  useFonts: () => [true, null],
  Inter_400Regular: 'Inter_400Regular',
  Inter_600SemiBold: 'Inter_600SemiBold',
}));

jest.mock('@expo-google-fonts/space-grotesk', () => ({
  SpaceGrotesk_500Medium: 'SpaceGrotesk_500Medium',
  SpaceGrotesk_700Bold: 'SpaceGrotesk_700Bold',
}));

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(async () => {}),
  notificationAsync: jest.fn(async () => {}),
  ImpactFeedbackStyle: { Heavy: 'heavy' },
  NotificationFeedbackType: { Success: 'success' },
}));

jest.mock('expo-linear-gradient', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    LinearGradient: ({ children, ...props }) => React.createElement(View, props, children),
  };
});

jest.mock('@react-native-community/slider', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: (props) => React.createElement(View, { testID: 'slider', ...props }),
  };
});

jest.mock('expo-audio', () => {
  const recorder = {
    prepareToRecordAsync: jest.fn(async () => {}),
    record: jest.fn(),
    pause: jest.fn(),
    stop: jest.fn(async () => {}),
    uri: 'file:///tmp/voxrep-test.m4a',
    isRecording: false,
  };
  return {
    RecordingPresets: { HIGH_QUALITY: { isMeteringEnabled: true } },
    useAudioRecorder: () => recorder,
    useAudioRecorderState: () => ({ isRecording: false, canRecord: true, durationMillis: 0, metering: -60 }),
    requestRecordingPermissionsAsync: jest.fn(async () => ({ granted: false, status: 'denied' })),
    setAudioModeAsync: jest.fn(async () => {}),
    useAudioPlayer: () => ({ play: jest.fn(), pause: jest.fn(), seekTo: jest.fn() }),
    useAudioPlayerStatus: () => ({ playing: false, currentTime: 0, duration: 90, didJustFinish: false }),
    __recorder: recorder,
  };
});