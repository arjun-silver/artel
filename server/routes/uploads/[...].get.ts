import { db } from '../../db/db';

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, '_');

  if (!id) {
    throw createError({ statusCode: 404 });
  }

  const upload = await db.uploads.findOptional(id);
  if (!upload) {
    throw createError({ statusCode: 404 });
  }

  setResponseHeader(event, 'Content-Type', upload.mimeType || 'application/octet-stream');
  setResponseHeader(event, 'Cache-Control', 'public, max-age=31536000, immutable');

  return Buffer.from(upload.data);
});
