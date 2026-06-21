import { useCallback, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { WorkoutStorage } from '@/lib/storage';
import { WorkoutEntry } from '@/types/workout';
import SideMenu from '@/components/SideMenu';
import { useTheme } from '@/lib/theme-context';

type Badge = {
  id: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  unlocked: (workouts: WorkoutEntry[]) => boolean;
};

const badges: Badge[] = [
  { id: 'first', title: 'First Step', description: 'Log your first workout', icon: 'footsteps', unlocked: (w) => w.length >= 1 },
  { id: 'five', title: 'Getting Started', description: 'Log 5 workouts', icon: 'leaf', unlocked: (w) => w.length >= 5 },
  { id: 'ten', title: 'Committed', description: 'Log 10 workouts', icon: 'shield-checkmark', unlocked: (w) => w.length >= 10 },
  { id: 'twentyfive', title: 'Dedicated', description: 'Log 25 workouts', icon: 'medal', unlocked: (w) => w.length >= 25 },
  { id: 'fifty', title: 'Iron Will', description: 'Log 50 workouts', icon: 'trophy', unlocked: (w) => w.length >= 50 },
  {
    id: 'allgroups',
    title: 'Well Rounded',
    description: 'Train every muscle group at least once',
    icon: 'shapes',
    unlocked: (w) => new Set(w.map((e) => e.group)).size >= 7,
  },
];

export default function AchievementsScreen() {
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
          Alert.alert('Error', 'Could not load achievements. Check your connection.');
        } finally {
          setLoading(false);
        }
      })();
    }, [])
  );

  const unlockedCount = badges.filter((b) => b.unlocked(workouts)).length;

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

      <Text className="text-3xl font-bold text-white mt-3">Achievements</Text>
      <Text className="text-sm text-muted mb-5 mt-1">
        {unlockedCount} of {badges.length} unlocked
      </Text>

      {badges.map((badge) => {
        const isUnlocked = badge.unlocked(workouts);
        return (
          <View
            key={badge.id}
            className="flex-row items-center gap-3 bg-card border border-border rounded-2xl p-4 mb-3"
            style={{ opacity: isUnlocked ? 1 : 0.5 }}
          >
            <View
              className="w-12 h-12 rounded-full items-center justify-center"
              style={{ backgroundColor: isUnlocked ? accent + '20' : '#2a2c33' }}
            >
              <Ionicons name={badge.icon} size={22} color={isUnlocked ? accent : '#7a7f8e'} />
            </View>
            <View className="flex-1">
              <Text className="text-white text-[15px] font-semibold">{badge.title}</Text>
              <Text className="text-muted text-xs mt-0.5">{badge.description}</Text>
            </View>
            {isUnlocked && <Ionicons name="checkmark-circle" size={20} color={accent} />}
          </View>
        );
      })}

      <SideMenu visible={menuVisible} onClose={() => setMenuVisible(false)} />
    </ScrollView>
  );
}
