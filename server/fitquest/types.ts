export type ActivityType = "STEPS" | "RUN" | "HEART_RATE_SPIKE";
export type ActivityStatus = "VERIFIED" | "SUSPICIOUS" | "REJECTED";
export type ActivityProvider = "MANUAL" | "SIMULATOR" | "HEALTH_CONNECT" | "APPLE_HEALTH" | "FITBIT";

export type NormalizedActivity = {
  externalId?: string;
  provider: ActivityProvider;
  activityType: ActivityType;
  steps?: number;
  durationMin?: number;
  heartRate?: number;
  timestamp: Date;
};

export type ActivityRecord = NormalizedActivity & {
  id: string;
  userId: number;
  status: ActivityStatus;
  xpAwarded: number;
  createdAt: Date;
};

export type ActivityOutcome = {
  activity: ActivityRecord;
  xpTotal: number;
  level: number;
  levelProgress: { level: number; currentThreshold: number; nextThreshold: number; earned: number; remaining: number; percent: number };
  questProgress: number;
  streak: number;
};
