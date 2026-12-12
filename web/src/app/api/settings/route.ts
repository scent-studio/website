import Settings from '@/models/Settings';
import { ok, readJson, route, updated } from '@/lib/http';
import { bust } from '@/lib/crud';
import { TAGS } from '@/lib/data/util';
import { getPublicSettings } from '@/lib/data/content';

// Public read exposes only the safe subset; admins get everything.
export const GET = route({ auth: 'optional' }, async ({ user }) => {
  if (user?.role === 'admin') {
    const s = (await Settings.findOne()) ?? (await Settings.create({ storeName: 'Scent Studio' }));
    return ok(s);
  }
  return ok(await getPublicSettings());
});

export const PUT = route({ auth: 'admin' }, async ({ req }) => {
  const body = await readJson(req);
  const existing = (await Settings.findOne()) ?? (await Settings.create({ storeName: 'Scent Studio' }));
  const doc = await Settings.findByIdAndUpdate(existing._id, body, { new: true, runValidators: true });
  bust([TAGS.settings]);
  return updated(doc);
});
