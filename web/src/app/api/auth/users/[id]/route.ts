import User from '@/models/User';
import { ApiError, deleted, ok, route } from '@/lib/http';

export const GET = route<{ id: string }>({ auth: 'admin' }, async ({ params }) => {
  const user = await User.findById(params.id);
  if (!user) throw ApiError.notFound('User not found');
  return ok(user);
});

export const DELETE = route<{ id: string }>({ auth: 'admin' }, async ({ params, user }) => {
  if (String(user._id) === params.id) throw ApiError.badRequest('You cannot delete your own account');
  const doc = await User.findByIdAndDelete(params.id);
  if (!doc) throw ApiError.notFound('User not found');
  return deleted('User deleted successfully');
});
