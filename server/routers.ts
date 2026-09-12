import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { getDashboardProgress, listActivities, simulateActivity } from "./fitquest/activityService";
import { simulatorInputSchema } from "./fitquest/engines";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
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
});

export type AppRouter = typeof appRouter;
