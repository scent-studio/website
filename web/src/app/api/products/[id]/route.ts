import mongoose from 'mongoose';
import Product from '@/models/Product';
import { ApiError, deleted, ok, readJson, route, updated } from '@/lib/http';
import { productUpdateSchema } from '@/lib/validators';
import { bust } from '@/lib/crud';
import { TAGS } from '@/lib/data/util';
import { generateThumbnail } from '@/lib/images';

export const dynamic = 'force-dynamic';

const populated = (id: unknown) => Product.findById(id).populate('category', 'name slug').populate('brand', 'name slug');

// Full document (raw images) — used by the admin editor so a save round-trips losslessly.
export const GET = route<{ id: string }>({ auth: 'admin' }, async ({ params }) => {
  if (!mongoose.Types.ObjectId.isValid(params.id)) throw ApiError.notFound('Product not found');
  const doc = await populated(params.id);
  if (!doc) throw ApiError.notFound('Product not found');
  return ok(doc);
});

export const PUT = route<{ id: string }>({ auth: 'admin' }, async ({ req, params }) => {
  const product = await Product.findById(params.id);
  if (!product) throw ApiError.notFound('Product not found');
  const { price, discountedPrice, discount, ...rest } = productUpdateSchema.parse(await readJson(req)) as any;
  if (!rest.brand) delete rest.brand;
  if (price !== undefined) product.price = price;
  if (discountedPrice !== undefined) product.discountedPrice = discountedPrice;
  if (discount !== undefined) product.discount = discount;
  product.set(rest);
  if (rest.images?.[0]) product.thumbnail = await generateThumbnail(rest.images[0]);
  await product.save();
  bust([TAGS.products]);
  return updated(await populated(product._id));
});

export const DELETE = route<{ id: string }>({ auth: 'admin' }, async ({ params }) => {
  const doc = await Product.findByIdAndDelete(params.id);
  if (!doc) throw ApiError.notFound('Product not found');
  bust([TAGS.products]);
  return deleted('Product deleted successfully');
});
