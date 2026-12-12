import Order from '@/models/Order';
import Coupon from '@/models/Coupon';
import { ApiError, route, updated } from '@/lib/http';
import { restoreStock } from '@/lib/orders';
import { bust } from '@/lib/crud';
import { TAGS } from '@/lib/data/util';

export const PUT = route<{ id: string }>({ auth: 'optional' }, async ({ params, user }) => {
  const order: any = await Order.findById(params.id);
  if (!order) throw ApiError.notFound('Order not found');
  if (order.user && (!user || (String(order.user) !== String(user._id) && user.role !== 'admin'))) {
    throw ApiError.forbidden('Not authorized to cancel this order');
  }
  if (!['pending', 'confirmed'].includes(order.status)) throw ApiError.badRequest('Order cannot be cancelled at this stage');

  order.status = 'cancelled';
  await order.save();
  await restoreStock(order.orderItems);
  if (order.coupon) await Coupon.updateOne({ _id: order.coupon, usageCount: { $gt: 0 } }, { $inc: { usageCount: -1 } });
  bust([TAGS.products]);
  return updated(order);
});
