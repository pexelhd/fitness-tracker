import { useCallback, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { WorkoutStorage } from '@/lib/storage';
import { GROUP_COLORS } from '@/constants/exercises';
import { WorkoutEntry, MuscleGroup } from '@/types/workout';
import SideMenu from '@/components/SideMenu';
import CalendarModal from '@/components/CalendarModal';
import { useTheme } from '@/lib/theme-context';

const BORDER = '#2a2c33';
const MUTED = '#7a7f8e';

function isWithinLastDays(iso: string, days: number) {
  const date = new Date(iso).getTime();
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  return date >= cutoff;
}

function getLast7DaysCounts(workouts: WorkoutEntry[]) {
  const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const counts = new Array(7).fill(0);
  const today = new Date();

  workouts.forEach((w) => {
    const date = new Date(w.date);
    const diffDays = Math.floor((today.getTime() - date.getTime()) / 86400000);
    if (diffDays >= 0 && diffDays < 7) {
      const dayIndex = date.getDay();
      counts[dayIndex] += 1;
    }
  });

  return days.map((day, i) => ({ day, count: counts[i] }));
}

export default function StatsScreen() {
  const { accent } = useTheme();
  const [workouts, setWorkouts] = useState<WorkoutEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [menuVisible, setMenuVisible] = useState(false);
  const [calendarVisible, setCalendarVisible] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await WorkoutStorage.getAll();
      setWorkouts(data);
    } catch {
      Alert.alert('Error', 'Could not load stats. Check your connection.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const total = workouts.length;
  const thisWeek = workouts.filter((w) => isWithinLastDays(w.date, 7)).length;

  const groupCounts: Record<string, number> = {};
  workouts.forEach((w) => {
    groupCounts[w.group] = (groupCounts[w.group] || 0) + 1;
  });
  const sortedGroups = Object.entries(groupCounts).sort((a, b) => b[1] - a[1]);
  const topGroup = sortedGroups[0]?.[0] ?? '—';
  const maxGroupCount = sortedGroups[0]?.[1] ?? 1;

  const weekData = getLast7DaysCounts(workouts);
  const maxDayCount = Math.max(...weekData.map((d) => d.count), 1);

  const totalVolume = workouts.reduce(
    (sum, w) => sum + w.sets.reduce((s, set) => s + (parseFloat(set.reps) || 0) * (parseFloat(set.weight) || 0), 0),
    0
  );

  if (loading) {
    return (
      <View className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator color={accent} />
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-bg" contentContainerClassName="p-5 pt-16 pb-16">
      <View className="flex-row items-center gap-3 mb-1">
        <TouchableOpacity
          onPress={() => setMenuVisible(true)}
          className="w-8 h-8 rounded-lg bg-card items-center justify-center"
        >
          <Ionicons name="menu" size={22} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setCalendarVisible(true)}>
          <Text className="text-[11px] text-muted tracking-widest">
            {new Date().toLocaleDateString(undefined, {
              weekday: 'long',
              month: 'short',
              day: 'numeric',
            }).toUpperCase()}
          </Text>
        </TouchableOpacity>
      </View>
      <Text className="text-2xl font-bold text-white mb-5 mt-2">Your Stats</Text>

      <View className="flex-row gap-3 mb-3">
        <View className="flex-1 bg-card rounded-2xl p-4 border border-border">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-[10px] text-muted tracking-wider">WORKOUTS</Text>
            <View className="w-6.5 h-6.5 rounded-lg items-center justify-center" style={{ backgroundColor: accent + '20' }}>
              <Ionicons name="barbell" size={13} color={accent} />
            </View>
          </View>
          <Text className="text-3xl font-bold text-white">{total}</Text>
          <Text className="text-[11px] text-muted mt-0.5">all time</Text>
        </View>

        <View className="flex-1 bg-card rounded-2xl p-4 border border-border">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-[10px] text-muted tracking-wider">THIS WEEK</Text>
            <View className="w-6.5 h-6.5 rounded-lg items-center justify-center" style={{ backgroundColor: '#f9731620' }}>
              <Ionicons name="flame" size={13} color="#f97316" />
            </View>
          </View>
          <Text className="text-3xl font-bold text-white">{thisWeek}</Text>
          <Text className="text-[11px] text-muted mt-0.5">logged</Text>
        </View>
      </View>

      <View className="bg-card rounded-2xl p-4 border border-border mb-3">
        <View className="flex-row justify-between items-center mb-1">
          <Text className="text-[10px] text-muted tracking-wider">TOTAL VOLUME</Text>
          <View className="w-6.5 h-6.5 rounded-lg items-center justify-center" style={{ backgroundColor: '#22c55e20' }}>
            <Ionicons name="trending-up" size={13} color="#22c55e" />
          </View>
        </View>
        <Text className="text-3xl font-bold text-white">{totalVolume.toLocaleString()}</Text>
        <Text className="text-[11px] text-muted mt-0.5">kg lifted (reps × weight)</Text>
      </View>

      <View className="bg-card rounded-2xl p-[18px] border border-border mb-4">
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-sm font-bold text-white">Weekly Activity</Text>
          <Text className="text-[11px] text-muted">Sun – Sat</Text>
        </View>
        <View className="flex-row justify-between h-[110px] items-end">
          {weekData.map(({ day, count }) => (
            <View key={day} className="items-center flex-1">
              <View className="w-3.5 h-20 justify-end">
                <View
                  className="w-3.5 rounded"
                  style={{
                    height: `${(count / maxDayCount) * 100}%`,
                    backgroundColor: count > 0 ? accent : BORDER,
                    minHeight: 4,
                  }}
                />
              </View>
              <Text className="text-[9px] text-muted mt-2">{day}</Text>
            </View>
          ))}
        </View>
      </View>

      <View className="bg-card rounded-2xl p-[18px] border border-border mb-4">
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-sm font-bold text-white">Most Trained</Text>
        </View>
        <View className="flex-row items-center gap-2.5">
          <View
            className="w-3.5 h-3.5 rounded-full"
            style={{ backgroundColor: GROUP_COLORS[topGroup as MuscleGroup] ?? MUTED }}
          />
          <Text className="text-xl font-bold text-white">{topGroup}</Text>
        </View>
      </View>

      <View className="bg-card rounded-2xl p-[18px] border border-border mb-4">
        <Text className="text-sm font-bold text-white">Breakdown by Muscle Group</Text>
        <View className="mt-3">
          {sortedGroups.length === 0 ? (
            <Text className="text-muted text-sm">
              No data yet — log a few workouts to see your breakdown here.
            </Text>
          ) : (
            sortedGroups.map(([group, count]) => (
              <View key={group} className="mb-3.5">
                <View className="flex-row items-center mb-1.5">
                  <View
                    className="w-2 h-2 rounded-full mr-2"
                    style={{ backgroundColor: GROUP_COLORS[group as MuscleGroup] }}
                  />
                  <Text className="text-[13px] text-gray-200 flex-1">{group}</Text>
                  <Text className="text-xs text-muted">{count}</Text>
                </View>
                <View className="h-1.5 bg-border rounded-full overflow-hidden">
                  <View
                    className="h-full rounded-full"
                    style={{
                      width: `${(count / maxGroupCount) * 100}%`,
                      backgroundColor: GROUP_COLORS[group as MuscleGroup],
                    }}
                  />
                </View>
              </View>
            ))
          )}
        </View>
      </View>

      <SideMenu visible={menuVisible} onClose={() => setMenuVisible(false)} />
      <CalendarModal visible={calendarVisible} onClose={() => setCalendarVisible(false)} />
    </ScrollView>
  );
}
