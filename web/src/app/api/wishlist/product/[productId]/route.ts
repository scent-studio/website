import Wishlist from '@/models/Wishlist';
import { ok, route } from '@/lib/http';
import { loadWishlist } from '@/lib/wishlist';

export const DELETE = route<{ productId: string }>({ auth: 'user' }, async ({ params, user }) => {
  await Wishlist.updateOne({ user: user._id }, { $pull: { products: params.productId } });
  return ok(await loadWishlist(user._id));
});
