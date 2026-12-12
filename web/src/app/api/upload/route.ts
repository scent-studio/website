import { ApiError, ok, route } from '@/lib/http';
import { storeImage } from '@/lib/upload';

export const POST = route({ auth: 'admin' }, async ({ req }) => {
  const form = await req.formData();
  const files = form.getAll('images').filter((f): f is File => f instanceof File);
  if (!files.length) throw ApiError.badRequest('No images uploaded');
  if (files.length > 5) throw ApiError.badRequest('Upload at most 5 images at a time');
  const urls = await Promise.all(files.map((f) => storeImage(f, { folder: 'products', maxWidth: 1200, quality: 80 })));
  return ok({ urls });
});
