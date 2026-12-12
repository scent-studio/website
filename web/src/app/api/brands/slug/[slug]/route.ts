import { ApiError, ok, route } from '@/lib/http';
import Brand from '@/models/Brand';

export const GET = route<{ slug: string }>({}, async ({ params }) => {
  const doc = await Brand.findOne({ slug: params.slug });
  if (!doc) throw ApiError.notFound('Brand not found');
  return ok(doc);
});
