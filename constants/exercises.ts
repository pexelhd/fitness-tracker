import { Exercise } from '@/types/workout';

export const EXERCISES: Exercise[] = [
  { name: 'Bench Press', group: 'Chest' },
  { name: 'Push Up', group: 'Chest' },
  { name: 'Incline Dumbbell Press', group: 'Chest' },
  { name: 'Pull Up', group: 'Back' },
  { name: 'Deadlift', group: 'Back' },
  { name: 'Bent Over Row', group: 'Back' },
  { name: 'Squat', group: 'Legs' },
  { name: 'Lunges', group: 'Legs' },
  { name: 'Leg Press', group: 'Legs' },
  { name: 'Overhead Press', group: 'Shoulders' },
  { name: 'Lateral Raise', group: 'Shoulders' },
  { name: 'Bicep Curl', group: 'Arms' },
  { name: 'Tricep Dip', group: 'Arms' },
  { name: 'Plank', group: 'Core' },
  { name: 'Crunches', group: 'Core' },
  { name: 'Running', group: 'Cardio' },
  { name: 'Walking', group: 'Cardio' },
  { name: 'Cycling', group: 'Cardio' },
];

export const GROUP_COLORS: Record<string, string> = {
  Chest: '#ef4444',
  Back: '#3b82f6',
  Legs: '#22c55e',
  Shoulders: '#f59e0b',
  Arms: '#a855f7',
  Core: '#06b6d4',
  Cardio: '#ec4899',
};
