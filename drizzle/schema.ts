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

export const fitnessProfiles = mysqlTable("fitness_profiles", {
  userId: int("userId").primaryKey().notNull(),
  xpTotal: int("xpTotal").default(2480).notNull(),
  questProgress: int("questProgress").default(70).notNull(),
  streak: int("streak").default(14).notNull(),
  mode: mysqlEnum("mode", ["campus", "adult"]).default("campus").notNull(),
  status: varchar("status", { length: 140 }),
  username: varchar("username", { length: 60 }),
  institution: varchar("institution", { length: 180 }),
  photoUrl: varchar("photoUrl", { length: 500 }),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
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
