import { ApiError, ok, route } from '@/lib/http';
import { getProductBySlug } from '@/lib/data/products';

export const GET = route<{ slug: string }>({}, async ({ params }) => {
  const product = await getProductBySlug(params.slug);
  if (!product) throw ApiError.notFound('Product not found');
  return ok(product, { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } });
});
