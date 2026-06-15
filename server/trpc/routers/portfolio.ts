import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import { db } from '../../db/db';
import { creatorProcedure, publicProcedure, router } from '../trpc';

export const portfolioRouter = router({
  // Работы конкретного пользователя, новые сверху.
  list: publicProcedure
    .input(z.object({ userId: z.number() }))
    .query(async ({ input }) => {
      return await db.portfolioItems
        .where({ userId: input.userId })
        .order({ createdAt: 'DESC' });
    }),

  // Добавить работу текущему креатору.
  add: creatorProcedure
    .input(
      z.object({
        title: z.string().trim().min(1, 'Укажите название'),
        description: z.string().nullable().optional(),
        imageUrl: z.string().min(1, 'Добавьте изображение'),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      return await db.portfolioItems.create({
        userId: ctx.user.id,
        title: input.title,
        description: input.description ?? null,
        imageUrl: input.imageUrl,
      });
    }),

  // Обновить работу, только если она принадлежит текущему креатору.
  update: creatorProcedure
    .input(
      z.object({
        id: z.number(),
        title: z.string().trim().min(1, 'Укажите название').optional(),
        description: z.string().nullable().optional(),
        imageUrl: z.string().min(1, 'Добавьте изображение').optional(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const { id, ...rest } = input;
      const patch = Object.fromEntries(
        Object.entries(rest).filter(([, value]) => value !== undefined),
      );

      if (Object.keys(patch).length > 0) {
        const updated = await db.portfolioItems
          .where({ id, userId: ctx.user.id })
          .update(patch);

        if (!updated) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Работа не найдена' });
        }
      }

      const item = await db.portfolioItems
        .where({ id, userId: ctx.user.id })
        .takeOptional();
      if (!item) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Работа не найдена' });
      }

      return item;
    }),

  // Удалить работу текущего креатора.
  remove: creatorProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      await db.portfolioItems.where({ id: input.id, userId: ctx.user.id }).delete();
      return { ok: true };
    }),
});
