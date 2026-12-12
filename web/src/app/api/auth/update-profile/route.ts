import User from '@/models/User';
import { readJson, route, updated } from '@/lib/http';
import { updateProfileSchema } from '@/lib/validators';

export const PUT = route({ auth: 'user' }, async ({ req, user }) => {
  const body = updateProfileSchema.parse(await readJson(req));
  const doc = await User.findByIdAndUpdate(user._id, body, { new: true, runValidators: true });
  return updated(doc);
});
