export type MuscleGroup =
  | 'Chest'
  | 'Back'
  | 'Legs'
  | 'Shoulders'
  | 'Arms'
  | 'Core'
  | 'Cardio';

export type Exercise = {
  name: string;
  group: MuscleGroup;
};

export type WorkoutEntry = {
  id: string;
  exercise: string;
  group: MuscleGroup;
  sets: string;
  reps: string;
  weight: string;
  date: string; // ISO string
};
