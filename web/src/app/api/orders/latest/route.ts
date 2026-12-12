import Order from '@/models/Order';
import { ok, route } from '@/lib/http';

export const dynamic = 'force-dynamic';

/** Orders created after `since` — polled by the admin panel for new-order alerts. */
export const GET = route({ auth: 'admin' }, async ({ req }) => {
  const since = new Date(req.nextUrl.searchParams.get('since') || Date.now() - 60_000);
  const orders = await Order.find({ createdAt: { $gt: since } }, { total: 1, createdAt: 1, guestInfo: 1, user: 1 }).populate('user', 'name').sort('createdAt').limit(20).lean();
  return ok(
    orders.map((o: any) => ({ _id: o._id, total: o.total, createdAt: o.createdAt, customerName: o.guestInfo?.name || o.user?.name || 'Customer' }))
  );
});
