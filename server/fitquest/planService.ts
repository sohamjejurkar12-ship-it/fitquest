import { eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { fitnessProfiles } from "../../drizzle/schema";
import { getDb } from "../db";

export type PlanInput = {
  goal: string;
  preferredActivities: string[];
  fitnessLevel: string;
  minutesPerSession: number;
  daysPerWeek: number;
  preferredDays: string[];
  equipment: string;
  environment: string;
};

async function requireDb() {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database is unavailable." });
  return db;
}

export function buildPlan(input: PlanInput) {
  const days = input.preferredDays.length ? input.preferredDays.slice(0, input.daysPerWeek) : ["Monday", "Wednesday", "Friday"].slice(0, input.daysPerWeek);
  const activity = input.preferredActivities[0] ?? "full-body movement";
  return {
    ...input,
    sessions: days.map((day, index) => ({ day, title: index === 0 ? "Foundation + warm-up" : index === days.length - 1 ? "Recovery + reflection" : `${activity} session`, duration: input.minutesPerSession, focus: input.goal, equipment: input.equipment || "bodyweight" })),
    createdAt: new Date().toISOString(),
  };
}

export async function getPlan(userId: number) {
  const db = await requireDb();
  const rows = await db.select({ planJson: fitnessProfiles.planJson }).from(fitnessProfiles).where(eq(fitnessProfiles.userId, userId)).limit(1);
  if (!rows[0]?.planJson) return null;
  try { return JSON.parse(rows[0].planJson); } catch { return null; }
}

export async function savePlan(userId: number, input: PlanInput) {
  const db = await requireDb();
  const plan = buildPlan(input);
  await db.update(fitnessProfiles).set({ planJson: JSON.stringify(plan) }).where(eq(fitnessProfiles.userId, userId));
  return plan;
}
