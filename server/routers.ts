import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { answerFitnessQuestion, aiChatInputSchema } from "./fitquest/aiService";
import { getDashboardProgress, listActivities, simulateActivity } from "./fitquest/activityService";
import { simulatorInputSchema } from "./fitquest/engines";
import { updateUserProfile } from "./db";
import { addDailyQuest, completeDailyQuest, deleteDailyQuest, listDailyQuests, updateDailyQuest } from "./fitquest/questService";
import { getPlan, savePlan } from "./fitquest/planService";
import { acceptFriendRequest, getCampusLeaderboard, joinChallenge, joinClub, joinEvent, leaveClub, leaveEvent, listChallenges, listClubs, listEvents, listFriends, removeFriend, searchUsers, sendFriendRequest } from "./fitquest/communityService";
import { getAchievements, getNotifications, getWellnessIndex, markNotificationsRead, submitChallengeProof } from "./fitquest/engagementService";
import { z } from "zod";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
    updateProfile: protectedProcedure
      .input(z.object({ name: z.string().trim().min(2).max(80), status: z.string().trim().max(140).nullable(), username: z.string().trim().min(3).max(60).nullable(), institution: z.string().trim().max(180).nullable(), photoUrl: z.string().url().max(500).nullable(), visibility: z.enum(["public", "friends", "private"]).default("public"), levelUpCelebration: z.boolean().default(true) }))
      .mutation(({ ctx, input }) => updateUserProfile(ctx.user.id, input.name, input.status, input.username, input.institution, input.photoUrl, input.visibility, input.levelUpCelebration)),
  }),
  activities: router({
    list: protectedProcedure.query(({ ctx }) => listActivities(ctx.user.id)),
    simulate: protectedProcedure
      .input(simulatorInputSchema)
      .mutation(({ ctx, input }) => simulateActivity(ctx.user.id, input)),
  }),
  dashboard: router({
    progress: protectedProcedure.query(({ ctx }) => getDashboardProgress(ctx.user.id)),
  }),
  quests: router({
    list: protectedProcedure.query(({ ctx }) => listDailyQuests(ctx.user.id)),
    add: protectedProcedure.input(z.object({ title: z.string().trim().min(2).max(180) })).mutation(({ ctx, input }) => addDailyQuest(ctx.user.id, input.title)),
    update: protectedProcedure.input(z.object({ id: z.number().int().positive(), title: z.string().trim().min(2).max(180) })).mutation(({ ctx, input }) => updateDailyQuest(ctx.user.id, input.id, input.title)),
    remove: protectedProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ ctx, input }) => deleteDailyQuest(ctx.user.id, input.id)),
    complete: protectedProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ ctx, input }) => completeDailyQuest(ctx.user.id, input.id)),
  }),
  plan: router({
    get: protectedProcedure.query(({ ctx }) => getPlan(ctx.user.id)),
    save: protectedProcedure.input(z.object({ goal: z.string().min(2).max(100), preferredActivities: z.array(z.string().min(1).max(60)).min(1).max(8), fitnessLevel: z.string().min(2).max(40), minutesPerSession: z.number().int().min(10).max(120), daysPerWeek: z.number().int().min(1).max(7), preferredDays: z.array(z.string().min(2).max(12)).max(7), equipment: z.string().max(120), environment: z.string().max(120) })).mutation(({ ctx, input }) => savePlan(ctx.user.id, input)),
  }),
  community: router({
    events: protectedProcedure.query(({ ctx }) => listEvents(ctx.user.id)),
    joinEvent: protectedProcedure.input(z.object({ eventId: z.number().int().positive() })).mutation(({ ctx, input }) => joinEvent(ctx.user.id, input.eventId)),
    leaveEvent: protectedProcedure.input(z.object({ eventId: z.number().int().positive() })).mutation(({ ctx, input }) => leaveEvent(ctx.user.id, input.eventId)),
    clubs: protectedProcedure.query(({ ctx }) => listClubs(ctx.user.id)),
    joinClub: protectedProcedure.input(z.object({ clubId: z.number().int().positive() })).mutation(({ ctx, input }) => joinClub(ctx.user.id, input.clubId)),
    leaveClub: protectedProcedure.input(z.object({ clubId: z.number().int().positive() })).mutation(({ ctx, input }) => leaveClub(ctx.user.id, input.clubId)),
    challenges: protectedProcedure.query(({ ctx }) => listChallenges(ctx.user.id)),
    joinChallenge: protectedProcedure.input(z.object({ challengeId: z.number().int().positive() })).mutation(({ ctx, input }) => joinChallenge(ctx.user.id, input.challengeId)),
    submitProof: protectedProcedure.input(z.object({ challengeId: z.number().int().positive(), proofUrl: z.string().url().max(500) })).mutation(({ ctx, input }) => submitChallengeProof(ctx.user.id, input.challengeId, input.proofUrl)),
    leaderboard: protectedProcedure.query(({ ctx }) => getCampusLeaderboard(ctx.user.id)),
    friends: protectedProcedure.query(({ ctx }) => listFriends(ctx.user.id)),
    searchUsers: protectedProcedure.input(z.object({ query: z.string().trim().min(2).max(60) })).query(({ ctx, input }) => searchUsers(ctx.user.id, input.query)),
    sendFriendRequest: protectedProcedure.input(z.object({ targetUserId: z.number().int().positive() })).mutation(({ ctx, input }) => sendFriendRequest(ctx.user.id, input.targetUserId)),
    acceptFriendRequest: protectedProcedure.input(z.object({ requesterId: z.number().int().positive() })).mutation(({ ctx, input }) => acceptFriendRequest(ctx.user.id, input.requesterId)),
    removeFriend: protectedProcedure.input(z.object({ otherUserId: z.number().int().positive() })).mutation(({ ctx, input }) => removeFriend(ctx.user.id, input.otherUserId)),
  }),
  engagement: router({
    achievements: protectedProcedure.query(({ ctx }) => getAchievements(ctx.user.id)),
    notifications: protectedProcedure.query(({ ctx }) => getNotifications(ctx.user.id)),
    markNotificationsRead: protectedProcedure.mutation(({ ctx }) => markNotificationsRead(ctx.user.id)),
    wellnessIndex: protectedProcedure.query(({ ctx }) => getWellnessIndex(ctx.user.id)),
  }),
  ai: router({
    chat: protectedProcedure
      .input(aiChatInputSchema)
      .mutation(({ ctx, input }) => answerFitnessQuestion(ctx.user.name ?? "FitQuest user", input.message)),
  }),
});

export type AppRouter = typeof appRouter;
