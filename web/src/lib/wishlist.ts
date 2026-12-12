import Wishlist from '@/models/Wishlist';
import Product from '@/models/Product';
import { dataFlag, resolveImage } from './media';
import { plain } from './data/util';

export async function loadWishlist(userId: unknown) {
  const wl: any = await Wishlist.findOneAndUpdate({ user: userId }, { $setOnInsert: { user: userId, products: [] } }, { upsert: true, new: true }).lean();
  const products: any[] = await Product.find(
    { _id: { $in: wl.products }, isVisible: true },
    { name: 1, slug: 1, price: 1, discount: 1, discountedPrice: 1, rating: 1, numReviews: 1, brand: 1, updatedAt: 1, _thumb: dataFlag('$thumbnail'), _img0: dataFlag({ $arrayElemAt: ['$images', 0] }) } as any
  )
    .populate('brand', 'name slug')
    .lean();
  return plain({
    ...wl,
    products: products.map(({ _thumb, _img0, ...p }) => ({
      ...p,
      images: [_thumb ? resolveImage(_thumb, 'product', p._id, 'thumb', p.updatedAt) : resolveImage(_img0, 'product', p._id, 0, p.updatedAt)].filter(Boolean),
    })),
  });
}
