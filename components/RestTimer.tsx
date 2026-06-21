import { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { useAudioPlayer } from 'expo-audio';
import { useTheme } from '@/lib/theme-context';

function formatTime(totalSeconds: number) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export default function RestTimer({
  totalSets = 1,
  size = 200,
  strokeWidth = 12,
  onStartedChange,
}: {
  totalSets?: number;
  size?: number;
  strokeWidth?: number;
  onStartedChange?: (started: boolean) => void;
}) {
  const { accent } = useTheme();
  const [durationInput, setDurationInput] = useState('60');
  const [started, setStarted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [running, setRunning] = useState(false);
  const [currentSet, setCurrentSet] = useState(1);
  const [done, setDone] = useState(false);

  const player = useAudioPlayer(require('@/assets/sounds/beep.wav'));

  const playBeep = () => {
    try {
      player.seekTo(0);
      player.play();
    } catch {
      // audio playback isn't critical to the timer's function — fail silently
    }
  };

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const currentSetRef = useRef(1);
  const totalSetsRef = useRef(totalSets);
  const durationRef = useRef(60);

  const duration = Math.max(parseInt(durationInput || '0', 10) || 0, 1);

  useEffect(() => {
    totalSetsRef.current = totalSets;
  }, [totalSets]);

  useEffect(() => {
    durationRef.current = duration;
  }, [duration]);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            playBeep();
            if (currentSetRef.current >= totalSetsRef.current) {
              clearInterval(intervalRef.current!);
              setRunning(false);
              setDone(true);
              return 0;
            } else {
              currentSetRef.current += 1;
              setCurrentSet(currentSetRef.current);
              return durationRef.current;
            }
          }
          return prev - 1;
        });
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  const handleStart = () => {
    setStarted(true);
    onStartedChange?.(true);
    setSecondsLeft(duration);
    setRunning(true);
    currentSetRef.current = 1;
    setCurrentSet(1);
    setDone(false);
  };

  const handleReset = () => {
    setStarted(false);
    onStartedChange?.(false);
    setRunning(false);
    setDone(false);
    currentSetRef.current = 1;
    setCurrentSet(1);
    setSecondsLeft(duration);
  };

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = started ? secondsLeft / duration : 1;
  const strokeDashoffset = circumference * (1 - progress);

  if (!started) {
    return (
      <View className="items-center w-full">
        <Text className="text-sm text-muted tracking-widest mb-3">REST DURATION (SECONDS)</Text>
        <TextInput
          className="border border-border rounded-xl px-4 py-4 text-lg bg-card text-white text-center w-36 mb-5"
          keyboardType="numeric"
          value={durationInput}
          onChangeText={setDurationInput}
          placeholder="60"
          placeholderTextColor="#7a7f8e"
        />
        <TouchableOpacity
          onPress={handleStart}
          className="flex-row items-center gap-2 px-8 py-4 rounded-full"
          style={{ backgroundColor: accent }}
        >
          <Ionicons name="play" size={20} color="#0e0f12" />
          <Text className="font-bold text-base text-bg">Start</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="items-center">
      <Text className="text-sm text-muted tracking-widest mb-4">
        {done ? 'ALL SETS COMPLETE' : `SET ${currentSet} OF ${totalSets}`}
      </Text>
      <View style={{ width: size, height: size }} className="items-center justify-center">
        <Svg width={size} height={size} style={{ position: 'absolute' }}>
          <Circle cx={size / 2} cy={size / 2} r={radius} stroke="#2a2c33" strokeWidth={strokeWidth} fill="none" />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={done ? '#4ade80' : accent}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            rotation="-90"
            origin={`${size / 2}, ${size / 2}`}
          />
        </Svg>
        {done ? (
          <Ionicons name="checkmark-circle" size={64} color="#4ade80" />
        ) : (
          <>
            <Text className="text-white text-5xl font-bold" style={{ fontFamily: 'Courier' }}>
              {formatTime(secondsLeft)}
            </Text>
            <Text className="text-muted text-xs mt-2 tracking-widest">REMAINING</Text>
          </>
        )}
      </View>

      <View className="flex-row gap-4 mt-6">
        {!done && (
          <TouchableOpacity
            onPress={() => setRunning((prev) => !prev)}
            className="flex-row items-center gap-2 px-7 py-3.5 rounded-full"
            style={{ backgroundColor: running ? '#181a1f' : accent }}
          >
            <Ionicons name={running ? 'pause' : 'play'} size={20} color={running ? '#fff' : '#0e0f12'} />
            <Text className="font-bold text-base" style={{ color: running ? '#fff' : '#0e0f12' }}>
              {running ? 'Pause' : 'Resume'}
            </Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={handleReset}
          className="flex-row items-center gap-2 px-7 py-3.5 rounded-full bg-card border border-border"
        >
          <Ionicons name="refresh" size={20} color="#fff" />
          <Text className="font-bold text-base text-white">Reset</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
