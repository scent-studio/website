import Review from '@/models/Review';
import { ApiError, deleted, readJson, route, updated } from '@/lib/http';
import { reviewUpdateSchema } from '@/lib/validators';

export const PUT = route<{ id: string }>({ auth: 'user' }, async ({ req, params, user }) => {
  const review: any = await Review.findById(params.id);
  if (!review) throw ApiError.notFound('Review not found');
  if (String(review.user) !== String(user._id) && user.role !== 'admin') throw ApiError.forbidden('Not authorized to update this review');
  const body = reviewUpdateSchema.parse(await readJson(req));
  review.set(body);
  review.isApproved = false; // edits go back to moderation
  await review.save();
  return updated(await Review.findById(review._id).populate('user', 'name avatar'));
});

export const DELETE = route<{ id: string }>({ auth: 'user' }, async ({ params, user }) => {
  const review: any = await Review.findById(params.id);
  if (!review) throw ApiError.notFound('Review not found');
  if (String(review.user) !== String(user._id) && user.role !== 'admin') throw ApiError.forbidden('Not authorized to delete this review');
  await review.deleteOne();
  // keep the product's aggregate rating accurate
  const Product = (await import('@/models/Product')).default;
  const product: any = await Product.findById(review.product);
  await product?.updateRating();
  return deleted('Review deleted successfully');
});
