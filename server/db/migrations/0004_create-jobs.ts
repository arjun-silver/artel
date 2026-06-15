import { change } from '../db-script';

change(async (db) => {
  await db.createEnum('job_status', ['open', 'in_progress', 'closed']);
});

change(async (db) => {
  await db.createTable('jobs', (t) => ({
    id: t.identity().primaryKey(),
    clientId: t.integer().foreignKey('users', 'id'),
    title: t.text(),
    description: t.text(),
    category: t.text(),
    budget: t.integer(),
    deadline: t.date().nullable(),
    status: t.enum('job_status').default('open'),
    selectedCreatorId: t.integer().foreignKey('users', 'id').nullable(),
    ...t.timestamps(),
  }));
});
