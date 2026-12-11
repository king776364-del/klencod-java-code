import { desc, eq, and } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getSessionCookieName, getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { chatMessages, chatThreads } from "../drizzle/schema";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(getSessionCookieName(ctx.req), {
        ...cookieOptions,
        maxAge: -1,
      });
      return { success: true } as const;
    }),
  }),
  chat: router({
    listThreads: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      return db.select().from(chatThreads).where(eq(chatThreads.ownerId, ctx.user.id)).orderBy(desc(chatThreads.updatedAt));
    }),
    createThread: protectedProcedure
      .input(z.object({ title: z.string().trim().min(1).max(120) }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
        const result = await db.insert(chatThreads).values({ ownerId: ctx.user.id, title: input.title });
        const id = Number(result[0].insertId);
        const [thread] = await db.select().from(chatThreads).where(and(eq(chatThreads.id, id), eq(chatThreads.ownerId, ctx.user.id))).limit(1);
        if (!thread) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Could not create conversation" });
        return thread;
      }),
    listMessages: protectedProcedure
      .input(z.object({ threadId: z.number().int().positive() }))
      .query(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
        const [thread] = await db.select({ id: chatThreads.id }).from(chatThreads)
          .where(and(eq(chatThreads.id, input.threadId), eq(chatThreads.ownerId, ctx.user.id))).limit(1);
        if (!thread) throw new TRPCError({ code: "NOT_FOUND", message: "Conversation not found" });
        return db.select().from(chatMessages)
          .where(and(eq(chatMessages.threadId, input.threadId), eq(chatMessages.ownerId, ctx.user.id)))
          .orderBy(desc(chatMessages.createdAt));
      }),
    sendMessage: protectedProcedure
      .input(z.object({ threadId: z.number().int().positive(), body: z.string().trim().min(1).max(4000) }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
        const [thread] = await db.select({ id: chatThreads.id }).from(chatThreads)
          .where(and(eq(chatThreads.id, input.threadId), eq(chatThreads.ownerId, ctx.user.id))).limit(1);
        if (!thread) throw new TRPCError({ code: "NOT_FOUND", message: "Conversation not found" });
        const result = await db.insert(chatMessages).values({
          threadId: input.threadId,
          ownerId: ctx.user.id,
          body: input.body,
          sender: "self",
        });
        await db.update(chatThreads).set({ lastMessage: input.body, updatedAt: new Date() })
          .where(and(eq(chatThreads.id, input.threadId), eq(chatThreads.ownerId, ctx.user.id)));
        const [message] = await db.select().from(chatMessages)
          .where(and(eq(chatMessages.id, Number(result[0].insertId)), eq(chatMessages.ownerId, ctx.user.id))).limit(1);
        if (!message) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Could not save message" });
        return message;
      }),
  }),
});

export type AppRouter = typeof appRouter;
