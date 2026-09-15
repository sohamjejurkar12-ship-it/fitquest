import { and, asc, eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { dailyQuests, fitnessProfiles } from "../../drizzle/schema";
import { getDb } from "../db";
import { calculateLevel, getLevelProgress } from "./engines";

const DEFAULT_QUESTS = ["10 min warm-up", "Complete your walk", "Drink a recovery glass", "Log how you feel"];

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayKey() {
  const date = new Date(`${todayKey()}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

function readBadges(value: string | null) {
  try {
    const parsed = JSON.parse(value ?? "[]");
    return new Set<string>(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set<string>();
  }
}

async function requireDb() {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database is unavailable." });
  return db;
}

async function ensureToday(userId: number) {
  const db = await requireDb();
  const questDate = todayKey();
  const existing = await db.select().from(dailyQuests).where(and(eq(dailyQuests.userId, userId), eq(dailyQuests.questDate, questDate))).orderBy(asc(dailyQuests.id));
  if (existing.length) return existing;
  await db.insert(dailyQuests).values(DEFAULT_QUESTS.map(title => ({ userId, title, questDate, completed: 0 })));
  return db.select().from(dailyQuests).where(and(eq(dailyQuests.userId, userId), eq(dailyQuests.questDate, questDate))).orderBy(asc(dailyQuests.id));
}

export async function listDailyQuests(userId: number) {
  return ensureToday(userId);
}

export async function addDailyQuest(userId: number, title: string) {
  const db = await requireDb();
  await ensureToday(userId);
  const [result] = await db.insert(dailyQuests).values({ userId, title: title.trim(), questDate: todayKey(), completed: 0 });
  const rows = await db.select().from(dailyQuests).where(eq(dailyQuests.id, result.insertId));
  return rows[0];
}

export async function updateDailyQuest(userId: number, id: number, title: string) {
  const db = await requireDb();
  await db.update(dailyQuests).set({ title: title.trim() }).where(and(eq(dailyQuests.id, id), eq(dailyQuests.userId, userId), eq(dailyQuests.questDate, todayKey())));
  const rows = await db.select().from(dailyQuests).where(and(eq(dailyQuests.id, id), eq(dailyQuests.userId, userId)));
  return rows[0];
}

export async function deleteDailyQuest(userId: number, id: number) {
  const db = await requireDb();
  await db.delete(dailyQuests).where(and(eq(dailyQuests.id, id), eq(dailyQuests.userId, userId), eq(dailyQuests.questDate, todayKey())));
  return { success: true as const };
}

export async function completeDailyQuest(userId: number, id: number) {
  const db = await requireDb();
  const questDate = todayKey();
  const profileRows = await db.select().from(fitnessProfiles).where(eq(fitnessProfiles.userId, userId)).limit(1);
  if (!profileRows[0]) throw new TRPCError({ code: "NOT_FOUND", message: "Fitness profile not found." });
  const questRows = await db.select().from(dailyQuests).where(and(eq(dailyQuests.id, id), eq(dailyQuests.userId, userId), eq(dailyQuests.questDate, questDate))).limit(1);
  const quest = questRows[0];
  if (!quest) throw new TRPCError({ code: "NOT_FOUND", message: "Daily quest not found." });
  if (quest.completed) return { quest, xpAwarded: 0, xpTotal: profileRows[0].xpTotal, level: calculateLevel(profileRows[0].xpTotal), levelProgress: getLevelProgress(profileRows[0].xpTotal), streak: profileRows[0].streak, badges: Array.from(readBadges(profileRows[0].badges)) };
  const xpTotal = profileRows[0].xpTotal + 20;
  const totalQuestsCompleted = profileRows[0].totalQuestsCompleted + 1;
  const streak = profileRows[0].lastQuestDate === questDate ? profileRows[0].streak : profileRows[0].lastQuestDate === yesterdayKey() ? profileRows[0].streak + 1 : 1;
  const badges = readBadges(profileRows[0].badges);
  if (totalQuestsCompleted >= 1) badges.add("First Quest");
  if (totalQuestsCompleted >= 5) badges.add("Quest Starter");
  if (totalQuestsCompleted >= 10) badges.add("Quest Master");
  if (streak >= 3) badges.add("Consistent");
  if (streak >= 7) badges.add("Week Warrior");
  const allToday = await db.select().from(dailyQuests).where(and(eq(dailyQuests.userId, userId), eq(dailyQuests.questDate, questDate)));
  const completedCount = allToday.filter(item => item.completed || item.id === id).length;
  const questProgress = Math.round((completedCount / Math.max(1, allToday.length)) * 100);
  const now = new Date();
  await db.transaction(async tx => {
    await tx.update(dailyQuests).set({ completed: 1, completedAt: now }).where(eq(dailyQuests.id, id));
    await tx.update(fitnessProfiles).set({ xpTotal, questProgress, totalQuestsCompleted, lastQuestDate: questDate, streak, badges: JSON.stringify(Array.from(badges)) }).where(eq(fitnessProfiles.userId, userId));
  });
  return { quest: { ...quest, completed: 1, completedAt: now }, xpAwarded: 20, xpTotal, level: calculateLevel(xpTotal), levelProgress: getLevelProgress(xpTotal), streak, badges: Array.from(badges) };
}
