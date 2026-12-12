import mongoose from 'mongoose';
import Order from '@/models/Order';
import { created, ok, pageParams, paginate, readJson, route } from '@/lib/http';
import { ApiError } from '@/lib/http';
import { createOrderSchema } from '@/lib/validators';
import { priceOrder } from '@/lib/orders';
import { sendOrderConfirmationEmail } from '@/lib/email';
import { escapeRegex } from '@/lib/data/util';
import { bust } from '@/lib/crud';
import { TAGS } from '@/lib/data/util';

export const dynamic = 'force-dynamic';

// Guests may place an order; the order id acts as their access token (as before).
export const POST = route({ auth: 'optional', limit: { key: 'order', max: 20, windowMs: 60 * 60_000 } }, async ({ req, user }) => {
  const body = createOrderSchema.parse(await readJson(req));
  const isGuest = !user;
  if (isGuest && !body.guestInfo?.phone) throw ApiError.badRequest('Phone number is required to place a guest order');
  if (isGuest && !body.guestInfo?.email) throw ApiError.badRequest('Email is required to place a guest order');

  const priced = await priceOrder(body.orderItems, body.coupon);

  const order = await Order.create({
    user: isGuest ? null : user._id,
    isGuestOrder: isGuest,
    guestInfo: isGuest
      ? {
          name: body.guestInfo?.name || body.shippingAddress.name || 'Guest',
          email: body.guestInfo?.email,
          phone: body.guestInfo?.phone || body.shippingAddress.phone,
        }
      : undefined,
    orderItems: priced.lines,
    shippingAddress: body.shippingAddress,
    billingAddress: body.billingAddress,
    paymentMethod: body.paymentMethod,
    subtotal: priced.subtotal,
    tax: priced.tax,
    shippingCost: priced.shippingCost,
    discount: priced.discount,
    total: priced.total,
    coupon: priced.couponDoc?._id,
  });

  // Atomic per-size stock decrement; guards against overselling under concurrency.
  for (const { product, quantity, sizeInfo } of priced.toUpdate) {
    const r = await mongoose.model('Product').updateOne(
      { _id: product._id, sizes: { $elemMatch: { size: sizeInfo.size, stock: { $gte: quantity } } } },
      { $inc: { 'sizes.$.stock': -quantity, stock: -quantity, totalSales: quantity } }
    );
    if (r.modifiedCount === 0) console.warn(`Stock race on product ${product._id} (${sizeInfo.size})`);
  }
  if (priced.couponDoc) await priced.couponDoc.updateOne({ $inc: { usageCount: 1 } });
  bust([TAGS.products]);

  const email = user?.email || body.guestInfo?.email;
  if (email) sendOrderConfirmationEmail(email, order).catch((e) => console.warn('Order email failed:', e?.message || e));

  const populated = await Order.findById(order._id).populate('orderItems.product', 'name slug').populate('user', 'name email');
  return created(populated);
});

export const GET = route({ auth: 'admin' }, async ({ req }) => {
  const { page, limit, skip, sp } = pageParams(req, 20);
  const filter: Record<string, any> = {};
  if (sp.get('status')) filter.status = sp.get('status');
  const start = sp.get('startDate');
  const end = sp.get('endDate');
  if (start || end) {
    filter.createdAt = {};
    if (start) filter.createdAt.$gte = new Date(start);
    if (end) filter.createdAt.$lte = new Date(end);
  }
  const term = sp.get('search')?.trim();
  if (term) {
    const rx = new RegExp(escapeRegex(term), 'i');
    const or: any[] = [{ 'guestInfo.name': rx }, { 'guestInfo.email': rx }, { 'shippingAddress.name': rx }];
    if (mongoose.Types.ObjectId.isValid(term)) or.push({ _id: term });
    filter.$or = or;
  }
  const [orders, total] = await Promise.all([
    Order.find(filter).populate('user', 'name email').sort('-createdAt').skip(skip).limit(limit),
    Order.countDocuments(filter),
  ]);
  return ok(orders, { count: total, pagination: paginate(page, limit, total) });
});
