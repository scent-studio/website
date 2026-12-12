import Order from '@/models/Order';
import { ApiError, readJson, route, updated } from '@/lib/http';
import { updateStatusSchema } from '@/lib/validators';
import { restoreStock } from '@/lib/orders';
import { bust } from '@/lib/crud';
import { TAGS } from '@/lib/data/util';

const TRANSITIONS: Record<string, string[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['packed', 'cancelled'],
  packed: ['shipped'],
  shipped: ['delivering'],
  delivering: ['delivered'],
  delivered: ['refunded'],
  cancelled: [],
  refunded: [],
};

export const PUT = route<{ id: string }>({ auth: 'admin' }, async ({ req, params }) => {
  const { status, note } = updateStatusSchema.parse(await readJson(req));
  const order: any = await Order.findById(params.id);
  if (!order) throw ApiError.notFound('Order not found');
  if (!TRANSITIONS[order.status]?.includes(status)) throw ApiError.badRequest(`Cannot transition from ${order.status} to ${status}`);

  order.status = status;
  if (status === 'delivered') {
    order.isDelivered = true;
    order.deliveredAt = new Date();
  }
  if (status === 'refunded' || status === 'cancelled') {
    await restoreStock(order.orderItems);
    bust([TAGS.products]);
  }
  await order.save(); // pre-save appends statusHistory
  if (note) {
    const last = order.statusHistory[order.statusHistory.length - 1];
    if (last) {
      last.note = note;
      await order.save();
    }
  }
  return updated(order);
});
