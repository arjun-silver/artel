import type { Insertable, Selectable } from 'orchid-orm';
import { BaseTable } from '../base-table';

export type Upload = Selectable<UploadTable>;
export type UploadNew = Insertable<UploadTable>;

// Загруженные изображения храним прямо в БД (bytea), чтобы деплой был
// stateless и картинки переживали перезапуски на бесплатном хостинге.
export class UploadTable extends BaseTable {
  readonly table = 'uploads';

  columns = this.setColumns((t) => ({
    // id = имя файла в URL (`<uuid>.<ext>`), отдаётся как /uploads/<id>
    id: t.text().primaryKey(),
    mimeType: t.text(),
    data: t.bytea(),
    ...t.timestamps(),
  }));
}
