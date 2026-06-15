import { change } from '../db-script';

change(async (db) => {
  await db.createEnum('application_status', ['pending', 'accepted', 'rejected']);
});

change(async (db) => {
  await db.createTable(
    'applications',
    (t) => ({
      id: t.identity().primaryKey(),
      jobId: t.integer().foreignKey('jobs', 'id'),
      creatorId: t.integer().foreignKey('users', 'id'),
      message: t.text(),
      proposedPrice: t.integer(),
      status: t.enum('application_status').default('pending'),
      ...t.timestamps(),
    }),
    (t) => [t.unique(['jobId', 'creatorId'])],
  );
});
