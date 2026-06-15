import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import { db } from '../../db/db';
import type { SessionUser } from '../context';
import { protectedProcedure, publicProcedure, router } from '../trpc';

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, 'Пароль должен быть не короче 6 символов'),
});

const toSessionUser = (user: {
  id: number;
  email: string;
  role: 'client' | 'creator';
  displayName: string | null;
}): SessionUser => ({
  id: user.id,
  email: user.email,
  role: user.role,
  displayName: user.displayName,
});

export const authRouter = router({
  register: publicProcedure
    .input(
      credentialsSchema.extend({
        role: z.enum(['client', 'creator']),
        displayName: z.string().trim().min(1, 'Укажите имя'),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const existing = await db.users.findByOptional({ email: input.email });
      if (existing) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Пользователь с таким email уже существует',
        });
      }

      const passwordHash = await hashPassword(input.password);

      const user = await db.users.create({
        email: input.email,
        passwordHash,
        role: input.role,
        displayName: input.displayName,
      });

      const sessionUser = toSessionUser(user);
      await setUserSession(ctx.event, { user: sessionUser });
      return { user: sessionUser };
    }),

  login: publicProcedure
    .input(credentialsSchema)
    .mutation(async ({ input, ctx }) => {
      const user = await db.users.findByOptional({ email: input.email });
      if (!user) {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Неверный email или пароль' });
      }

      const valid = await verifyPassword(user.passwordHash, input.password);
      if (!valid) {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Неверный email или пароль' });
      }

      const sessionUser = toSessionUser(user);
      await setUserSession(ctx.event, { user: sessionUser });
      return { user: sessionUser };
    }),

  logout: protectedProcedure.mutation(async ({ ctx }) => {
    await clearUserSession(ctx.event);
    return { ok: true };
  }),

  me: publicProcedure.query(({ ctx }) => {
    return { user: ctx.user };
  }),
});
