import { apiRequest } from "./client";
import { Exercise } from "./exercises";

export interface WorkoutSetInput {
  exerciseId: string;
  setOrder: number;
  reps: number;
  weight: number;
  restSeconds?: number;
}

export interface WorkoutSet extends WorkoutSetInput {
  id: string;
  workoutId: string;
  exercise: Exercise;
}

export interface Workout {
  id: string;
  userId: string;
  name: string;
  date: string;
  duration: number | null;
  notes: string | null;
  sets: WorkoutSet[];
}

export interface CreateWorkoutInput {
  name: string;
  date?: string;
  duration?: number;
  notes?: string;
  sets: WorkoutSetInput[];
}

export interface WorkoutStats {
  totalWorkouts: number;
  totalVolume: number;
  currentStreak: number;
}

export interface ProgressPoint {
  date: string;
  maxWeight: number;
}

export async function listWorkouts(params?: {
  from?: string;
  to?: string;
  limit?: number;
}): Promise<Workout[]> {
  const query = new URLSearchParams();
  if (params?.from) query.set("from", params.from);
  if (params?.to) query.set("to", params.to);
  if (params?.limit) query.set("limit", String(params.limit));
  const qs = query.toString();
  return apiRequest<Workout[]>(`/workouts${qs ? `?${qs}` : ""}`);
}

export async function getWorkout(id: string): Promise<Workout> {
  return apiRequest<Workout>(`/workouts/${id}`);
}

export async function createWorkout(input: CreateWorkoutInput): Promise<Workout> {
  return apiRequest<Workout>("/workouts", { method: "POST", body: input });
}

export async function deleteWorkout(id: string): Promise<void> {
  return apiRequest<void>(`/workouts/${id}`, { method: "DELETE" });
}

export async function getStats(): Promise<WorkoutStats> {
  return apiRequest<WorkoutStats>("/workouts/stats");
}

export async function getProgress(exerciseId: string): Promise<ProgressPoint[]> {
  return apiRequest<ProgressPoint[]>(
    `/workouts/progress?exerciseId=${encodeURIComponent(exerciseId)}`
  );
}
