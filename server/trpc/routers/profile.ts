import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import { db } from '../../db/db';
import { protectedProcedure, publicProcedure, router } from '../trpc';

const publicProfileSelect = [
  'id',
  'displayName',
  'avatarUrl',
  'bio',
  'skills',
  'role',
] as const;

export const profileRouter = router({
  // Полный профиль текущего пользователя.
  getMe: protectedProcedure.query(async ({ ctx }) => {
    const user = await db.users
      .select('id', 'email', 'role', 'displayName', 'avatarUrl', 'bio', 'contact', 'skills')
      .findOptional(ctx.user.id);

    if (!user) {
      throw new TRPCError({ code: 'NOT_FOUND', message: 'Профиль не найден' });
    }

    return user;
  }),

  // Частичное обновление профиля текущего пользователя.
  update: protectedProcedure
    .input(
      z.object({
        displayName: z.string().trim().min(1, 'Укажите имя').optional(),
        bio: z.string().nullable().optional(),
        avatarUrl: z.string().nullable().optional(),
        contact: z.string().nullable().optional(),
        skills: z.array(z.string()).optional(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      // Обновляем только переданные поля.
      const patch = Object.fromEntries(
        Object.entries(input).filter(([, value]) => value !== undefined),
      );

      if (Object.keys(patch).length > 0) {
        await db.users.where({ id: ctx.user.id }).update(patch);
      }

      const user = await db.users
        .select('id', 'email', 'role', 'displayName', 'avatarUrl', 'bio', 'contact', 'skills')
        .findOptional(ctx.user.id);

      if (!user) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Профиль не найден' });
      }

      return user;
    }),

  // Публичный профиль креатора вместе с портфолио.
  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const user = await db.users
        .select(...publicProfileSelect, {
          portfolioItems: (q) => q.portfolioItems.order({ createdAt: 'DESC' }),
        })
        .findOptional(input.id);

      if (!user) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Профиль не найден' });
      }

      return user;
    }),

  // Список креаторов с фильтрами и количеством работ в портфолио.
  listCreators: publicProcedure
    .input(
      z.object({
        search: z.string().optional(),
        skill: z.string().optional(),
        // Категории нет в таблице пользователей — фильтр трактуем как навык.
        category: z.string().optional(),
      }),
    )
    .query(async ({ input }) => {
      let query = db.users
        .select(...publicProfileSelect, {
          portfolioCount: (q) => q.portfolioItems.count(),
        })
        .where({ role: 'creator' })
        .order({ createdAt: 'DESC' });

      if (input.search) {
        // `contains` использует ILIKE — поиск без учёта регистра.
        query = query.where({ displayName: { contains: input.search } });
      }
      if (input.skill) {
        query = query.where({ skills: { has: input.skill } });
      }
      if (input.category) {
        query = query.where({ skills: { has: input.category } });
      }

      return await query;
    }),
});
