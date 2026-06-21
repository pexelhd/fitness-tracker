import { workoutsApi, exercisesApi } from '@/lib/api';
import {
  WorkoutEntry,
  Exercise,
  CATEGORY_TO_GROUP,
  GROUP_TO_CATEGORY,
  ExerciseCategory,
} from '@/types/workout';

/**
 * Storage abstraction layer.
 * Backed by the real API (see lib/api/) instead of AsyncStorage.
 * Screens consume the same WorkoutEntry[] / Exercise[] shapes as before.
 */

function toWorkoutEntry(apiWorkout: {
  id: string;
  name: string;
  date: string;
  sets: { reps: number; weight: number; exercise: { id: string; name: string; category: string } }[];
}): WorkoutEntry {
  const firstSet = apiWorkout.sets[0];
  const category = (firstSet?.exercise.category ?? 'OTHER') as ExerciseCategory;

  return {
    id: apiWorkout.id,
    exercise: apiWorkout.name,
    exerciseId: firstSet?.exercise.id ?? '',
    group: CATEGORY_TO_GROUP[category] ?? 'Core',
    date: apiWorkout.date,
    sets: apiWorkout.sets.map((s) => ({
      reps: String(s.reps),
      weight: String(s.weight),
    })),
  };
}

export const WorkoutStorage = {
  async getAll(): Promise<WorkoutEntry[]> {
    const workouts = await workoutsApi.listWorkouts();
    return workouts.map(toWorkoutEntry);
  },

  async add(entry: WorkoutEntry): Promise<void> {
    await workoutsApi.createWorkout({
      name: entry.exercise,
      date: entry.date,
      sets: entry.sets.map((s, i) => ({
        exerciseId: entry.exerciseId,
        setOrder: i,
        reps: parseInt(s.reps, 10) || 0,
        weight: parseFloat(s.weight) || 0,
      })),
    });
  },

  async remove(id: string): Promise<void> {
    await workoutsApi.deleteWorkout(id);
  },

  async clear(): Promise<void> {
    // Not supported via the API by design (no bulk-delete-all endpoint).
    // Intentionally a no-op — left here so any old call sites don't crash.
  },
};

export const ExerciseStorage = {
  async getAll(): Promise<Exercise[]> {
    const exercises = await exercisesApi.listExercises();
    return exercises.map((e) => ({
      id: e.id,
      name: e.name,
      group: CATEGORY_TO_GROUP[e.category as ExerciseCategory] ?? 'Core',
    }));
  },

  async create(name: string, group: Exercise['group']): Promise<Exercise> {
    const category = GROUP_TO_CATEGORY[group];
    const created = await exercisesApi.createExercise(name, category);
    return {
      id: created.id,
      name: created.name,
      group: CATEGORY_TO_GROUP[created.category as ExerciseCategory] ?? 'Core',
    };
  },
};
