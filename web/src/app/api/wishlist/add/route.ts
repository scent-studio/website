import Wishlist from '@/models/Wishlist';
import Product from '@/models/Product';
import { ApiError, ok, readJson, route } from '@/lib/http';
import { loadWishlist } from '@/lib/wishlist';

export const POST = route({ auth: 'user' }, async ({ req, user }) => {
  const { productId } = await readJson(req);
  if (!(await Product.exists({ _id: productId }))) throw ApiError.notFound('Product not found');
  await Wishlist.updateOne({ user: user._id }, { $addToSet: { products: productId } }, { upsert: true });
  return ok(await loadWishlist(user._id));
});
