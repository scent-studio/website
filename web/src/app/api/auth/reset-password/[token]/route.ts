import crypto from 'crypto';
import User from '@/models/User';
import { ApiError, readJson, route } from '@/lib/http';
import { resetPasswordSchema } from '@/lib/validators';
import { sessionResponse } from '../../_session';

export const PUT = route<{ token: string }>({ limit: { key: 'reset', max: 10, windowMs: 15 * 60_000 } }, async ({ req, params }) => {
  const { password } = resetPasswordSchema.parse(await readJson(req));
  const hashed = crypto.createHash('sha256').update(params.token).digest('hex');
  const user = await User.findOne({ resetPasswordToken: hashed, resetPasswordExpire: { $gt: new Date() } });
  if (!user) throw ApiError.badRequest('Invalid or expired reset token');
  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();
  return sessionResponse(user);
});
