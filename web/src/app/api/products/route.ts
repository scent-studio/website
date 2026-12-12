import Product from '@/models/Product';
import { ok, pageParams, paginate, readJson, route, created } from '@/lib/http';
import { productSchema } from '@/lib/validators';
import { getProducts, type ProductQuery } from '@/lib/data/products';
import { bust } from '@/lib/crud';
import { TAGS } from '@/lib/data/util';
import { generateThumbnail } from '@/lib/images';

const bool = (v: string | null) => (v === 'true' ? true : undefined);
const num = (v: string | null) => (v != null && v !== '' && !Number.isNaN(Number(v)) ? Number(v) : undefined);

/** Storefront listing (cached, light projection). Admin listing: see /api/products/admin. */
export const GET = route({}, async ({ req }) => {
  const { page, limit, sp } = pageParams(req, 12);
  const q: ProductQuery = {
    page,
    limit,
    category: sp.get('category') || undefined,
    brand: sp.get('brand') || undefined,
    gender: sp.get('gender') || undefined,
    concentration: sp.get('concentration') || undefined,
    season: sp.get('season') || undefined,
    occasion: sp.get('occasion') || undefined,
    search: sp.get('search') || sp.get('q') || undefined,
    minPrice: num(sp.get('minPrice')),
    maxPrice: num(sp.get('maxPrice')),
    sortBy: sp.get('sortBy') || undefined,
    sortOrder: sp.get('sortOrder') === 'asc' ? 'asc' : 'desc',
    tags: sp.get('tags')?.split(',').filter(Boolean),
    size: sp.get('size') || undefined,
    flags: {
      isFeatured: bool(sp.get('isFeatured')),
      isTrending: bool(sp.get('isTrending')),
      isBestSeller: bool(sp.get('isBestSeller')),
      isNewArrival: bool(sp.get('isNewArrival')),
      isGiftSet: bool(sp.get('isGiftSet')),
    },
  };
  const { items, total } = await getProducts(q);
  return ok(items, {
    count: total,
    pagination: paginate(page, limit, total),
    headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' },
  });
});

export const POST = route({ auth: 'admin' }, async ({ req }) => {
  const body = productSchema.parse(await readJson(req));
  const data: any = { ...body };
  if (!data.brand) delete data.brand;
  if (data.images?.[0]) data.thumbnail = await generateThumbnail(data.images[0]);
  const doc = await Product.create(data);
  bust([TAGS.products]);
  return created(await Product.findById(doc._id).populate('category', 'name slug').populate('brand', 'name slug'));
});
