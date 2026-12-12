import Review from '@/models/Review';
import Product from '@/models/Product';
import { ApiError, created, ok, pageParams, paginate, readJson, route } from '@/lib/http';
import { reviewSchema } from '@/lib/validators';

export const dynamic = 'force-dynamic';

export const GET = route<{ productId: string }>({ auth: 'optional' }, async ({ req, params, user }) => {
  const { page, limit, skip } = pageParams(req, 10);
  const filter: Record<string, unknown> = { product: params.productId };
  if (user?.role !== 'admin') filter.isApproved = true;
  const [reviews, total] = await Promise.all([
    Review.find(filter).populate('user', 'name avatar').sort('-createdAt').skip(skip).limit(limit),
    Review.countDocuments(filter),
  ]);
  return ok(reviews, { count: total, pagination: paginate(page, limit, total) });
});

export const POST = route<{ productId: string }>({ auth: 'user', limit: { key: 'review', max: 10, windowMs: 60 * 60_000 } }, async ({ req, params, user }) => {
  const body = reviewSchema.parse(await readJson(req));
  if (!(await Product.exists({ _id: params.productId }))) throw ApiError.notFound('Product not found');
  if (await Review.findOne({ user: user._id, product: params.productId })) throw ApiError.badRequest('You have already reviewed this product');
  const review = await Review.create({ ...body, user: user._id, product: params.productId });
  return created(await Review.findById(review._id).populate('user', 'name avatar'), 'Review submitted for approval');
});
