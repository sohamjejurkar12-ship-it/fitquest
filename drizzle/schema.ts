import { int, mysqlEnum, mysqlTable, primaryKey, text, timestamp, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const friendships = mysqlTable("friendships", {
  requesterId: int("requesterId").notNull(),
  recipientId: int("recipientId").notNull(),
  status: mysqlEnum("status", ["pending", "accepted"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({ primaryKey: primaryKey({ columns: [table.requesterId, table.recipientId] }) }));

export const fitnessProfiles = mysqlTable("fitness_profiles", {
  userId: int("userId").primaryKey().notNull(),
  xpTotal: int("xpTotal").default(0).notNull(),
  questProgress: int("questProgress").default(0).notNull(),
  streak: int("streak").default(0).notNull(),
  totalQuestsCompleted: int("totalQuestsCompleted").default(0).notNull(),
  lastQuestDate: varchar("lastQuestDate", { length: 10 }),
  badges: text("badges"),
  planJson: text("planJson"),
  mode: mysqlEnum("mode", ["campus", "adult"]).default("campus").notNull(),
  status: varchar("status", { length: 140 }),
  username: varchar("username", { length: 60 }),
  institution: varchar("institution", { length: 180 }),
  photoUrl: varchar("photoUrl", { length: 500 }),
  visibility: mysqlEnum("visibility", ["public", "friends", "private"]).default("public").notNull(),
  levelUpCelebration: int("levelUpCelebration").default(1).notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const achievements = mysqlTable("achievements", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 60 }).notNull().unique(),
  title: varchar("title", { length: 120 }).notNull(),
  description: varchar("description", { length: 300 }).notNull(),
  icon: varchar("icon", { length: 30 }).notNull(),
});

export const userAchievements = mysqlTable("user_achievements", {
  userId: int("userId").notNull(),
  achievementId: int("achievementId").notNull(),
  unlockedAt: timestamp("unlockedAt").defaultNow().notNull(),
}, table => ({ primaryKey: primaryKey({ columns: [table.userId, table.achievementId] }) }));

export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  type: varchar("type", { length: 40 }).notNull(),
  title: varchar("title", { length: 140 }).notNull(),
  body: varchar("body", { length: 300 }).notNull(),
  read: int("read").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const dailyQuests = mysqlTable("daily_quests", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 180 }).notNull(),
  questDate: varchar("questDate", { length: 10 }).notNull(),
  completed: int("completed").default(0).notNull(),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const activities = mysqlTable("activities", {
  id: varchar("id", { length: 36 }).primaryKey(),
  userId: int("userId").notNull(),
  externalId: varchar("externalId", { length: 180 }).notNull().unique(),
  provider: varchar("provider", { length: 32 }).notNull(),
  activityType: mysqlEnum("activityType", ["STEPS", "RUN", "HEART_RATE_SPIKE"]).notNull(),
  steps: int("steps"),
  durationMin: int("durationMin"),
  heartRate: int("heartRate"),
  timestamp: timestamp("timestamp").notNull(),
  status: mysqlEnum("status", ["VERIFIED", "SUSPICIOUS"]).notNull(),
  xpAwarded: int("xpAwarded").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type FitnessProfile = typeof fitnessProfiles.$inferSelect;
export type Activity = typeof activities.$inferSelect;

export const campusEvents = mysqlTable("campus_events", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 180 }).notNull(),
  description: varchar("description", { length: 500 }).notNull(),
  location: varchar("location", { length: 180 }).notNull(),
  startsAt: timestamp("startsAt").notNull(),
  xpReward: int("xpReward").default(80).notNull(),
});

export const eventParticipants = mysqlTable("event_participants", {
  eventId: int("eventId").notNull(),
  userId: int("userId").notNull(),
  joinedAt: timestamp("joinedAt").defaultNow().notNull(),
  completed: int("completed").default(0).notNull(),
}, table => ({ primaryKey: primaryKey({ columns: [table.eventId, table.userId] }) }));

export const campusClubs = mysqlTable("campus_clubs", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  description: varchar("description", { length: 500 }).notNull(),
});

export const clubMembers = mysqlTable("club_members", {
  clubId: int("clubId").notNull(),
  userId: int("userId").notNull(),
  joinedAt: timestamp("joinedAt").defaultNow().notNull(),
}, table => ({ primaryKey: primaryKey({ columns: [table.clubId, table.userId] }) }));

export const campusChallenges = mysqlTable("campus_challenges", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 180 }).notNull(),
  description: varchar("description", { length: 500 }).notNull(),
  target: int("target").notNull(),
  unit: varchar("unit", { length: 40 }).notNull(),
  xpReward: int("xpReward").default(100).notNull(),
});

export const challengeProgress = mysqlTable("challenge_progress", {
  challengeId: int("challengeId").notNull(),
  userId: int("userId").notNull(),
  progress: int("progress").default(0).notNull(),
  completed: int("completed").default(0).notNull(),
  proofUrl: varchar("proofUrl", { length: 500 }),
  proofStatus: mysqlEnum("proofStatus", ["none", "submitted", "verified"]).default("none").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({ primaryKey: primaryKey({ columns: [table.challengeId, table.userId] }) }));
