import Order from '@/models/Order';
import { ApiError, readJson, route, updated } from '@/lib/http';

export const PUT = route<{ id: string }>({ auth: 'admin' }, async ({ req, params }) => {
  const { paymentStatus, paymentResult } = await readJson(req);
  if (!['pending', 'processing', 'completed', 'failed', 'refunded'].includes(paymentStatus)) throw ApiError.badRequest('Invalid payment status');
  const order: any = await Order.findById(params.id);
  if (!order) throw ApiError.notFound('Order not found');
  order.paymentStatus = paymentStatus;
  if (paymentResult) order.paymentResult = paymentResult;
  if (paymentStatus === 'completed') {
    order.isPaid = true;
    order.paidAt = new Date();
  }
  await order.save();
  return updated(order);
});
