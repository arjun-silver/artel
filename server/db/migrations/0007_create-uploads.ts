import { change } from '../db-script';

change(async (db) => {
  await db.createTable('uploads', (t) => ({
    id: t.text().primaryKey(),
    mimeType: t.text(),
    data: t.bytea(),
    ...t.timestamps(),
  }));
});
