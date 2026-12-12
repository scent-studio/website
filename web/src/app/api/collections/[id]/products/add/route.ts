import Collection from '@/models/Collection';
import { ApiError, readJson, route, updated } from '@/lib/http';
import { bust } from '@/lib/crud';
import { TAGS } from '@/lib/data/util';

export const PUT = route<{ id: string }>({ auth: 'admin' }, async ({ req, params }) => {
  const { productIds } = await readJson(req);
  const col = await Collection.findByIdAndUpdate(params.id, { $addToSet: { products: { $each: productIds || [] } } }, { new: true }).populate(
    'products',
    'name price discountedPrice slug'
  );
  if (!col) throw ApiError.notFound('Collection not found');
  bust([TAGS.collections]);
  return updated(col);
});
