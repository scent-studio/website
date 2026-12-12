import User from '@/models/User';
import { ApiError, readJson, route } from '@/lib/http';
import { updatePasswordSchema } from '@/lib/validators';
import { sessionResponse } from '../_session';

export const PUT = route({ auth: 'user', limit: { key: 'pw', max: 10, windowMs: 15 * 60_000 } }, async ({ req, user }) => {
  const { currentPassword, newPassword } = updatePasswordSchema.parse(await readJson(req));
  const doc: any = await User.findById(user._id).select('+password');
  if (!doc) throw ApiError.notFound('User not found');
  if (!(await doc.comparePassword(currentPassword))) throw ApiError.badRequest('Current password is incorrect');
  doc.password = newPassword;
  await doc.save();
  return sessionResponse(doc);
});
