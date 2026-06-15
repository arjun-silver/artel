import { change } from '../db-script';

change(async (db) => {
  await db.createTable('portfolio_items', (t) => ({
    id: t.identity().primaryKey(),
    userId: t.integer().foreignKey('users', 'id'),
    title: t.text(),
    description: t.text().nullable(),
    imageUrl: t.text(),
    ...t.timestamps(),
  }));
});
