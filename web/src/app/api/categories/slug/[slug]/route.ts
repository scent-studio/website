import { ApiError, ok, route } from '@/lib/http';
import Category from '@/models/Category';

export const GET = route<{ slug: string }>({}, async ({ params }) => {
  const doc = await Category.findOne({ slug: params.slug });
  if (!doc) throw ApiError.notFound('Category not found');
  return ok(doc);
});
