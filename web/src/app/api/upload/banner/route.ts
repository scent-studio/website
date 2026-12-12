import { ApiError, ok, route } from '@/lib/http';
import { storeImage } from '@/lib/upload';

export const POST = route({ auth: 'admin' }, async ({ req }) => {
  const file = (await req.formData()).get('image');
  if (!(file instanceof File)) throw ApiError.badRequest('No image uploaded');
  return ok({ url: await storeImage(file, { folder: 'banners', maxWidth: 1920, quality: 82 }) });
});
