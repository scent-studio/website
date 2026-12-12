import Blog from '@/models/Blog';
import { ApiError, ok, route } from '@/lib/http';

export const GET = route<{ slug: string }>({}, async ({ params }) => {
  const doc = await Blog.findOne({ slug: params.slug, isPublished: true });
  if (!doc) throw ApiError.notFound('Blog post not found');
  return ok(doc);
});
