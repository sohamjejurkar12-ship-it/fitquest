import { z } from "zod";
import type { ActivityStatus, ActivityType, NormalizedActivity } from "./types";

export const simulatorInputSchema = z.object({
  type: z.enum(["STEPS", "RUN", "HEART_RATE_SPIKE"]),
  value: z.number().positive().max(120_000).optional(),
});

export const LEVEL_THRESHOLDS = [0, 330, 500, 600, 750, 900, 1100, 1300, 1550, 1800, 2100, 2400, 2750, 3100, 3500, 3900, 4350, 4800, 5300, 5800, 6350, 6900, 7500, 8100, 8750, 9400, 10100, 10800, 11550, 12300, 13100, 13900, 14750, 15600, 16500, 17400, 18350, 19300, 20300, 21300];

export function normalizeSimulatorInput(input: z.infer<typeof simulatorInputSchema>): NormalizedActivity {
  if (input.type === "STEPS") return { provider: "SIMULATOR", activityType: "STEPS", steps: input.value ?? 1000, timestamp: new Date() };
  if (input.type === "RUN") return { provider: "SIMULATOR", activityType: "RUN", durationMin: input.value ?? 30, distance: undefined, timestamp: new Date() } as NormalizedActivity;
  return { provider: "SIMULATOR", activityType: "HEART_RATE_SPIKE", heartRate: input.value ?? 165, timestamp: new Date() };
}

export function classifyActivity(activity: NormalizedActivity): ActivityStatus {
  if (activity.steps !== undefined && activity.steps > 60_000) return "SUSPICIOUS";
  if (activity.durationMin !== undefined && activity.durationMin > 360) return "SUSPICIOUS";
  if (activity.heartRate !== undefined && (activity.heartRate < 35 || activity.heartRate > 240)) return "SUSPICIOUS";
  return "VERIFIED";
}

export function calculateXp(activity: NormalizedActivity, status: ActivityStatus): number {
  if (status !== "VERIFIED") return 0;
  if (activity.activityType === "STEPS") return Math.min(140, Math.floor((activity.steps ?? 0) / 1000) * 20);
  if (activity.activityType === "RUN") return Math.min(180, Math.floor((activity.durationMin ?? 0) * 4));
  return 10;
}

export function calculateLevel(xpTotal: number): number {
  let level = 1;
  for (let index = 1; index < LEVEL_THRESHOLDS.length; index += 1) {
    if (xpTotal < LEVEL_THRESHOLDS[index]) break;
    level = index + 1;
  }
  return level;
}

export function getLevelProgress(xpTotal: number) {
  const level = calculateLevel(xpTotal);
  const currentThreshold = LEVEL_THRESHOLDS[level - 1] ?? 0;
  const nextThreshold = LEVEL_THRESHOLDS[level] ?? currentThreshold + 1000;
  const earned = Math.max(0, xpTotal - currentThreshold);
  const span = Math.max(1, nextThreshold - currentThreshold);
  return { level, currentThreshold, nextThreshold, earned, remaining: Math.max(0, nextThreshold - xpTotal), percent: Math.min(100, Math.round((earned / span) * 100)) };
}

export function calculateQuestProgress(current: number, activity: NormalizedActivity): number {
  if (activity.activityType === "STEPS") return Math.min(100, current + Math.round(((activity.steps ?? 0) / 20) * 1.4));
  if (activity.activityType === "RUN") return Math.min(100, current + Math.round(((activity.durationMin ?? 0) / 20) * 100));
  return current;
}

export type ActivityTypeForEngine = ActivityType;
