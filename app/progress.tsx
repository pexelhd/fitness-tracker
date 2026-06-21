import { useCallback, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { WorkoutStorage } from '@/lib/storage';
import { WorkoutEntry } from '@/types/workout';
import SideMenu from '@/components/SideMenu';
import { useTheme } from '@/lib/theme-context';

const BORDER = '#2a2c33';

function getWeekBuckets(workouts: WorkoutEntry[], weeksBack: number) {
  const buckets = new Array(weeksBack).fill(0);
  const now = new Date();

  workouts.forEach((w) => {
    const date = new Date(w.date);
    const diffDays = Math.floor((now.getTime() - date.getTime()) / 86400000);
    const weekIndex = Math.floor(diffDays / 7);
    if (weekIndex >= 0 && weekIndex < weeksBack) {
      buckets[weeksBack - 1 - weekIndex] += 1;
    }
  });

  return buckets;
}

function getStreak(workouts: WorkoutEntry[]) {
  if (workouts.length === 0) return 0;

  const uniqueDays = Array.from(
    new Set(workouts.map((w) => new Date(w.date).toDateString()))
  )
    .map((d) => new Date(d).getTime())
    .sort((a, b) => b - a);

  let streak = 0;
  let cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  for (let i = 0; i < uniqueDays.length; i++) {
    const day = new Date(uniqueDays[i]);
    day.setHours(0, 0, 0, 0);
    const diff = Math.round((cursor.getTime() - day.getTime()) / 86400000);

    if (diff === 0 || diff === 1) {
      streak += 1;
      cursor = day;
    } else {
      break;
    }
  }

  return streak;
}

export default function ProgressScreen() {
  const router = useRouter();
  const { accent } = useTheme();
  const [workouts, setWorkouts] = useState<WorkoutEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [menuVisible, setMenuVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        try {
          setLoading(true);
          const data = await WorkoutStorage.getAll();
          setWorkouts(data);
        } catch {
          Alert.alert('Error', 'Could not load progress data. Check your connection.');
        } finally {
          setLoading(false);
        }
      })();
    }, [])
  );

  const WEEKS = 6;
  const weekCounts = getWeekBuckets(workouts, WEEKS);
  const maxCount = Math.max(...weekCounts, 1);
  const streak = getStreak(workouts);
  const avgPerWeek = (weekCounts.reduce((a, b) => a + b, 0) / WEEKS).toFixed(1);

  if (loading) {
    return (
      <View className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator color={accent} />
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-bg" contentContainerClassName="pt-16 px-5 pb-16">
      <View className="flex-row items-center gap-3 mb-1">
        <TouchableOpacity
          onPress={() => setMenuVisible(true)}
          className="w-8 h-8 rounded-lg bg-card items-center justify-center"
        >
          <Ionicons name="menu" size={22} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.back()} className="ml-auto">
          <Ionicons name="close" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      <Text className="text-3xl font-bold text-white mt-3">Progress</Text>
      <Text className="text-sm text-muted mb-5 mt-1">
        Track your consistency over time
      </Text>

      <View className="flex-row gap-3 mb-4">
        <View className="flex-1 bg-card border border-border rounded-2xl p-4">
          <View className="flex-row items-center gap-2 mb-2">
            <Ionicons name="flame" size={16} color="#f97316" />
            <Text className="text-[10px] text-muted tracking-wider">STREAK</Text>
          </View>
          <Text className="text-3xl font-bold text-white">{streak}</Text>
          <Text className="text-[11px] text-muted mt-0.5">
            day{streak !== 1 ? 's' : ''} in a row
          </Text>
        </View>
        <View className="flex-1 bg-card border border-border rounded-2xl p-4">
          <View className="flex-row items-center gap-2 mb-2">
            <Ionicons name="stats-chart" size={16} color={accent} />
            <Text className="text-[10px] text-muted tracking-wider">WEEKLY AVG</Text>
          </View>
          <Text className="text-3xl font-bold text-white">{avgPerWeek}</Text>
          <Text className="text-[11px] text-muted mt-0.5">workouts / week</Text>
        </View>
      </View>

      <View className="bg-card border border-border rounded-2xl p-[18px]">
        <Text className="text-sm font-bold text-white mb-1">Last {WEEKS} Weeks</Text>
        <Text className="text-[11px] text-muted mb-4">Workouts logged per week</Text>

        <View className="flex-row justify-between h-[120px] items-end">
          {weekCounts.map((count, i) => (
            <View key={i} className="items-center flex-1">
              <View className="w-5 h-24 justify-end">
                <View
                  className="w-5 rounded"
                  style={{
                    height: `${(count / maxCount) * 100}%`,
                    backgroundColor: count > 0 ? accent : BORDER,
                    minHeight: 4,
                  }}
                />
              </View>
              <Text className="text-[9px] text-muted mt-2">
                {i === WEEKS - 1 ? 'NOW' : `-${WEEKS - 1 - i}w`}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <SideMenu visible={menuVisible} onClose={() => setMenuVisible(false)} />
    </ScrollView>
  );
}
