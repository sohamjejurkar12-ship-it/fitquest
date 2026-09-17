import { and, desc, eq, inArray, like, or } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { campusChallenges, campusClubs, campusEvents, challengeProgress, clubMembers, eventParticipants, fitnessProfiles, friendships, users } from "../../drizzle/schema";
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
  const [challenges, progress, allProgress] = await Promise.all([
    db.select().from(campusChallenges).orderBy(desc(campusChallenges.id)),
    db.select().from(challengeProgress).where(eq(challengeProgress.userId, userId)),
    db.select().from(challengeProgress),
  ]);
  const progressById = new Map(progress.map(item => [item.challengeId, item]));
  const teamById = new Map<number, { progress: number; participants: number }>();
  allProgress.forEach(item => { const current = teamById.get(item.challengeId) ?? { progress: 0, participants: 0 }; teamById.set(item.challengeId, { progress: current.progress + item.progress, participants: current.participants + 1 }); });
  return challenges.map(challenge => ({ ...challenge, joined: progressById.has(challenge.id), progress: progressById.get(challenge.id)?.progress ?? 0, completed: Boolean(progressById.get(challenge.id)?.completed), proofUrl: progressById.get(challenge.id)?.proofUrl ?? null, proofStatus: progressById.get(challenge.id)?.proofStatus ?? "none", teamProgress: teamById.get(challenge.id)?.progress ?? 0, teamParticipants: teamById.get(challenge.id)?.participants ?? 0 }));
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

type FriendPerson = { id: number; name: string; email: string | null; username: string | null; institution: string | null; photoUrl: string | null; level: number; streak: number };

async function peopleByIds(db: Awaited<ReturnType<typeof requireDb>>, ids: number[]) {
  if (!ids.length) return new Map<number, FriendPerson>();
  const [people, profiles] = await Promise.all([
    db.select({ id: users.id, name: users.name, email: users.email }).from(users).where(inArray(users.id, ids)),
    db.select({ userId: fitnessProfiles.userId, username: fitnessProfiles.username, institution: fitnessProfiles.institution, photoUrl: fitnessProfiles.photoUrl, xpTotal: fitnessProfiles.xpTotal, streak: fitnessProfiles.streak }).from(fitnessProfiles).where(inArray(fitnessProfiles.userId, ids)),
  ]);
  const profileById = new Map(profiles.map(profile => [profile.userId, profile]));
  return new Map(people.map(person => {
    const profile = profileById.get(person.id);
    return [person.id, { id: person.id, name: person.name ?? person.email ?? "FitQuest athlete", email: person.email, username: profile?.username ?? null, institution: profile?.institution ?? null, photoUrl: profile?.photoUrl ?? null, level: Math.max(1, Math.floor((profile?.xpTotal ?? 0) / 500) + 1), streak: profile?.streak ?? 0 }];
  }));
}

export async function listFriends(userId: number) {
  const db = await requireDb();
  const [accepted, incoming, outgoing] = await Promise.all([
    db.select().from(friendships).where(and(eq(friendships.status, "accepted"), or(eq(friendships.requesterId, userId), eq(friendships.recipientId, userId)))),
    db.select().from(friendships).where(and(eq(friendships.status, "pending"), eq(friendships.recipientId, userId))),
    db.select().from(friendships).where(and(eq(friendships.status, "pending"), eq(friendships.requesterId, userId))),
  ]);
  const ids = [...accepted.map(row => row.requesterId === userId ? row.recipientId : row.requesterId), ...incoming.map(row => row.requesterId), ...outgoing.map(row => row.recipientId)];
  const people = await peopleByIds(db, Array.from(new Set(ids)));
  return {
    friends: accepted.map(row => people.get(row.requesterId === userId ? row.recipientId : row.requesterId)).filter(Boolean),
    incoming: incoming.map(row => ({ ...row, person: people.get(row.requesterId) })).filter(row => row.person),
    outgoing: outgoing.map(row => ({ ...row, person: people.get(row.recipientId) })).filter(row => row.person),
  };
}

export async function searchUsers(userId: number, query: string) {
  const db = await requireDb();
  const term = `%${query.trim().slice(0, 60)}%`;
  if (query.trim().length < 2) return [];
  const rows = await db.select({ id: users.id, name: users.name, email: users.email, username: fitnessProfiles.username, institution: fitnessProfiles.institution, photoUrl: fitnessProfiles.photoUrl, xpTotal: fitnessProfiles.xpTotal, streak: fitnessProfiles.streak }).from(users).leftJoin(fitnessProfiles, eq(users.id, fitnessProfiles.userId)).where(and(eq(users.id, users.id), or(like(users.name, term), like(users.email, term), like(fitnessProfiles.username, term)))).limit(12);
  const relationshipRows = await db.select().from(friendships).where(or(eq(friendships.requesterId, userId), eq(friendships.recipientId, userId)));
  return rows.filter(row => row.id !== userId).map(row => {
    const relation = relationshipRows.find(item => (item.requesterId === userId && item.recipientId === row.id) || (item.requesterId === row.id && item.recipientId === userId));
    const relationship = relation ? relation.status === "accepted" ? "friends" : relation.requesterId === userId ? "outgoing" : "incoming" : "none";
    return { id: row.id, name: row.name ?? row.email ?? "FitQuest athlete", email: row.email, username: row.username, institution: row.institution, photoUrl: row.photoUrl, level: Math.max(1, Math.floor((row.xpTotal ?? 0) / 500) + 1), streak: row.streak ?? 0, relationship };
  });
}

export async function sendFriendRequest(userId: number, targetUserId: number) {
  const db = await requireDb();
  if (userId === targetUserId) throw new TRPCError({ code: "BAD_REQUEST", message: "You cannot add yourself." });
  const target = await db.select({ id: users.id }).from(users).where(eq(users.id, targetUserId)).limit(1);
  if (!target.length) throw new TRPCError({ code: "NOT_FOUND", message: "User not found." });
  const existing = await db.select().from(friendships).where(or(and(eq(friendships.requesterId, userId), eq(friendships.recipientId, targetUserId)), and(eq(friendships.requesterId, targetUserId), eq(friendships.recipientId, userId))));
  const reciprocal = existing.find(row => row.requesterId === targetUserId && row.recipientId === userId);
  if (reciprocal?.status === "pending") {
    await db.update(friendships).set({ status: "accepted" }).where(and(eq(friendships.requesterId, targetUserId), eq(friendships.recipientId, userId)));
    return { status: "accepted" as const, message: "Friend request accepted." };
  }
  if (existing.some(row => row.status === "accepted")) return { status: "accepted" as const, message: "You are already friends." };
  if (existing.length) return { status: "pending" as const, message: "Friend request already sent." };
  await db.insert(friendships).values({ requesterId: userId, recipientId: targetUserId, status: "pending" });
  return { status: "pending" as const, message: "Friend request sent." };
}

export async function acceptFriendRequest(userId: number, requesterId: number) {
  const db = await requireDb();
  const result = await db.update(friendships).set({ status: "accepted" }).where(and(eq(friendships.requesterId, requesterId), eq(friendships.recipientId, userId), eq(friendships.status, "pending")));
  if (!result[0].affectedRows) throw new TRPCError({ code: "NOT_FOUND", message: "Friend request is no longer available." });
  return { success: true as const };
}

export async function removeFriend(userId: number, otherUserId: number) {
  const db = await requireDb();
  await db.delete(friendships).where(or(and(eq(friendships.requesterId, userId), eq(friendships.recipientId, otherUserId)), and(eq(friendships.requesterId, otherUserId), eq(friendships.recipientId, userId))));
  return { success: true as const };
}
