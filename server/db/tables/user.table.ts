import type { DefaultSelect, Insertable, Selectable, Updatable } from 'orchid-orm';
import { BaseTable } from '../base-table';
import { ApplicationTable } from './application.table';
import { JobTable } from './job.table';
import { PortfolioItemTable } from './portfolio-item.table';

export type User = Selectable<UserTable>;
export type UserDefault = DefaultSelect<UserTable>;
export type UserNew = Insertable<UserTable>;
export type UserUpdate = Updatable<UserTable>;

export class UserTable extends BaseTable {
  readonly table = 'users';

  columns = this.setColumns((t) => ({
    id: t.identity().primaryKey(),
    email: t.text().unique(),
    passwordHash: t.text(),
    role: t.enum('user_role', ['client', 'creator']),
    displayName: t.text().nullable(),
    avatarUrl: t.text().nullable(),
    bio: t.text().nullable(),
    contact: t.text().nullable(),
    skills: t.array(t.text()).default([]),
    ...t.timestamps(),
  }));

  relations = {
    portfolioItems: this.hasMany(() => PortfolioItemTable, {
      columns: ['id'],
      references: ['userId'],
    }),
    jobs: this.hasMany(() => JobTable, {
      columns: ['id'],
      references: ['clientId'],
    }),
    applications: this.hasMany(() => ApplicationTable, {
      columns: ['id'],
      references: ['creatorId'],
    }),
  };
}
