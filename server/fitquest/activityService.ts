import { randomUUID } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { calculateLevel, calculateQuestProgress, calculateXp, classifyActivity, normalizeSimulatorInput, simulatorInputSchema } from "./engines";
import type { ActivityOutcome, ActivityRecord } from "./types";

// Demo repository for the current hackathon preview. Replace these Maps with Drizzle/PostgreSQL persistence.
const activitiesByUser = new Map<number, ActivityRecord[]>();
const profileByUser = new Map<number, { xpTotal: number; questProgress: number; streak: number }>();

function getProfile(userId: number) {
  const profile = profileByUser.get(userId) ?? { xpTotal: 2480, questProgress: 70, streak: 14 };
  profileByUser.set(userId, profile);
  return profile;
}

export function simulateActivity(userId: number, rawInput: unknown): ActivityOutcome {
  const input = simulatorInputSchema.parse(rawInput);
  const normalized = normalizeSimulatorInput(input);
  const status = classifyActivity(normalized);
  const xpAwarded = calculateXp(normalized, status);
  const profile = getProfile(userId);
  const activities = activitiesByUser.get(userId) ?? [];

  const duplicateKey = `${normalized.provider}:${normalized.activityType}:${normalized.steps ?? normalized.durationMin ?? normalized.heartRate}:${normalized.timestamp.toISOString().slice(0, 16)}`;
  if (activities.some((activity) => activity.externalId === duplicateKey)) {
    throw new TRPCError({ code: "CONFLICT", message: "Duplicate activity record." });
  }

  const activity: ActivityRecord = {
    ...normalized,
    externalId: duplicateKey,
    id: randomUUID(),
    userId,
    status,
    xpAwarded,
    createdAt: new Date(),
  };
  activities.unshift(activity);
  activitiesByUser.set(userId, activities);

  // Trusted server-side progression. Rejected/suspicious activities never award XP.
  if (status === "VERIFIED") {
    profile.xpTotal += xpAwarded;
    profile.questProgress = calculateQuestProgress(profile.questProgress, normalized);
  }
  return {
    activity,
    xpTotal: profile.xpTotal,
    level: calculateLevel(profile.xpTotal),
    questProgress: profile.questProgress,
    streak: profile.streak,
  };
}

export function listActivities(userId: number) {
  return activitiesByUser.get(userId) ?? [];
}

export function getDashboardProgress(userId: number) {
  const profile = getProfile(userId);
  return { ...profile, level: calculateLevel(profile.xpTotal) };
}
