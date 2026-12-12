import { z } from 'zod';
import Newsletter from '@/models/Newsletter';
import { ApiError, created, ok, readJson, route } from '@/lib/http';

export const POST = route({ limit: { key: 'news', max: 10, windowMs: 60 * 60_000 } }, async ({ req }) => {
  const { email } = z.object({ email: z.string().trim().toLowerCase().email('Please provide a valid email') }).parse(await readJson(req));
  const existing: any = await Newsletter.findOne({ email });
  if (existing) {
    if (existing.isSubscribed) throw ApiError.conflict('Email is already subscribed to our newsletter');
    existing.isSubscribed = true;
    existing.subscribedAt = new Date();
    await existing.save();
    return ok(null, { message: 'Successfully resubscribed' });
  }
  await Newsletter.create({ email });
  return created(null, 'Successfully subscribed to our newsletter');
});
