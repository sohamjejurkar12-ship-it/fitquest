import { randomUUID } from "node:crypto";
import { desc, eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { activities, fitnessProfiles } from "../../drizzle/schema";
import { getDb } from "../db";
import { calculateLevel, calculateQuestProgress, calculateXp, classifyActivity, getLevelProgress, normalizeSimulatorInput, simulatorInputSchema } from "./engines";
import type { ActivityOutcome, ActivityRecord } from "./types";

const requireDb = async () => {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database is unavailable." });
  return db;
};

const toActivityRecord = (row: typeof activities.$inferSelect): ActivityRecord => ({
  id: row.id,
  userId: row.userId,
  externalId: row.externalId,
  provider: row.provider as ActivityRecord["provider"],
  activityType: row.activityType as ActivityRecord["activityType"],
  steps: row.steps ?? undefined,
  durationMin: row.durationMin ?? undefined,
  heartRate: row.heartRate ?? undefined,
  timestamp: row.timestamp,
  status: row.status as ActivityRecord["status"],
  xpAwarded: row.xpAwarded,
  createdAt: row.createdAt,
});

async function getOrCreateProfile(userId: number) {
  const db = await requireDb();
  const existing = await db.select().from(fitnessProfiles).where(eq(fitnessProfiles.userId, userId)).limit(1);
  if (existing[0]) return existing[0];
  await db.insert(fitnessProfiles).values({ userId }).onDuplicateKeyUpdate({ set: { userId } });
  const created = await db.select().from(fitnessProfiles).where(eq(fitnessProfiles.userId, userId)).limit(1);
  if (!created[0]) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Unable to initialize fitness profile." });
  return created[0];
}

export async function simulateActivity(userId: number, rawInput: unknown): Promise<ActivityOutcome> {
  const input = simulatorInputSchema.parse(rawInput);
  const normalized = normalizeSimulatorInput(input);
  const status = classifyActivity(normalized);
  const xpAwarded = calculateXp(normalized, status);
  const duplicateKey = `${userId}:${normalized.provider}:${normalized.activityType}:${normalized.steps ?? normalized.durationMin ?? normalized.heartRate}:${normalized.timestamp.toISOString().slice(0, 16)}`;
  const db = await requireDb();

  const duplicate = await db.select({ id: activities.id }).from(activities).where(eq(activities.externalId, duplicateKey)).limit(1);
  if (duplicate[0]) throw new TRPCError({ code: "CONFLICT", message: "Duplicate activity record." });

  const profile = await getOrCreateProfile(userId);
  const nextXpTotal = profile.xpTotal + (status === "VERIFIED" ? xpAwarded : 0);
  const nextQuestProgress = status === "VERIFIED" ? calculateQuestProgress(profile.questProgress, normalized) : profile.questProgress;
  const activityId = randomUUID();

  try {
    await db.transaction(async tx => {
      await tx.insert(activities).values({
        id: activityId,
        userId,
        externalId: duplicateKey,
        provider: normalized.provider,
        activityType: normalized.activityType,
        steps: normalized.steps,
        durationMin: normalized.durationMin,
        heartRate: normalized.heartRate,
        timestamp: normalized.timestamp,
        status: status === "VERIFIED" ? "VERIFIED" : "SUSPICIOUS",
        xpAwarded,
      });
      await tx.update(fitnessProfiles).set({ xpTotal: nextXpTotal, questProgress: nextQuestProgress }).where(eq(fitnessProfiles.userId, userId));
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to save activity.";
    if (message.toLowerCase().includes("duplicate") || message.includes("activities_externalId_unique")) {
      throw new TRPCError({ code: "CONFLICT", message: "Duplicate activity record." });
    }
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Unable to save activity." });
  }

  const saved = await db.select().from(activities).where(eq(activities.id, activityId)).limit(1);
  if (!saved[0]) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Activity was not returned after saving." });
  return { activity: toActivityRecord(saved[0]), xpTotal: nextXpTotal, level: calculateLevel(nextXpTotal), levelProgress: getLevelProgress(nextXpTotal), questProgress: nextQuestProgress, streak: profile.streak };
}

export async function listActivities(userId: number): Promise<ActivityRecord[]> {
  const db = await requireDb();
  const rows = await db.select().from(activities).where(eq(activities.userId, userId)).orderBy(desc(activities.createdAt));
  return rows.map(toActivityRecord);
}

export async function getDashboardProgress(userId: number) {
  const profile = await getOrCreateProfile(userId);
  const rows = await dbSelectUserActivities(userId);
  const levelProgress = getLevelProgress(profile.xpTotal);
  let badges: string[] = [];
  try {
    const parsed = JSON.parse(profile.badges ?? "[]");
    badges = Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === "string") : [];
  } catch {}
  return {
    xpTotal: profile.xpTotal,
    questProgress: profile.questProgress,
    streak: profile.streak,
    totalQuestsCompleted: profile.totalQuestsCompleted,
    badges,
    status: profile.status ?? "",
    username: profile.username ?? "",
    institution: profile.institution ?? "",
    photoUrl: profile.photoUrl ?? "",
    visibility: profile.visibility,
    levelUpCelebration: profile.levelUpCelebration === 1,
    level: levelProgress.level,
    levelProgress,
    stepsTotal: rows.reduce((total, row) => total + (row.steps ?? 0), 0),
    activeMinutes: rows.reduce((total, row) => total + (row.durationMin ?? 0), 0),
  };
}

async function dbSelectUserActivities(userId: number) {
  const db = await requireDb();
  return db.select({ steps: activities.steps, durationMin: activities.durationMin }).from(activities).where(eq(activities.userId, userId));
}
