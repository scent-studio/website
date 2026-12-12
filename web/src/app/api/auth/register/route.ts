import crypto from 'crypto';
import User from '@/models/User';
import { ApiError, readJson, route } from '@/lib/http';
import { registerSchema } from '@/lib/validators';
import { sendVerificationEmail } from '@/lib/email';
import { sessionResponse } from '../_session';

export const POST = route({ limit: { key: 'auth', max: 10, windowMs: 15 * 60_000 } }, async ({ req }) => {
  const body = registerSchema.parse(await readJson(req));
  if (await User.findOne({ email: body.email })) throw ApiError.conflict('User with this email already exists');

  const user = await User.create(body);
  user.verificationToken = crypto.randomBytes(32).toString('hex');
  await user.save({ validateBeforeSave: false });

  sendVerificationEmail(user.email, `${req.nextUrl.origin}/api/auth/verify-email/${user.verificationToken}`).catch(() =>
    console.warn('Verification email could not be sent')
  );
  return sessionResponse(user, 201);
});
