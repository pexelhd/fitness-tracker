import { apiRequest } from "./client";

export type AchievementType =
  | "WORKOUT_COUNT"
  | "STREAK"
  | "PERSONAL_RECORD"
  | "VOLUME_MILESTONE"
  | "CONSISTENCY";

export interface Achievement {
  id: string;
  userId: string;
  type: AchievementType;
  title: string;
  unlockedAt: string;
  metadata: Record<string, unknown> | null;
}

export async function listAchievements(): Promise<Achievement[]> {
  return apiRequest<Achievement[]>("/achievements");
}
