import Product from '@/models/Product';
import { ok, pageParams, paginate, route } from '@/lib/http';
import { dataFlag } from '@/lib/media';
import { toCard, LIST_PROJECTION } from '@/lib/data/products';
import { escapeRegex, plain } from '@/lib/data/util';

export const dynamic = 'force-dynamic';

/** Admin listing: includes hidden products, search by name/slug/SKU, never cached. */
export const GET = route({ auth: 'admin' }, async ({ req }) => {
  const { page, limit, skip, sp } = pageParams(req, 20);
  const filter: Record<string, unknown> = {};
  const search = sp.get('search')?.trim();
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: rx }, { slug: rx }, { 'sizes.sku': rx }];
  }
  if (sp.get('category')) filter.category = sp.get('category');
  const [docs, total] = await Promise.all([
    Product.find(filter, { ...LIST_PROJECTION, isVisible: 1, totalSales: 1, lowStockThreshold: 1, _thumb: dataFlag('$thumbnail') } as any)
      .populate('category', 'name slug')
      .populate('brand', 'name slug')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);
  return ok(plain(docs.map(toCard)), { count: total, pagination: paginate(page, limit, total), headers: { 'Cache-Control': 'private, no-store' } });
});
