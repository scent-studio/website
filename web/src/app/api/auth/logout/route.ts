import { ok, route } from '@/lib/http';
import { clearAuthCookie } from '@/lib/auth';

const handler = route({}, async () => {
  const res = ok(null, { message: 'Logged out successfully' });
  clearAuthCookie(res);
  return res;
});
export const POST = handler;
export const GET = handler;
