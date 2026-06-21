// Static exercise list removed — exercises now come from the backend
// (see lib/storage.ts ExerciseStorage). This file now only keeps the
// color mapping used for muscle-group badges throughout the UI.

export const GROUP_COLORS: Record<string, string> = {
  Chest: '#ef4444',
  Back: '#3b82f6',
  Legs: '#22c55e',
  Shoulders: '#f59e0b',
  Arms: '#a855f7',
  Core: '#06b6d4',
  Cardio: '#ec4899',
};
