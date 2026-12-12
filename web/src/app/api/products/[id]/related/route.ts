import { ok, route } from '@/lib/http';
import { getRelatedProducts } from '@/lib/data/products';

export const GET = route<{ id: string }>({}, async ({ params }) => ok(await getRelatedProducts(params.id)));
