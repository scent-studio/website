import User from '@/models/User';
import { ApiError, readJson, route } from '@/lib/http';
import { verifyRefreshToken } from '@/lib/auth';
import { sessionResponse } from '../_session';

export const POST = route({ limit: { key: 'refresh', max: 30, windowMs: 15 * 60_000 } }, async ({ req }) => {
  const { refreshToken } = await readJson(req);
  if (!refreshToken) throw ApiError.badRequest('Refresh token is required');
  try {
    const { id } = await verifyRefreshToken(refreshToken);
    const user = await User.findById(id);
    if (!user) throw new Error('no user');
    return sessionResponse(user);
  } catch {
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }
});
