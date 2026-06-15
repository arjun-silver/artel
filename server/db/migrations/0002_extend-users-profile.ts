import { change } from '../db-script';

change(async (db) => {
  await db.changeTable('users', (t) => ({
    avatarUrl: t.add(t.text().nullable()),
    bio: t.add(t.text().nullable()),
    skills: t.add(t.array(t.text()).default([])),
  }));
});
