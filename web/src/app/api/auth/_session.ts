import { NextResponse } from 'next/server';
import { signAuthToken, signRefreshToken, setAuthCookie } from '@/lib/auth';
import { ok } from '@/lib/http';

/** Respond with the user and set the httpOnly session cookie (token is never exposed to JS). */
export async function sessionResponse(user: any, status = 200): Promise<NextResponse> {
  const payload = { id: String(user._id), role: user.role };
  const [token, refreshToken] = await Promise.all([signAuthToken(payload), signRefreshToken(payload)]);
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.password;
  delete obj.verificationToken;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpire;
  const res = ok({ user: obj, refreshToken }, { status });
  setAuthCookie(res, token);
  return res;
}
