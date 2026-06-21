import { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';

function formatTime(totalSeconds: number) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export default function CircularTimer({
  size = 140,
  strokeWidth = 10,
  maxSeconds = 1800,
  onSecondsChange,
}: {
  size?: number;
  strokeWidth?: number;
  maxSeconds?: number;
  onSecondsChange?: (seconds: number) => void;
}) {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSeconds((prev) => {
          const next = prev + 1;
          onSecondsChange?.(next);
          return next;
        });
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (seconds % maxSeconds) / maxSeconds;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <View className="items-center">
      <View style={{ width: size, height: size }} className="items-center justify-center">
        <Svg width={size} height={size} style={{ position: 'absolute' }}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#2a2c33"
            strokeWidth={strokeWidth}
            fill="none"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#c8f135"
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            rotation="-90"
            origin={`${size / 2}, ${size / 2}`}
          />
        </Svg>
        <Text className="text-white text-2xl font-bold" style={{ fontFamily: 'Courier' }}>
          {formatTime(seconds)}
        </Text>
        <Text className="text-muted text-[10px] mt-1 tracking-widest">ELAPSED</Text>
      </View>

      <TouchableOpacity
        onPress={() => setRunning((prev) => !prev)}
        className="mt-4 flex-row items-center gap-2 px-6 py-2.5 rounded-full"
        style={{ backgroundColor: running ? '#181a1f' : '#c8f135' }}
      >
        <Ionicons
          name={running ? 'pause' : 'play'}
          size={16}
          color={running ? '#fff' : '#0e0f12'}
        />
        <Text
          className="font-bold text-sm"
          style={{ color: running ? '#fff' : '#0e0f12' }}
        >
          {running ? 'Pause' : seconds === 0 ? 'Start' : 'Resume'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
