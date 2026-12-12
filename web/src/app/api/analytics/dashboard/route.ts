import Order from '@/models/Order';
import Product from '@/models/Product';
import User from '@/models/User';
import Review from '@/models/Review';
import { ok, route } from '@/lib/http';
import { dataFlag, resolveImage } from '@/lib/media';
import { plain } from '@/lib/data/util';

export const dynamic = 'force-dynamic';

const productThumbs = (rows: any[]) =>
  rows.map((p) => ({
    ...p,
    images: [p._thumb ? resolveImage(p._thumb, 'product', p._id, 'thumb', p.updatedAt) : resolveImage(p._img0, 'product', p._id, 0, p.updatedAt)].filter(Boolean),
    _thumb: undefined,
    _img0: undefined,
  }));
const thumbProjection = { name: 1, slug: 1, totalSales: 1, price: 1, stock: 1, lowStockThreshold: 1, updatedAt: 1, _thumb: dataFlag('$thumbnail'), _img0: dataFlag({ $arrayElemAt: ['$images', 0] }) };

export const GET = route({ auth: 'admin' }, async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d30 = new Date(Date.now() - 30 * 86400_000);
  const m12 = new Date();
  m12.setMonth(m12.getMonth() - 12);
  const lowStock = { $expr: { $lte: ['$stock', '$lowStockThreshold'] } };
  const sumTotal = [{ $group: { _id: null, total: { $sum: '$total' } } }];

  const [
    todayOrders, todayRev, totalUsers, totalProducts, lowStockCount, totalOrders, pendingOrders, totalRev,
    revenueByDay, ordersByMonth, recentOrders, topProducts, latestReviews, lowStockProducts,
  ] = await Promise.all([
    Order.countDocuments({ createdAt: { $gte: today } }),
    Order.aggregate([{ $match: { createdAt: { $gte: today }, status: { $ne: 'cancelled' } } }, ...sumTotal]),
    User.countDocuments(),
    Product.countDocuments(),
    Product.countDocuments(lowStock),
    Order.countDocuments(),
    Order.countDocuments({ status: 'pending' }),
    Order.aggregate([{ $match: { status: { $ne: 'cancelled' }, isPaid: true } }, ...sumTotal]),
    Order.aggregate([
      { $match: { createdAt: { $gte: d30 }, status: { $ne: 'cancelled' } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$total' }, orders: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $match: { createdAt: { $gte: m12 } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Order.find().populate('user', 'name email').sort('-createdAt').limit(5).select('_id user guestInfo orderItems total status createdAt isGuestOrder').lean({ virtuals: true }),
    Product.find({ isVisible: true }, thumbProjection as any).sort('-totalSales').limit(5).lean(),
    Review.find().populate('user', 'name avatar').populate('product', 'name slug').sort('-createdAt').limit(5).select('_id user product rating title comment isApproved createdAt').lean(),
    Product.find({ isVisible: true, ...lowStock }, thumbProjection as any).sort('stock').limit(10).lean(),
  ]);

  return ok(
    plain({
      todayOrders,
      todayRevenue: todayRev[0]?.total ?? 0,
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue: totalRev[0]?.total ?? 0,
      lowStockCount,
      pendingOrders,
      revenueByDay: revenueByDay.map((r: any) => ({ date: r._id, revenue: r.revenue, orders: r.orders })),
      ordersByMonth: ordersByMonth.map((o: any) => ({ month: o._id, count: o.count })),
      recentOrders: recentOrders.map((o: any) => ({ ...o, orderStatus: o.status, orderItems: (o.orderItems || []).map((i: any) => ({ ...i })) })),
      topProducts: productThumbs(topProducts),
      latestReviews,
      lowStockProducts: productThumbs(lowStockProducts),
    }),
    { headers: { 'Cache-Control': 'private, no-store' } }
  );
});
