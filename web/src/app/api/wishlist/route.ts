import Wishlist from '@/models/Wishlist';
import { loadWishlist } from '@/lib/wishlist';
import { ok, route } from '@/lib/http';

export const dynamic = 'force-dynamic';


export const GET = route({ auth: 'user' }, async ({ user }) => ok(await loadWishlist(user._id)));

export const DELETE = route({ auth: 'user' }, async ({ user }) => {
  await Wishlist.updateOne({ user: user._id }, { $set: { products: [] } });
  return ok(await loadWishlist(user._id));
});
