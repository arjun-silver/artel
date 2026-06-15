import type { Insertable, Selectable, Updatable } from 'orchid-orm';
import { BaseTable } from '../base-table';
import { ApplicationTable } from './application.table';
import { UserTable } from './user.table';

export type Job = Selectable<JobTable>;
export type JobNew = Insertable<JobTable>;
export type JobUpdate = Updatable<JobTable>;

export const JOB_STATUSES = ['open', 'in_progress', 'closed'] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

export class JobTable extends BaseTable {
  readonly table = 'jobs';

  columns = this.setColumns((t) => ({
    id: t.identity().primaryKey(),
    clientId: t.integer().foreignKey('users', 'id'),
    title: t.text(),
    description: t.text(),
    category: t.text(),
    budget: t.integer(),
    deadline: t.date().nullable(),
    status: t.enum('job_status', JOB_STATUSES).default('open'),
    selectedCreatorId: t.integer().foreignKey('users', 'id').nullable(),
    ...t.timestamps(),
  }));

  relations = {
    client: this.belongsTo(() => UserTable, {
      columns: ['clientId'],
      references: ['id'],
    }),
    selectedCreator: this.belongsTo(() => UserTable, {
      columns: ['selectedCreatorId'],
      references: ['id'],
    }),
    applications: this.hasMany(() => ApplicationTable, {
      columns: ['id'],
      references: ['jobId'],
    }),
  };
}
