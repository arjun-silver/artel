import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import { db } from '../../db/db';
import { clientProcedure, creatorProcedure, router } from '../trpc';

// Заказчик задачи вместе с контактами — раскрываем только принятым исполнителям.
const jobWithClientSelect = (q: any) =>
  q.job.select('id', 'title', 'category', 'budget', 'status', {
    client: (jq: any) =>
      jq.client.select('id', 'displayName', 'avatarUrl', 'email', 'contact'),
  });

const creatorSelect = (q: any) =>
  q.creator.select(
    'id',
    'displayName',
    'avatarUrl',
    'bio',
    'skills',
    'email',
    'contact',
  );

export const applicationsRouter = router({
  // NB: tRPC reserves the name "apply" — exposed as `create` instead.
  create: creatorProcedure
    .input(
      z.object({
        jobId: z.number().int(),
        message: z.string().trim().min(1, 'Напишите сообщение'),
        proposedPrice: z.number().int().min(0, 'Цена не может быть отрицательной'),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const job = await db.jobs.findOptional(input.jobId);
      if (!job) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Задача не найдена' });
      }
      if (job.status !== 'open') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Заявки на эту задачу закрыты',
        });
      }
      if (job.clientId === ctx.user.id) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Нельзя откликнуться на собственную задачу',
        });
      }

      const existing = await db.applications.findByOptional({
        jobId: input.jobId,
        creatorId: ctx.user.id,
      });
      if (existing) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Вы уже откликнулись на эту задачу',
        });
      }

      const application = await db.applications.create({
        jobId: input.jobId,
        creatorId: ctx.user.id,
        message: input.message,
        proposedPrice: input.proposedPrice,
      });
      return application;
    }),

  myApplications: creatorProcedure.query(async ({ ctx }) => {
    const apps = await db.applications
      .where({ creatorId: ctx.user.id })
      .select('*', { job: jobWithClientSelect })
      .order({ createdAt: 'DESC' });

    // Контакты заказчика видны исполнителю только после принятия отклика.
    return apps.map((app) => {
      if (app.status === 'accepted' || !app.job?.client) return app;
      return {
        ...app,
        job: { ...app.job, client: { ...app.job.client, email: null, contact: null } },
      };
    });
  }),

  listForJob: clientProcedure
    .input(z.object({ jobId: z.number().int() }))
    .query(async ({ input, ctx }) => {
      const job = await db.jobs.findOptional(input.jobId);
      if (!job) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Задача не найдена' });
      }
      if (job.clientId !== ctx.user.id) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Это не ваша задача' });
      }

      const apps = await db.applications
        .where({ jobId: input.jobId })
        .select('*', { creator: creatorSelect })
        .order({ createdAt: 'DESC' });

      // Контакты исполнителя раскрываем заказчику только для принятого отклика.
      return apps.map((app) => {
        if (app.status === 'accepted' || !app.creator) return app;
        return { ...app, creator: { ...app.creator, email: null, contact: null } };
      });
    }),

  // Исполнитель может отозвать свой отклик, пока он в ожидании.
  withdraw: creatorProcedure
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ input, ctx }) => {
      const application = await db.applications.findOptional(input.id);
      if (!application || application.creatorId !== ctx.user.id) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Отклик не найден' });
      }
      if (application.status !== 'pending') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Отозвать можно только отклик в ожидании',
        });
      }

      await db.applications.where({ id: input.id }).delete();
      return { ok: true };
    }),

  updateStatus: clientProcedure
    .input(
      z.object({
        id: z.number().int(),
        status: z.enum(['accepted', 'rejected']),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const application = await db.applications.findOptional(input.id);
      if (!application) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Отклик не найден' });
      }

      const job = await db.jobs.findOptional(application.jobId);
      if (!job || job.clientId !== ctx.user.id) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Это не ваша задача' });
      }

      await db.applications.where({ id: input.id }).update({ status: input.status });
      return await db.applications.findOptional(input.id);
    }),
});
