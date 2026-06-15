import { change } from '../db-script';

change(async (db) => {
  await db.createEnum('user_role', ['client', 'creator']);
});

change(async (db) => {
  await db.createTable('users', (t) => ({
    id: t.identity().primaryKey(),
    email: t.text().unique(),
    passwordHash: t.text(),
    role: t.enum('user_role'),
    displayName: t.text().nullable(),
    ...t.timestamps(),
  }));
});
