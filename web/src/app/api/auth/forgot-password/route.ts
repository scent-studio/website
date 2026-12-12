import crypto from 'crypto';
import User from '@/models/User';
import { ok, readJson, route } from '@/lib/http';
import { forgotPasswordSchema } from '@/lib/validators';
import { sendPasswordResetEmail } from '@/lib/email';

export const POST = route({ limit: { key: 'forgot', max: 5, windowMs: 15 * 60_000 } }, async ({ req }) => {
  const { email } = forgotPasswordSchema.parse(await readJson(req));
  const generic = ok(null, { message: 'If that email is registered, a reset link has been sent' });

  const user = await User.findOne({ email });
  if (!user) return generic; // don't reveal which emails exist

  const resetToken = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.resetPasswordExpire = new Date(Date.now() + 10 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  try {
    // Link goes to the page that collects the new password (the old API link pointed at a PUT-only route).
    await sendPasswordResetEmail(user.email, `${req.nextUrl.origin}/reset-password/${resetToken}`);
  } catch {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });
  }
  return generic;
});
