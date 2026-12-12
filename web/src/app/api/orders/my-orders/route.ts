import Order from '@/models/Order';
import { ok, pageParams, paginate, route } from '@/lib/http';

export const dynamic = 'force-dynamic';

export const GET = route({ auth: 'user' }, async ({ req, user }) => {
  const { page, limit, skip } = pageParams(req, 10);
  const [orders, total] = await Promise.all([
    Order.find({ user: user._id }).populate('orderItems.product', 'name slug').sort('-createdAt').skip(skip).limit(limit),
    Order.countDocuments({ user: user._id }),
  ]);
  return ok(orders, { count: total, pagination: paginate(page, limit, total) });
});
