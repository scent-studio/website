import User from '@/models/User';
import { ApiError, readJson, route, updated } from '@/lib/http';

export const PUT = route<{ id: string }>({ auth: 'admin' }, async ({ req, params, user }) => {
  const { role } = await readJson(req);
  if (!['admin', 'customer'].includes(role)) throw ApiError.badRequest('Invalid role');
  if (String(user._id) === params.id && role !== 'admin') throw ApiError.badRequest('You cannot remove your own admin role');
  const doc = await User.findByIdAndUpdate(params.id, { role }, { new: true, runValidators: true });
  if (!doc) throw ApiError.notFound('User not found');
  return updated(doc);
});
