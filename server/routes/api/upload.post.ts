import { randomUUID } from 'node:crypto';
import { db } from '../../db/db';

const MAX_SIZE = 5 * 1024 * 1024; // 5 МБ

const extByMime: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/gif': '.gif',
  'image/webp': '.webp',
  'image/svg+xml': '.svg',
};

export default defineEventHandler(async (event) => {
  await requireUserSession(event);

  const form = await readMultipartFormData(event);
  const file = form?.find((part) => part.name === 'file' && part.filename);

  if (!file || !file.type?.startsWith('image/') || file.data.length > MAX_SIZE) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Можно загружать только изображения до 5 МБ',
    });
  }

  // Расширение берём из имени файла, иначе по mime-типу.
  const fromName = file.filename?.includes('.')
    ? `.${file.filename.split('.').pop()!.toLowerCase()}`
    : '';
  const ext = fromName || extByMime[file.type] || '';

  const id = `${randomUUID()}${ext}`;

  // Храним содержимое в БД — деплой stateless, файлы переживают перезапуски.
  await db.uploads.create({
    id,
    mimeType: file.type,
    data: file.data,
  });

  return { url: `/uploads/${id}` };
});
