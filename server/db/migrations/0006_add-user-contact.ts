import { change } from '../db-script';

change(async (db) => {
  // Необязательный контакт (Telegram / Behance / сайт), который раскрывается
  // второй стороне только после того, как заказчик выбрал исполнителя.
  await db.changeTable('users', (t) => ({
    contact: t.add(t.text().nullable()),
  }));
});
