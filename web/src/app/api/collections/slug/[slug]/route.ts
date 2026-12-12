import { ApiError, ok, route } from '@/lib/http';
import Collection from '@/models/Collection';

export const GET = route<{ slug: string }>({}, async ({ params }) => {
  const doc = await Collection.findOne({ slug: params.slug });
  if (!doc) throw ApiError.notFound('Collection not found');
  return ok(doc);
});
