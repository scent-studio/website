import Newsletter from '@/models/Newsletter';
import { ApiError, ok, route } from '@/lib/http';

export const GET = route<{ token: string }>({}, async ({ params }) => {
  const email = Buffer.from(params.token, 'base64url').toString('utf-8');
  const sub: any = await Newsletter.findOne({ email });
  if (!sub) throw ApiError.notFound('Subscription not found');
  sub.isSubscribed = false;
  await sub.save();
  return ok(null, { message: 'Successfully unsubscribed from our newsletter' });
});
