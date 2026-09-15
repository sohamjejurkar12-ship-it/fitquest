import { and, desc, eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { campusChallenges, campusClubs, campusEvents, challengeProgress, clubMembers, eventParticipants, fitnessProfiles, users } from "../../drizzle/schema";
import { getDb } from "../db";

async function requireDb() {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database is unavailable." });
  return db;
}

async function ensureSeedData() {
  const db = await requireDb();
  const events = await db.select().from(campusEvents).limit(1);
  if (!events.length) {
    const tomorrow = new Date(Date.now() + 86_400_000);
    await db.insert(campusEvents).values([
      { title: "Sunrise Run", description: "A social 5 km community run with warm-up and recovery guidance.", location: "Main Ground", startsAt: tomorrow, xpReward: 80 },
      { title: "Mindful Monday", description: "A guided mobility and breathwork session for students.", location: "Student Center", startsAt: new Date(Date.now() + 3 * 86_400_000), xpReward: 60 },
      { title: "Weekend Wellness", description: "Open movement session hosted by the campus wellness club.", location: "Sports Hall", startsAt: new Date(Date.now() + 6 * 86_400_000), xpReward: 100 },
    ]);
  }
  const clubs = await db.select().from(campusClubs).limit(1);
  if (!clubs.length) await db.insert(campusClubs).values([{ name: "Sunrise Runners", description: "Early-morning runs for every pace." }, { name: "Mobility Lab", description: "Stretching, recovery, and mindful movement." }]);
  const challenges = await db.select().from(campusChallenges).limit(1);
  if (!challenges.length) await db.insert(campusChallenges).values([{ title: "Department Step-off", description: "Help your department reach the weekly step target.", target: 50000, unit: "steps", xpReward: 120 }, { title: "Consistency Week", description: "Complete one verified quest on seven days.", target: 7, unit: "days", xpReward: 160 }]);
  return db;
}

export async function listEvents(userId: number) {
  const db = await ensureSeedData();
  const [events, joined] = await Promise.all([
    db.select().from(campusEvents).orderBy(campusEvents.startsAt),
    db.select({ eventId: eventParticipants.eventId }).from(eventParticipants).where(eq(eventParticipants.userId, userId)),
  ]);
  const joinedIds = new Set(joined.map(item => item.eventId));
  return events.map(event => ({ ...event, joined: joinedIds.has(event.id) }));
}

export async function joinEvent(userId: number, eventId: number) {
  const db = await ensureSeedData();
  await db.insert(eventParticipants).values({ eventId, userId, completed: 0 }).onDuplicateKeyUpdate({ set: { userId } });
  return { success: true as const };
}

export async function leaveEvent(userId: number, eventId: number) {
  const db = await requireDb();
  await db.delete(eventParticipants).where(and(eq(eventParticipants.eventId, eventId), eq(eventParticipants.userId, userId)));
  return { success: true as const };
}

export async function listClubs(userId: number) {
  const db = await ensureSeedData();
  const [clubs, memberships] = await Promise.all([
    db.select().from(campusClubs).orderBy(desc(campusClubs.id)),
    db.select({ clubId: clubMembers.clubId }).from(clubMembers).where(eq(clubMembers.userId, userId)),
  ]);
  const joinedIds = new Set(memberships.map(item => item.clubId));
  return clubs.map(club => ({ ...club, joined: joinedIds.has(club.id) }));
}

export async function joinClub(userId: number, clubId: number) {
  const db = await ensureSeedData();
  await db.insert(clubMembers).values({ clubId, userId }).onDuplicateKeyUpdate({ set: { userId } });
  return { success: true as const };
}

export async function leaveClub(userId: number, clubId: number) {
  const db = await requireDb();
  await db.delete(clubMembers).where(and(eq(clubMembers.clubId, clubId), eq(clubMembers.userId, userId)));
  return { success: true as const };
}

export async function listChallenges(userId: number) {
  const db = await ensureSeedData();
  const [challenges, progress] = await Promise.all([
    db.select().from(campusChallenges).orderBy(desc(campusChallenges.id)),
    db.select().from(challengeProgress).where(eq(challengeProgress.userId, userId)),
  ]);
  const progressById = new Map(progress.map(item => [item.challengeId, item]));
  return challenges.map(challenge => ({ ...challenge, progress: progressById.get(challenge.id)?.progress ?? 0, completed: Boolean(progressById.get(challenge.id)?.completed) }));
}

export async function joinChallenge(userId: number, challengeId: number) {
  const db = await ensureSeedData();
  await db.insert(challengeProgress).values({ challengeId, userId, progress: 0, completed: 0 }).onDuplicateKeyUpdate({ set: { userId } });
  return { success: true as const };
}

export async function getCampusLeaderboard(userId: number) {
  const db = await requireDb();
  const [profiles, allUsers, participation] = await Promise.all([
    db.select().from(fitnessProfiles),
    db.select({ id: users.id, name: users.name, email: users.email }).from(users),
    db.select({ userId: eventParticipants.userId }).from(eventParticipants),
  ]);
  const total = Math.max(1, profiles.length);
  const participationCount = new Map<number, number>();
  participation.forEach(item => participationCount.set(item.userId, (participationCount.get(item.userId) ?? 0) + 1));
  const rows = profiles.map(profile => {
    const activeStudentRatio = profile.streak > 0 ? 1 : 0;
    const goalCompletionRatio = Math.min(1, profile.questProgress / 100);
    const averageStreak = Math.min(1, profile.streak / 14);
    const eventParticipationRate = Math.min(1, (participationCount.get(profile.userId) ?? 0) / 3);
    const score = 0.35 * activeStudentRatio + 0.35 * goalCompletionRatio + 0.15 * averageStreak + 0.15 * eventParticipationRate;
    const person = allUsers.find(item => item.id === profile.userId);
    return { userId: profile.userId, name: person?.name ?? person?.email ?? "FitQuest athlete", level: Math.max(1, Math.floor(profile.xpTotal / 500) + 1), score: Math.round(score * 1000) / 10, streak: profile.streak, isCurrentUser: profile.userId === userId };
  }).sort((a, b) => b.score - a.score || b.level - a.level);
  return rows.map((row, index) => ({ ...row, rank: index + 1, totalStudents: total }));
}
