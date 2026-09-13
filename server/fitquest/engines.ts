import { z } from "zod";
import type { ActivityStatus, ActivityType, NormalizedActivity } from "./types";

export const simulatorInputSchema = z.object({
  type: z.enum(["STEPS", "RUN", "HEART_RATE_SPIKE"]),
  value: z.number().positive().max(120_000).optional(),
});

export function normalizeSimulatorInput(input: z.infer<typeof simulatorInputSchema>): NormalizedActivity {
  if (input.type === "STEPS") {
    return { provider: "SIMULATOR", activityType: "STEPS", steps: input.value ?? 1000, timestamp: new Date() };
  }
  if (input.type === "RUN") {
    return { provider: "SIMULATOR", activityType: "RUN", durationMin: input.value ?? 30, distance: undefined, timestamp: new Date() } as NormalizedActivity;
  }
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
  return Math.max(1, Math.floor(xpTotal / 3000) + 1);
}

export function calculateQuestProgress(current: number, activity: NormalizedActivity): number {
  if (activity.activityType === "STEPS") return Math.min(100, current + Math.round(((activity.steps ?? 0) / 20) * 1.4));
  if (activity.activityType === "RUN") return Math.min(100, current + Math.round(((activity.durationMin ?? 0) / 20) * 100));
  return current;
}
