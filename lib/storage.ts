import AsyncStorage from '@react-native-async-storage/async-storage';
import { WorkoutEntry } from '@/types/workout';

const STORAGE_KEY = 'workouts';

/**
 * Storage abstraction layer.
 * Swap the implementation here for a real API later
 * without touching any screen/component code.
 */
export const WorkoutStorage = {
  async getAll(): Promise<WorkoutEntry[]> {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  },

  async add(entry: WorkoutEntry): Promise<void> {
    const all = await this.getAll();
    all.unshift(entry);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  },

  async remove(id: string): Promise<void> {
    const all = await this.getAll();
    const filtered = all.filter((w) => w.id !== id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  },

  async clear(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEY);
  },
};
