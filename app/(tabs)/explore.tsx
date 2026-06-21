import { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { WorkoutStorage } from '@/lib/storage';
import { GROUP_COLORS } from '@/constants/exercises';
import { WorkoutEntry } from '@/types/workout';
import SideMenu from '@/components/SideMenu';
import CalendarModal from '@/components/CalendarModal';

const BG = '#0e0f12';
const CARD = '#181a1f';
const BORDER = '#2a2c33';
const MUTED = '#7a7f8e';

type Section = {
  title: string;
  data: WorkoutEntry[];
};

function groupByDate(workouts: WorkoutEntry[]): Section[] {
  const groups: Record<string, WorkoutEntry[]> = {};

  workouts.forEach((w) => {
    const dateKey = new Date(w.date).toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
    if (!groups[dateKey]) groups[dateKey] = [];
    groups[dateKey].push(w);
  });

  return Object.entries(groups).map(([title, data]) => ({ title, data }));
}

function summarizeSets(entry: WorkoutEntry): string {
  const count = entry.sets.length;
  const allSameReps = entry.sets.every((s) => s.reps === entry.sets[0].reps);
  const allSameWeight = entry.sets.every((s) => s.weight === entry.sets[0].weight);

  if (allSameReps && allSameWeight) {
    const w = entry.sets[0]?.weight ?? '0';
    return `${count} set${count !== 1 ? 's' : ''} × ${entry.sets[0]?.reps ?? 0} reps${w !== '0' ? `  •  ${w} kg` : ''}`;
  }

  // Mixed sets — show each one compactly
  return entry.sets
    .map((s) => (s.weight !== '0' ? `${s.reps}×${s.weight}kg` : `${s.reps} reps`))
    .join(', ');
}

export default function HistoryScreen() {
  const [workouts, setWorkouts] = useState<WorkoutEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [menuVisible, setMenuVisible] = useState(false);
  const [calendarVisible, setCalendarVisible] = useState(false);

  const loadWorkouts = useCallback(async () => {
    try {
      setLoading(true);
      const data = await WorkoutStorage.getAll();
      setWorkouts(data);
    } catch {
      Alert.alert('Error', 'Could not load workout history. Check your connection.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadWorkouts();
    }, [loadWorkouts])
  );

  const handleDelete = (id: string) => {
    Alert.alert('Delete entry', 'Remove this workout from your history?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await WorkoutStorage.remove(id);
            loadWorkouts();
          } catch {
            Alert.alert('Error', 'Could not delete this workout. Please try again.');
          }
        },
      },
    ]);
  };

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
    });

  const sections = groupByDate(workouts);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => setMenuVisible(true)} style={styles.menuButton}>
          <Ionicons name="menu" size={22} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setCalendarVisible(true)}>
          <Text style={styles.dateLabel}>
            {new Date().toLocaleDateString(undefined, {
              weekday: 'long',
              month: 'short',
              day: 'numeric',
            }).toUpperCase()}
          </Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.title}>History</Text>
      <Text style={styles.subtitle}>
        {workouts.length} workout{workouts.length !== 1 ? 's' : ''} logged
      </Text>

      {loading ? (
        <View style={styles.emptyWrap}>
          <ActivityIndicator color={MUTED} />
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Ionicons name="barbell-outline" size={40} color={BORDER} />
              <Text style={styles.empty}>
                No workouts logged yet.{'\n'}Go to Log Workout to add one!
              </Text>
            </View>
          }
          renderSectionHeader={({ section }) => (
            <Text style={styles.sectionHeader}>{section.title}</Text>
          )}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onLongPress={() => handleDelete(item.id)}
            >
              <View
                style={[styles.groupBar, { backgroundColor: GROUP_COLORS[item.group] }]}
              />
              <View style={styles.cardContent}>
                <View style={styles.cardHeader}>
                  <Text style={styles.exercise}>{item.exercise}</Text>
                  <Text style={styles.time}>{formatTime(item.date)}</Text>
                </View>
                <Text style={styles.details}>{summarizeSets(item)}</Text>
                <Text style={styles.groupLabel}>{item.group}</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}

      <SideMenu visible={menuVisible} onClose={() => setMenuVisible(false)} />
      <CalendarModal visible={calendarVisible} onClose={() => setCalendarVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 20,
    backgroundColor: BG,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  menuButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: CARD,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateLabel: {
    fontSize: 11,
    color: MUTED,
    letterSpacing: 1.5,
    fontFamily: 'Courier',
  },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginTop: 8 },
  subtitle: { fontSize: 14, color: MUTED, marginBottom: 16, marginTop: 4 },
  list: { paddingBottom: 40 },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '700',
    color: MUTED,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 16,
    marginBottom: 8,
    fontFamily: 'Courier',
  },
  emptyWrap: { alignItems: 'center', marginTop: 60 },
  empty: {
    textAlign: 'center',
    color: MUTED,
    marginTop: 12,
    fontSize: 14,
    lineHeight: 20,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: CARD,
    borderRadius: 12,
    marginBottom: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: BORDER,
  },
  groupBar: { width: 5 },
  cardContent: { flex: 1, padding: 14 },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  exercise: { fontSize: 16, fontWeight: '600', color: '#fff' },
  time: { fontSize: 12, color: MUTED, fontFamily: 'Courier' },
  details: { fontSize: 14, color: '#ccc', marginTop: 2 },
  groupLabel: { fontSize: 12, color: MUTED, marginTop: 4 },
});
