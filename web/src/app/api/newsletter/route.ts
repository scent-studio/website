import Newsletter from '@/models/Newsletter';
import { ok, pageParams, paginate, route } from '@/lib/http';

export const GET = route({ auth: 'admin' }, async ({ req }) => {
  const { page, limit, skip, sp } = pageParams(req, 20);
  const filter: Record<string, unknown> = {};
  if (sp.get('isSubscribed') !== null) filter.isSubscribed = sp.get('isSubscribed') === 'true';
  const [rows, total] = await Promise.all([Newsletter.find(filter).sort('-createdAt').skip(skip).limit(limit), Newsletter.countDocuments(filter)]);
  return ok(rows, { count: total, pagination: paginate(page, limit, total) });
});
