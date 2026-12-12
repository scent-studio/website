import { ok, route } from '@/lib/http';

// Never cache: depends on the session cookie.
export const dynamic = 'force-dynamic';

/** Returns the current user, or `data: null` for anonymous visitors (no 401 noise in the console). */
export const GET = route({ auth: 'optional' }, async ({ user }) => ok(user, { headers: { 'Cache-Control': 'private, no-store' } }));
