import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { answerFitnessQuestion, aiChatInputSchema } from "./fitquest/aiService";
import { getDashboardProgress, listActivities, simulateActivity } from "./fitquest/activityService";
import { simulatorInputSchema } from "./fitquest/engines";
import { updateUserProfile } from "./db";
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
      .input(z.object({ name: z.string().trim().min(2).max(80), status: z.string().trim().max(140).nullable(), username: z.string().trim().min(3).max(60).nullable(), institution: z.string().trim().max(180).nullable(), photoUrl: z.string().url().max(500).nullable() }))
      .mutation(({ ctx, input }) => updateUserProfile(ctx.user.id, input.name, input.status, input.username, input.institution, input.photoUrl)),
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
  ai: router({
    chat: protectedProcedure
      .input(aiChatInputSchema)
      .mutation(({ ctx, input }) => answerFitnessQuestion(ctx.user.name ?? "FitQuest user", input.message)),
  }),
});

export type AppRouter = typeof appRouter;
