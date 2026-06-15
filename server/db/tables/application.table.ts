import type { Insertable, Selectable, Updatable } from 'orchid-orm';
import { BaseTable } from '../base-table';
import { JobTable } from './job.table';
import { UserTable } from './user.table';

export type Application = Selectable<ApplicationTable>;
export type ApplicationNew = Insertable<ApplicationTable>;
export type ApplicationUpdate = Updatable<ApplicationTable>;

export const APPLICATION_STATUSES = ['pending', 'accepted', 'rejected'] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export class ApplicationTable extends BaseTable {
  readonly table = 'applications';

  columns = this.setColumns(
    (t) => ({
      id: t.identity().primaryKey(),
      jobId: t.integer().foreignKey('jobs', 'id'),
      creatorId: t.integer().foreignKey('users', 'id'),
      message: t.text(),
      proposedPrice: t.integer(),
      status: t.enum('application_status', APPLICATION_STATUSES).default('pending'),
      ...t.timestamps(),
    }),
    (t) => [t.unique(['jobId', 'creatorId'])],
  );

  relations = {
    job: this.belongsTo(() => JobTable, {
      columns: ['jobId'],
      references: ['id'],
    }),
    creator: this.belongsTo(() => UserTable, {
      columns: ['creatorId'],
      references: ['id'],
    }),
  };
}
