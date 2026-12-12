import { NextResponse } from 'next/server';
import User from '@/models/User';
import { route } from '@/lib/http';

export const GET = route<{ token: string }>({}, async ({ req, params }) => {
  const user = await User.findOne({ verificationToken: params.token });
  if (!user) return NextResponse.redirect(new URL('/login?verified=0', req.url));
  user.isVerified = true;
  user.verificationToken = undefined;
  await user.save({ validateBeforeSave: false });
  return NextResponse.redirect(new URL('/login?verified=1', req.url));
});
