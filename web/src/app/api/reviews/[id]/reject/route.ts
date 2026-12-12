import Review from '@/models/Review';
import Product from '@/models/Product';
import { ApiError, route, updated } from '@/lib/http';

export const PUT = route<{ id: string }>({ auth: 'admin' }, async ({ params }) => {
  const review: any = await Review.findByIdAndUpdate(params.id, { isApproved: false }, { new: true }).populate('user', 'name avatar');
  if (!review) throw ApiError.notFound('Review not found');
  const product: any = await Product.findById(review.product);
  await product?.updateRating();
  return updated(review);
});
