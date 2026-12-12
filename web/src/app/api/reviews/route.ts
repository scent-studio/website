import Review from '@/models/Review';
import { ok, pageParams, paginate, route } from '@/lib/http';

export const dynamic = 'force-dynamic';

export const GET = route({ auth: 'admin' }, async ({ req }) => {
  const { page, limit, skip, sp } = pageParams(req, 20);
  const filter: Record<string, unknown> = {};
  if (sp.get('isApproved') !== null) filter.isApproved = sp.get('isApproved') === 'true';
  const [reviews, total] = await Promise.all([
    Review.find(filter, { images: 0 }).populate('user', 'name email avatar').populate('product', 'name slug').sort('-createdAt').skip(skip).limit(limit),
    Review.countDocuments(filter),
  ]);
  return ok(reviews, { count: total, pagination: paginate(page, limit, total) });
});
