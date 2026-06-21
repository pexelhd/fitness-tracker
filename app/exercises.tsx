import { useCallback, useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { ExerciseStorage } from '@/lib/storage';
import { GROUP_COLORS } from '@/constants/exercises';
import { Exercise, MuscleGroup } from '@/types/workout';
import SideMenu from '@/components/SideMenu';
import { useTheme } from '@/lib/theme-context';

const groups: ('All' | MuscleGroup)[] = ['All', 'Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Cardio'];

export default function ExercisesScreen() {
  const router = useRouter();
  const { accent } = useTheme();
  const [filter, setFilter] = useState<'All' | MuscleGroup>('All');
  const [menuVisible, setMenuVisible] = useState(false);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const list = await ExerciseStorage.getAll();
      setExercises(list);
    } catch {
      Alert.alert('Error', 'Could not load exercises. Check your connection.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const filtered = useMemo(() => {
    if (filter === 'All') return exercises;
    return exercises.filter((e) => e.group === filter);
  }, [filter, exercises]);

  const handlePickExercise = (name: string) => {
    router.push({ pathname: '/', params: { exercise: name } });
  };

  return (
    <View className="flex-1 bg-bg pt-16 px-5">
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

      <Text className="text-3xl font-bold text-white mt-3">Exercises</Text>
      <Text className="text-sm text-muted mb-4 mt-1">Tap an exercise to start logging it</Text>

      <View className="h-11 mb-2">
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={groups}
          keyExtractor={(item) => item}
          contentContainerClassName="gap-2 items-center"
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => setFilter(item)}
              className="px-3.5 py-2 rounded-full border"
              style={{
                backgroundColor: filter === item ? accent : '#181a1f',
                borderColor: filter === item ? accent : '#3a3d45',
              }}
            >
              <Text
                className="text-xs font-semibold"
                style={{ color: filter === item ? '#0e0f12' : '#e5e5e5' }}
              >
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={accent} />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerClassName="pb-10 pt-2"
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => handlePickExercise(item.name)}
              className="flex-row items-center gap-3 bg-card border border-border rounded-xl px-4 py-3.5 mb-2.5"
            >
              <View
                className="w-9 h-9 rounded-lg items-center justify-center"
                style={{ backgroundColor: GROUP_COLORS[item.group] + '20' }}
              >
                <Ionicons name="barbell" size={16} color={GROUP_COLORS[item.group]} />
              </View>
              <View className="flex-1">
                <Text className="text-white text-[15px] font-medium">{item.name}</Text>
                <Text className="text-muted text-xs mt-0.5">{item.group}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#7a7f8e" />
            </TouchableOpacity>
          )}
        />
      )}

      <SideMenu visible={menuVisible} onClose={() => setMenuVisible(false)} />
    </View>
  );
}
