export type MuscleGroup =
  | 'Chest'
  | 'Back'
  | 'Legs'
  | 'Shoulders'
  | 'Arms'
  | 'Core'
  | 'Cardio';

// Maps the backend's uppercase category enum to the app's display labels
export type ExerciseCategory =
  | 'CHEST'
  | 'BACK'
  | 'LEGS'
  | 'SHOULDERS'
  | 'ARMS'
  | 'CORE'
  | 'CARDIO'
  | 'FULL_BODY'
  | 'OTHER';

export const CATEGORY_TO_GROUP: Record<ExerciseCategory, MuscleGroup> = {
  CHEST: 'Chest',
  BACK: 'Back',
  LEGS: 'Legs',
  SHOULDERS: 'Shoulders',
  ARMS: 'Arms',
  CORE: 'Core',
  CARDIO: 'Cardio',
  FULL_BODY: 'Chest', // fallback bucket, unused by current seed data
  OTHER: 'Core', // fallback bucket, unused by current seed data
};

export const GROUP_TO_CATEGORY: Record<MuscleGroup, ExerciseCategory> = {
  Chest: 'CHEST',
  Back: 'BACK',
  Legs: 'LEGS',
  Shoulders: 'SHOULDERS',
  Arms: 'ARMS',
  Core: 'CORE',
  Cardio: 'CARDIO',
};

// A single exercise as returned by the backend
export type Exercise = {
  id: string;
  name: string;
  group: MuscleGroup;
};

// One individual set within a logged exercise — this is the detailed,
// backend-aligned shape (each set can have its own reps/weight)
export type SetInput = {
  reps: string;
  weight: string;
};

// A single logged exercise session, containing one or more sets.
// This is the shape used throughout the app's screens.
export type WorkoutEntry = {
  id: string;
  exercise: string;
  exerciseId: string;
  group: MuscleGroup;
  sets: SetInput[];
  date: string; // ISO string
};
