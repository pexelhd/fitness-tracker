import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Modal,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { WorkoutStorage, ExerciseStorage } from '@/lib/storage';
import { GROUP_COLORS } from '@/constants/exercises';
import { Exercise, WorkoutEntry, SetInput } from '@/types/workout';
import SideMenu from '@/components/SideMenu';
import RestTimer from '@/components/RestTimer';
import { useTheme } from '@/lib/theme-context';
import CalendarModal from '@/components/CalendarModal';

const MUTED = '#7a7f8e';

export default function LogWorkoutScreen() {
  const router = useRouter();
  const { accent } = useTheme();
  const params = useLocalSearchParams<{ exercise?: string }>();

  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loadingExercises, setLoadingExercises] = useState(true);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [sets, setSets] = useState<SetInput[]>([{ reps: '', weight: '' }]);
  const [timerStarted, setTimerStarted] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadExercises = useCallback(async () => {
    try {
      setLoadingExercises(true);
      const list = await ExerciseStorage.getAll();
      setExercises(list);
    } catch {
      Alert.alert('Error', 'Could not load exercises. Check your connection.');
    } finally {
      setLoadingExercises(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadExercises();
    }, [loadExercises])
  );

  useEffect(() => {
    if (params.exercise && exercises.length > 0) {
      const match = exercises.find((e) => e.name === params.exercise);
      if (match) {
        setSelectedExercise(match);
        router.setParams({ exercise: undefined });
      }
    }
  }, [params.exercise, exercises]);

  const updateSet = (index: number, field: keyof SetInput, value: string) => {
    setSets((prev) => prev.map((s, i) => (i === index ? { ...s, [field]: value } : s)));
  };

  const addSet = () => {
    setSets((prev) => {
      const last = prev[prev.length - 1];
      return [...prev, { reps: last?.reps ?? '', weight: last?.weight ?? '' }];
    });
  };

  const removeSet = (index: number) => {
    setSets((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  };

  const handleSave = async () => {
    if (!selectedExercise) {
      Alert.alert('Missing info', 'Please choose an exercise.');
      return;
    }
    const incomplete = sets.some((s) => !s.reps.trim());
    if (incomplete) {
      Alert.alert('Missing info', 'Please fill in reps for every set.');
      return;
    }

    const entry: WorkoutEntry = {
      id: Date.now().toString(),
      exercise: selectedExercise.name,
      exerciseId: selectedExercise.id,
      group: selectedExercise.group,
      sets: sets.map((s) => ({ reps: s.reps.trim(), weight: s.weight.trim() || '0' })),
      date: new Date().toISOString(),
    };

    setSaving(true);
    try {
      await WorkoutStorage.add(entry);
      setSelectedExercise(null);
      setSets([{ reps: '', weight: '' }]);
      setTimerStarted(false);
      Alert.alert('Saved!', `${entry.exercise} logged successfully.`);
    } catch {
      Alert.alert('Error', 'Could not save workout. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const totalSets = Math.max(sets.length, 1);

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-bg"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerClassName="p-5 pt-16 grow">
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
        <Text className="text-3xl font-bold text-white">Log Workout</Text>
        <Text className="text-sm text-muted mb-6 mt-1">Pick an exercise and track each set</Text>

        <View pointerEvents={timerStarted ? 'none' : 'auto'} style={{ opacity: timerStarted ? 0.35 : 1 }}>
          <View className="mb-4">
            <Text className="text-[11px] font-semibold text-muted mb-2 tracking-wider">EXERCISE</Text>
            <TouchableOpacity
              className="border border-border rounded-xl px-4 py-4 bg-card flex-row justify-between items-center"
              onPress={() => setPickerVisible(true)}
            >
              {selectedExercise ? (
                <View className="flex-row items-center gap-2">
                  <View
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: GROUP_COLORS[selectedExercise.group] }}
                  />
                  <Text className="text-white text-base font-medium">{selectedExercise.name}</Text>
                </View>
              ) : (
                <Text className="text-muted text-base">Select an exercise</Text>
              )}
              <Ionicons name="chevron-down" size={18} color={MUTED} />
            </TouchableOpacity>
          </View>

          <View className="mb-2">
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-[11px] font-semibold text-muted tracking-wider">SETS</Text>
              <TouchableOpacity
                onPress={addSet}
                className="flex-row items-center gap-1 px-2.5 py-1 rounded-lg"
                style={{ backgroundColor: accent + '20' }}
              >
                <Ionicons name="add" size={14} color={accent} />
                <Text className="text-xs font-semibold" style={{ color: accent }}>Add Set</Text>
              </TouchableOpacity>
            </View>

            {sets.map((set, index) => (
              <View key={index} className="flex-row items-center gap-2 mb-2.5">
                <View className="w-7 h-10 items-center justify-center">
                  <Text className="text-muted text-xs font-bold">{index + 1}</Text>
                </View>
                <View className="flex-1">
                  <TextInput
                    className="border border-border rounded-xl px-3 py-3 text-sm bg-card text-white"
                    placeholder="Reps"
                    placeholderTextColor={MUTED}
                    keyboardType="numeric"
                    value={set.reps}
                    onChangeText={(v) => updateSet(index, 'reps', v)}
                    editable={!timerStarted}
                  />
                </View>
                <View className="flex-1">
                  <TextInput
                    className="border border-border rounded-xl px-3 py-3 text-sm bg-card text-white"
                    placeholder="Weight (kg)"
                    placeholderTextColor={MUTED}
                    keyboardType="numeric"
                    value={set.weight}
                    onChangeText={(v) => updateSet(index, 'weight', v)}
                    editable={!timerStarted}
                  />
                </View>
                <TouchableOpacity
                  onPress={() => removeSet(index)}
                  disabled={sets.length <= 1 || timerStarted}
                  className="w-9 h-9 items-center justify-center"
                  style={{ opacity: sets.length <= 1 ? 0.3 : 1 }}
                >
                  <Ionicons name="close-circle" size={20} color={MUTED} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

        {selectedExercise && sets.length > 0 && (
          <View className="bg-card border border-border rounded-2xl py-6 mb-4 items-center">
            <RestTimer
              totalSets={totalSets}
              size={200}
              strokeWidth={12}
              onStartedChange={setTimerStarted}
            />
          </View>
        )}

        <TouchableOpacity
          className="rounded-xl py-4 items-center mt-1 flex-row justify-center gap-2"
          style={{ backgroundColor: accent, opacity: saving ? 0.6 : 1 }}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#0e0f12" />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={20} color="#0e0f12" />
              <Text className="text-bg text-base font-bold">Save Workout</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>

      <Modal
        visible={pickerVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setPickerVisible(false)}
      >
        <View className="flex-1 bg-bg pt-5">
          <View className="flex-row justify-between items-center px-5 pb-4 border-b border-border">
            <Text className="text-xl font-bold text-white">Choose Exercise</Text>
            <TouchableOpacity onPress={() => setPickerVisible(false)}>
              <Ionicons name="close" size={26} color="#fff" />
            </TouchableOpacity>
          </View>
          {loadingExercises ? (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator color={accent} />
            </View>
          ) : (
            <FlatList
              data={exercises}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  className="flex-row items-center gap-3 px-5 py-4 border-b border-border"
                  onPress={() => {
                    setSelectedExercise(item);
                    setPickerVisible(false);
                  }}
                >
                  <View
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: GROUP_COLORS[item.group] }}
                  />
                  <View>
                    <Text className="text-base font-medium text-white">{item.name}</Text>
                    <Text className="text-[13px] text-muted mt-0.5">{item.group}</Text>
                  </View>
                </TouchableOpacity>
              )}
            />
          )}
        </View>
      </Modal>

      <SideMenu visible={menuVisible} onClose={() => setMenuVisible(false)} />
      <CalendarModal visible={calendarVisible} onClose={() => setCalendarVisible(false)} />
    </KeyboardAvoidingView>
  );
}
