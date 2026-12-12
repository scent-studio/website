import Order from '@/models/Order';
import { ApiError, ok, route } from '@/lib/http';

export const dynamic = 'force-dynamic';

export const GET = route<{ id: string }>({ auth: 'optional' }, async ({ params, user }) => {
  const order: any = await Order.findById(params.id)
    .populate('orderItems.product', 'name slug')
    .populate('user', 'name email phone')
    .populate('coupon', 'code type value');
  if (!order) throw ApiError.notFound('Order not found');
  // Guest orders are reachable by whoever holds the (unguessable) id; account orders only by owner/admin.
  if (order.user) {
    const ownerId = String(order.user._id ?? order.user);
    if (!user || (ownerId !== String(user._id) && user.role !== 'admin')) throw ApiError.forbidden('Not authorized to view this order');
  }
  return ok(order);
});
