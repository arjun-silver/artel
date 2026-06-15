import type { Insertable, Selectable, Updatable } from 'orchid-orm';
import { BaseTable } from '../base-table';
import { UserTable } from './user.table';

export type PortfolioItem = Selectable<PortfolioItemTable>;
export type PortfolioItemNew = Insertable<PortfolioItemTable>;
export type PortfolioItemUpdate = Updatable<PortfolioItemTable>;

export class PortfolioItemTable extends BaseTable {
  readonly table = 'portfolio_items';

  columns = this.setColumns((t) => ({
    id: t.identity().primaryKey(),
    userId: t.integer().foreignKey('users', 'id'),
    title: t.text(),
    description: t.text().nullable(),
    imageUrl: t.text(),
    ...t.timestamps(),
  }));

  relations = {
    user: this.belongsTo(() => UserTable, {
      columns: ['userId'],
      references: ['id'],
    }),
  };
}
