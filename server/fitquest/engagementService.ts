import { and, desc, eq, gte, like } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { achievements, activities, campusChallenges, eventParticipants, fitnessProfiles, friendships, notifications, userAchievements, users, challengeProgress } from "../../drizzle/schema";
import { getDb } from "../db";

async function requireDb() {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database is unavailable." });
  return db;
}

const catalog = [
  { slug: "first-quest", title: "First Quest", description: "Complete your first daily quest.", icon: "target" },
  { slug: "week-warrior", title: "Week Warrior", description: "Maintain a 7-day activity streak.", icon: "flame" },
  { slug: "event-champion", title: "Event Champion", description: "Join three campus events.", icon: "calendar" },
  { slug: "challenge-crusher", title: "Challenge Crusher", description: "Complete a campus challenge.", icon: "trophy" },
  { slug: "rank-up", title: "Rank Up", description: "Reach level 6 and become a Beginner.", icon: "award" },
];

async function ensureAchievementCatalog() {
  const db = await requireDb();
  const existing = await db.select().from(achievements);
  if (!existing.length) await db.insert(achievements).values(catalog);
  return db;
}

export async function getAchievements(userId: number) {
  const db = await ensureAchievementCatalog();
  const [all, profileRows, eventRows, challengeRows, unlocked] = await Promise.all([
    db.select().from(achievements),
    db.select().from(fitnessProfiles).where(eq(fitnessProfiles.userId, userId)).limit(1),
    db.select().from(eventParticipants).where(eq(eventParticipants.userId, userId)),
    db.select().from(challengeProgress).where(and(eq(challengeProgress.userId, userId), eq(challengeProgress.completed, 1))),
    db.select().from(userAchievements).where(eq(userAchievements.userId, userId)),
  ]);
  const profile = profileRows[0];
  const earned = new Set(unlocked.map(item => item.achievementId));
  const conditions: Record<string, boolean> = {
    "first-quest": Boolean(profile?.totalQuestsCompleted),
    "week-warrior": (profile?.streak ?? 0) >= 7,
    "event-champion": eventRows.length >= 3,
    "challenge-crusher": challengeRows.length >= 1,
    "rank-up": Math.max(1, Math.floor((profile?.xpTotal ?? 0) / 500) + 1) >= 6,
  };
  for (const achievement of all) {
    if (conditions[achievement.slug] && !earned.has(achievement.id)) {
      await db.insert(userAchievements).values({ userId, achievementId: achievement.id }).onDuplicateKeyUpdate({ set: { userId } });
      earned.add(achievement.id);
    }
  }
  const refreshed = await db.select().from(userAchievements).where(eq(userAchievements.userId, userId));
  const dates = new Map(refreshed.map(item => [item.achievementId, item.unlockedAt]));
  return all.map(item => ({ ...item, unlocked: earned.has(item.id), unlockedAt: dates.get(item.id) ?? null }));
}

export async function getNotifications(userId: number) {
  const db = await requireDb();
  const incoming = await db.select({ requesterId: friendships.requesterId, name: users.name, email: users.email }).from(friendships).leftJoin(users, eq(friendships.requesterId, users.id)).where(and(eq(friendships.recipientId, userId), eq(friendships.status, "pending")));
  const existing = await db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt)).limit(30);
  for (const request of incoming) {
    const name = request.name ?? request.email ?? "A FitQuest athlete";
    const body = `${name} sent you a friend request.`;
    if (!existing.some(item => item.body === body)) await db.insert(notifications).values({ userId, type: "friend_request", title: "New friend request", body, read: 0 });
  }
  if (!existing.length) await db.insert(notifications).values([{ userId, type: "welcome", title: "Welcome to FitQuest", body: "Complete your first quest to unlock the First Quest badge.", read: 0 }, { userId, type: "challenge", title: "Campus challenge live", body: "Join the Department Step-off and help your campus move.", read: 0 }]);
  return db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt)).limit(30);
}

export async function markNotificationsRead(userId: number) {
  const db = await requireDb();
  await db.update(notifications).set({ read: 1 }).where(and(eq(notifications.userId, userId), eq(notifications.read, 0)));
  return { success: true as const };
}

export async function getWellnessIndex(userId: number) {
  const db = await requireDb();
  const since = new Date(Date.now() - 7 * 86_400_000);
  const [profileRows, activityRows, eventRows, challengeRows] = await Promise.all([
    db.select().from(fitnessProfiles).where(eq(fitnessProfiles.userId, userId)).limit(1),
    db.select().from(activities).where(and(eq(activities.userId, userId), gte(activities.timestamp, since), eq(activities.status, "VERIFIED"))),
    db.select().from(eventParticipants).where(eq(eventParticipants.userId, userId)),
    db.select().from(challengeProgress).where(and(eq(challengeProgress.userId, userId), eq(challengeProgress.completed, 1))),
  ]);
  const profile = profileRows[0];
  const activeRatio = Math.min(100, activityRows.length / 4 * 100);
  const goalCompletion = Math.min(100, profile?.questProgress ?? 0);
  const consistency = Math.min(100, ((profile?.streak ?? 0) / 14) * 100);
  const participation = Math.min(100, eventRows.length / 3 * 100);
  const score = Math.round(activeRatio * 0.35 + goalCompletion * 0.35 + consistency * 0.15 + participation * 0.15);
  return { score, label: score >= 80 ? "Thriving" : score >= 55 ? "Building momentum" : "Ready for a fresh start", breakdown: { activeRatio: Math.round(activeRatio), goalCompletion: Math.round(goalCompletion), consistency: Math.round(consistency), participation: Math.round(participation) }, verifiedActivities: activityRows.length, completedChallenges: challengeRows.length };
}

export async function submitChallengeProof(userId: number, challengeId: number, proofUrl: string) {
  const db = await requireDb();
  const result = await db.update(challengeProgress).set({ proofUrl, proofStatus: "submitted" }).where(and(eq(challengeProgress.userId, userId), eq(challengeProgress.challengeId, challengeId)));
  if (!result[0].affectedRows) throw new TRPCError({ code: "NOT_FOUND", message: "Join the challenge before submitting proof." });
  return { success: true as const, message: "Proof submitted for review." };
}
