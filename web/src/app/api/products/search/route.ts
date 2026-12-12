import { ApiError, ok, pageParams, paginate, route } from '@/lib/http';
import { getProducts } from '@/lib/data/products';

export const GET = route({ limit: { key: 'search', max: 60, windowMs: 60_000 } }, async ({ req }) => {
  const { page, limit, sp } = pageParams(req, 20, 50);
  const q = sp.get('q')?.trim();
  if (!q) throw ApiError.badRequest('Search query is required');
  const { items, total } = await getProducts({ search: q, page, limit });
  return ok(items, { count: total, pagination: paginate(page, limit, total) });
});
