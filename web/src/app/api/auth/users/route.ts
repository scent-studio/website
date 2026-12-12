import User from '@/models/User';
import { ok, pageParams, paginate, route } from '@/lib/http';

export const GET = route({ auth: 'admin' }, async ({ req }) => {
  const { page, limit, skip } = pageParams(req, 10);
  const [users, total] = await Promise.all([User.find().sort('-createdAt').skip(skip).limit(limit), User.countDocuments()]);
  return ok(users, { count: total, pagination: paginate(page, limit, total) });
});
