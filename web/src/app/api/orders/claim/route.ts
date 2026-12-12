import Order from '@/models/Order';
import { ok, route } from '@/lib/http';

export const POST = route({ auth: 'user' }, async ({ user }) => {
  if (!user.email) return ok({ claimed: 0 });
  const r = await Order.updateMany(
    { user: null, isGuestOrder: true, 'guestInfo.email': user.email },
    { $set: { user: user._id, isGuestOrder: false } }
  );
  return ok({ claimed: r.modifiedCount });
});
