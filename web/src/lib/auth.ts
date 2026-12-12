import { SignJWT, jwtVerify } from 'jose';
import type { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import User from '@/models/User';
import { connectDB } from './db';

const secret = (name: 'JWT_SECRET' | 'JWT_REFRESH_SECRET') => {
  const v = process.env[name];
  if (!v) {
    if (process.env.NODE_ENV === 'production') throw new Error(`${name} must be set`);
    return new TextEncoder().encode(`dev-${name}`);
  }
  return new TextEncoder().encode(v);
};

export const COOKIE_NAME = 'token';
const COOKIE_DAYS = 7;

export async function signAuthToken(payload: { id: string; role: string }) {
  return new SignJWT(payload).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('7d').sign(secret('JWT_SECRET'));
}
export async function signRefreshToken(payload: { id: string; role: string }) {
  return new SignJWT(payload).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('30d').sign(secret('JWT_REFRESH_SECRET'));
}
export async function verifyAuthToken(token: string) {
  const { payload } = await jwtVerify(token, secret('JWT_SECRET'));
  return payload as { id: string; role: string };
}
export async function verifyRefreshToken(token: string) {
  const { payload } = await jwtVerify(token, secret('JWT_REFRESH_SECRET'));
  return payload as { id: string; role: string };
}

function tokenFromRequest(req: NextRequest): string | undefined {
  const h = req.headers.get('authorization');
  if (h?.startsWith('Bearer ')) return h.split(' ')[1];
  return req.cookies.get(COOKIE_NAME)?.value;
}

/** Resolve the logged-in user for a route handler (null when anonymous / invalid token). */
export async function getAuthUser(req: NextRequest) {
  const token = tokenFromRequest(req);
  if (!token || token === 'none') return null;
  try {
    const { id } = await verifyAuthToken(token);
    return await User.findById(id);
  } catch {
    return null;
  }
}

/** Resolve the logged-in user inside Server Components / Server Actions. */
export async function getServerUser() {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { id } = await verifyAuthToken(token);
    await connectDB();
    return await User.findById(id).lean();
  } catch {
    return null;
  }
}

export function setAuthCookie(res: NextResponse, token: string) {
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: COOKIE_DAYS * 24 * 60 * 60,
  });
}
export function clearAuthCookie(res: NextResponse) {
  res.cookies.set(COOKIE_NAME, '', { httpOnly: true, path: '/', maxAge: 0 });
}
