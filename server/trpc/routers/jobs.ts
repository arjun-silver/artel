import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import { db } from '../../db/db';
import { JOB_STATUSES } from '../../db/tables/job.table';
import { clientProcedure, publicProcedure, router } from '../trpc';
import { categorySchema } from '../../../shared/categories';

const jobStatusSchema = z.enum(JOB_STATUSES);

const clientSelect = (q: any) =>
  q.client.select('id', 'displayName', 'avatarUrl');

const clientSelectWithBio = (q: any) =>
  q.client.select('id', 'displayName', 'avatarUrl', 'bio');

// Выбранный исполнитель уже принят, поэтому заказчику доступны его контакты.
const selectedCreatorSelect = (q: any) =>
  q.selectedCreator.select('id', 'displayName', 'avatarUrl', 'email', 'contact');

const applicationsCount = (q: any) => q.applications.count();

export const jobsRouter = router({
  create: clientProcedure
    .input(
      z.object({
        title: z.string().trim().min(1, 'Укажите заголовок'),
        description: z.string().trim().min(1, 'Укажите описание'),
        category: categorySchema,
        budget: z.number().int().min(0, 'Бюджет не может быть отрицательным'),
        deadline: z.string().nullish(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const job = await db.jobs.create({
        clientId: ctx.user.id,
        title: input.title,
        description: input.description,
        category: input.category,
        budget: input.budget,
        deadline: input.deadline ?? null,
      });
      return job;
    }),

  update: clientProcedure
    .input(
      z.object({
        id: z.number().int(),
        title: z.string().trim().min(1).optional(),
        description: z.string().trim().min(1).optional(),
        category: categorySchema.optional(),
        budget: z.number().int().min(0).optional(),
        deadline: z.string().nullish(),
        status: jobStatusSchema.optional(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const { id, ...rest } = input;
      const data = Object.fromEntries(
        Object.entries(rest).filter(([, v]) => v !== undefined),
      );

      const count = await db.jobs.where({ id, clientId: ctx.user.id }).update(data);
      if (count === 0) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Задача не найдена' });
      }

      const job = await db.jobs.findOptional(id);
      return job;
    }),

  remove: clientProcedure
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ input, ctx }) => {
      const owned = await db.jobs.findByOptional({ id: input.id, clientId: ctx.user.id });
      if (!owned) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Задача не найдена' });
      }

      await db.$transaction(async () => {
        // Удаляем дочерние отклики (нет каскада на уровне БД).
        await db.applications.where({ jobId: input.id }).delete();
        await db.jobs.where({ id: input.id }).delete();
      });

      return { ok: true };
    }),

  list: publicProcedure
    .input(
      z.object({
        search: z.string().optional(),
        category: z.string().optional(),
      }),
    )
    .query(async ({ input }) => {
      let query = db.jobs
        .where({ status: 'open' })
        .select('*', {
          client: clientSelect,
          applicationsCount,
        })
        .order({ createdAt: 'DESC' });

      if (input.category) {
        query = query.where({ category: input.category });
      }
      if (input.search && input.search.trim()) {
        query = query.where({ title: { contains: input.search.trim() } });
      }

      return await query;
    }),

  getById: publicProcedure
    .input(z.object({ id: z.number().int() }))
    .query(async ({ input }) => {
      const job = await db.jobs
        .select('*', {
          client: clientSelectWithBio,
          applicationsCount,
        })
        .findOptional(input.id);

      if (!job) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Задача не найдена' });
      }
      return job;
    }),

  myJobs: clientProcedure.query(async ({ ctx }) => {
    return await db.jobs
      .where({ clientId: ctx.user.id })
      .select('*', {
        applicationsCount,
        selectedCreator: selectedCreatorSelect,
      })
      .order({ createdAt: 'DESC' });
  }),

  selectCreator: clientProcedure
    .input(
      z.object({
        jobId: z.number().int(),
        creatorId: z.number().int(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const job = await db.jobs.findOptional(input.jobId);
      if (!job) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Задача не найдена' });
      }
      if (job.clientId !== ctx.user.id) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Это не ваша задача' });
      }

      const application = await db.applications.findByOptional({
        jobId: input.jobId,
        creatorId: input.creatorId,
      });
      if (!application) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Этот креатор не откликался на задачу',
        });
      }

      await db.$transaction(async () => {
        await db.jobs
          .where({ id: input.jobId })
          .update({ selectedCreatorId: input.creatorId, status: 'in_progress' });

        await db.applications
          .where({ jobId: input.jobId, creatorId: input.creatorId })
          .update({ status: 'accepted' });

        await db.applications
          .where({ jobId: input.jobId })
          .whereNot({ creatorId: input.creatorId })
          .update({ status: 'rejected' });
      });

      return await db.jobs.findOptional(input.jobId);
    }),

  updateStatus: clientProcedure
    .input(
      z.object({
        id: z.number().int(),
        status: jobStatusSchema,
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const count = await db.jobs
        .where({ id: input.id, clientId: ctx.user.id })
        .update({ status: input.status });
      if (count === 0) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Задача не найдена' });
      }
      return await db.jobs.findOptional(input.id);
    }),
});
