import { ok, readJson, route } from '@/lib/http';
import { validateCouponSchema } from '@/lib/validators';
import { evaluateCoupon } from '@/lib/orders';

// Guests check out too, so coupon validation no longer requires a login.
export const POST = route({ limit: { key: 'coupon', max: 30, windowMs: 10 * 60_000 } }, async ({ req }) => {
  const { code, subtotal = 0 } = validateCouponSchema.parse(await readJson(req));
  const { coupon, discountAmount } = await evaluateCoupon(code, subtotal);
  return ok({
    coupon: { _id: coupon._id, code: coupon.code, type: coupon.type, value: coupon.value },
    discountAmount,
    finalAmount: subtotal ? subtotal - discountAmount : undefined,
  });
});
