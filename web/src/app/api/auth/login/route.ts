import User from '@/models/User';
import { ApiError, readJson, route } from '@/lib/http';
import { loginSchema } from '@/lib/validators';
import { sessionResponse } from '../_session';

export const POST = route({ limit: { key: 'login', max: 10, windowMs: 15 * 60_000 } }, async ({ req }) => {
  const { email, password } = loginSchema.parse(await readJson(req));
  const user: any = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) throw ApiError.unauthorized('Invalid email or password');
  return sessionResponse(user);
});
