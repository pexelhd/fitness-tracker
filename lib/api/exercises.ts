import { apiRequest } from "./client";

export type ExerciseCategory =
  | "CHEST"
  | "BACK"
  | "LEGS"
  | "SHOULDERS"
  | "ARMS"
  | "CORE"
  | "CARDIO"
  | "FULL_BODY"
  | "OTHER";

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  isCustom: boolean;
  userId: string | null;
}

export async function listExercises(): Promise<Exercise[]> {
  return apiRequest<Exercise[]>("/exercises");
}

export async function createExercise(
  name: string,
  category: ExerciseCategory = "OTHER"
): Promise<Exercise> {
  return apiRequest<Exercise>("/exercises", { method: "POST", body: { name, category } });
}

export async function deleteExercise(id: string): Promise<void> {
  return apiRequest<void>(`/exercises/${id}`, { method: "DELETE" });
}
