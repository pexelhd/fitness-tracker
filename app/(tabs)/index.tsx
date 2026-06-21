import { useEffect, useState } from 'react';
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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { WorkoutStorage } from '@/lib/storage';
import { EXERCISES, GROUP_COLORS } from '@/constants/exercises';
import { Exercise, WorkoutEntry } from '@/types/workout';
import SideMenu from '@/components/SideMenu';
import RestTimer from '@/components/RestTimer';
import { useTheme } from '@/lib/theme-context';

const MUTED = '#7a7f8e';

export default function LogWorkoutScreen() {
  const router = useRouter();
  const { accent } = useTheme();
  const params = useLocalSearchParams<{ exercise?: string }>();
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [sets, setSets] = useState('');
  const [reps, setReps] = useState('');
  const [weight, setWeight] = useState('');
  const [timerStarted, setTimerStarted] = useState(false);

  useEffect(() => {
    if (params.exercise) {
      const match = EXERCISES.find((e) => e.name === params.exercise);
      if (match) {
        setSelectedExercise(match);
        router.setParams({ exercise: undefined });
      }
    }
  }, [params.exercise]);

  const handleSave = async () => {
    if (!selectedExercise || !sets.trim() || !reps.trim()) {
      Alert.alert('Missing info', 'Please choose an exercise and fill in sets and reps.');
      return;
    }

    const entry: WorkoutEntry = {
      id: Date.now().toString(),
      exercise: selectedExercise.name,
      group: selectedExercise.group,
      sets: sets.trim(),
      reps: reps.trim(),
      weight: weight.trim() || '0',
      date: new Date().toISOString(),
    };

    try {
      await WorkoutStorage.add(entry);
      setSelectedExercise(null);
      setSets('');
      setReps('');
      setWeight('');
      setTimerStarted(false);
      Alert.alert('Saved!', `${entry.exercise} logged successfully.`);
    } catch {
      Alert.alert('Error', 'Could not save workout. Please try again.');
    }
  };

  const totalSets = Math.max(parseInt(sets || '1', 10) || 1, 1);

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
          <Text className="text-[11px] text-muted tracking-widest">
            {new Date().toLocaleDateString(undefined, {
              weekday: 'long',
              month: 'short',
              day: 'numeric',
            }).toUpperCase()}
          </Text>
        </View>
        <Text className="text-3xl font-bold text-white">Log Workout</Text>
        <Text className="text-sm text-muted mb-6 mt-1">Pick an exercise and track your sets</Text>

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

          <View className="flex-row gap-3">
            <View className="flex-1 mb-4">
              <Text className="text-[11px] font-semibold text-muted mb-2 tracking-wider">SETS</Text>
              <TextInput
                className="border border-border rounded-xl px-4 py-3 text-base bg-card text-white"
                placeholder="3"
                placeholderTextColor={MUTED}
                keyboardType="numeric"
                value={sets}
                onChangeText={setSets}
                editable={!timerStarted}
              />
            </View>
            <View className="flex-1 mb-4">
              <Text className="text-[11px] font-semibold text-muted mb-2 tracking-wider">REPS</Text>
              <TextInput
                className="border border-border rounded-xl px-4 py-3 text-base bg-card text-white"
                placeholder="10"
                placeholderTextColor={MUTED}
                keyboardType="numeric"
                value={reps}
                onChangeText={setReps}
                editable={!timerStarted}
              />
            </View>
          </View>

          <View className="mb-4">
            <Text className="text-[11px] font-semibold text-muted mb-2 tracking-wider">
              WEIGHT (KG) — OPTIONAL
            </Text>
            <TextInput
              className="border border-border rounded-xl px-4 py-3 text-base bg-card text-white"
              placeholder="20"
              placeholderTextColor={MUTED}
              keyboardType="numeric"
              value={weight}
              onChangeText={setWeight}
              editable={!timerStarted}
            />
          </View>
        </View>

        {selectedExercise && sets.trim() && (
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
          style={{ backgroundColor: accent }}
          onPress={handleSave}
        >
          <Ionicons name="checkmark-circle" size={20} color="#0e0f12" />
          <Text className="text-bg text-base font-bold">Save Workout</Text>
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
          <FlatList
            data={EXERCISES}
            keyExtractor={(item) => item.name}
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
        </View>
      </Modal>

      <SideMenu visible={menuVisible} onClose={() => setMenuVisible(false)} />
    </KeyboardAvoidingView>
  );
}
