import React from 'react';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';

interface IconProps {
  size?: number;
  color: string;
  strokeWidth?: number;
}

function base(size: number) {
  return { width: size, height: size, viewBox: '0 0 24 24', fill: 'none' as const };
}

export const MicIcon = ({ size = 22, color, strokeWidth = 1.8 }: IconProps) => (
  <Svg {...base(size)}>
    <Rect x="9" y="2.5" width="6" height="11.5" rx="3" stroke={color} strokeWidth={strokeWidth} />
    <Path d="M5.5 11.5a6.5 6.5 0 0 0 13 0" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <Line x1="12" y1="18" x2="12" y2="21.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </Svg>
);

export const FlameIcon = ({ size = 22, color, strokeWidth = 1.8 }: IconProps) => (
  <Svg {...base(size)}>
    <Path
      d="M12 2.5c1 3-3.5 5-3.5 9a5.5 5.5 0 0 0 11 0c0-2.5-1.5-4.5-2.5-5.5 0 2-1 3-2 3.5.5-2.5-.5-5.5-3-7z"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
    />
  </Svg>
);

export const HomeIcon = ({ size = 22, color, strokeWidth = 1.8 }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M4 10.5 12 3.5l8 7V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1v-9.5z" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
  </Svg>
);

export const ChartIcon = ({ size = 22, color, strokeWidth = 1.8 }: IconProps) => (
  <Svg {...base(size)}>
    <Line x1="4" y1="20" x2="20" y2="20" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <Line x1="7" y1="20" x2="7" y2="12" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <Line x1="12" y1="20" x2="12" y2="6" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <Line x1="17" y1="20" x2="17" y2="10" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </Svg>
);

export const StackIcon = ({ size = 22, color, strokeWidth = 1.8 }: IconProps) => (
  <Svg {...base(size)}>
    <Rect x="4" y="4" width="16" height="5" rx="1.5" stroke={color} strokeWidth={strokeWidth} />
    <Rect x="4" y="12" width="16" height="5" rx="1.5" stroke={color} strokeWidth={strokeWidth} />
    <Line x1="7" y1="20.5" x2="17" y2="20.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </Svg>
);

export const PlayIcon = ({ size = 22, color }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M8 5.5v13l11-6.5-11-6.5z" fill={color} />
  </Svg>
);

export const PauseIcon = ({ size = 22, color }: IconProps) => (
  <Svg {...base(size)}>
    <Rect x="6.5" y="5" width="4" height="14" rx="1.2" fill={color} />
    <Rect x="13.5" y="5" width="4" height="14" rx="1.2" fill={color} />
  </Svg>
);

export const StopIcon = ({ size = 22, color }: IconProps) => (
  <Svg {...base(size)}>
    <Rect x="6" y="6" width="12" height="12" rx="2.5" fill={color} />
  </Svg>
);

export const TrashIcon = ({ size = 22, color, strokeWidth = 1.8 }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M4.5 6.5h15M9.5 6V4.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V6M6.5 6.5l1 13a1 1 0 0 0 1 .9h7a1 1 0 0 0 1-.9l1-13" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const SearchIcon = ({ size = 22, color, strokeWidth = 1.8 }: IconProps) => (
  <Svg {...base(size)}>
    <Circle cx="10.5" cy="10.5" r="6" stroke={color} strokeWidth={strokeWidth} />
    <Line x1="15" y1="15" x2="20.5" y2="20.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </Svg>
);

export const ArrowLeftIcon = ({ size = 22, color, strokeWidth = 1.8 }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M14.5 5.5 8 12l6.5 6.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const CloseIcon = ({ size = 22, color, strokeWidth = 1.8 }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M6 6l12 12M18 6 6 18" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </Svg>
);

export const ShuffleIcon = ({ size = 22, color, strokeWidth = 1.8 }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M3.5 7h3.2c2 0 3.2 1 4.4 2.6M3.5 17h3.2c4.6 0 5.6-10 10.2-10h2.6M16.5 4.5 20 7l-3.5 2.5M16.5 14.5 20 17l-3.5 2.5M13.9 14.6c.9 1.4 2 2.4 3 2.4h2.6" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const CheckIcon = ({ size = 22, color, strokeWidth = 2.2 }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="m5 12.5 4.5 4.5L19 7.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const ClockIcon = ({ size = 22, color, strokeWidth = 1.8 }: IconProps) => (
  <Svg {...base(size)}>
    <Circle cx="12" cy="12" r="8.5" stroke={color} strokeWidth={strokeWidth} />
    <Path d="M12 7.5V12l3 2" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const BoltIcon = ({ size = 22, color }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M13 2.5 4.5 13.5H11l-1 8L18.5 10H12l1-7.5z" fill={color} />
  </Svg>
);

export const NoteIcon = ({ size = 22, color, strokeWidth = 1.8 }: IconProps) => (
  <Svg {...base(size)}>
    <Path d="M6 3.5h9L19 7.5V20a.9.9 0 0 1-1 .9H6a.9.9 0 0 1-1-.9V4.4a.9.9 0 0 1 1-.9z" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
    <Path d="M14.5 3.5V8H19M8.5 12h7M8.5 15.5h5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </Svg>
);