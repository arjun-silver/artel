import { initTRPC, TRPCError } from '@trpc/server';
import type { TrpcContext } from './context';

const t = initTRPC.context<TrpcContext>().create();

export const router = t.router;
export const publicProcedure = t.procedure;

// Требует авторизованного пользователя.
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Требуется вход в аккаунт' });
  }
  return next({ ctx: { ...ctx, user: ctx.user } });
});

// Только для клиентов (заказчиков).
export const clientProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'client') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Доступно только заказчикам' });
  }
  return next({ ctx });
});

// Только для креаторов (исполнителей).
export const creatorProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'creator') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Доступно только креаторам' });
  }
  return next({ ctx });
});
