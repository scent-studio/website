import Analytics from '@/models/Analytics';
import { ok, route } from '@/lib/http';

export const GET = route({ auth: 'admin' }, async ({ req }) => {
  const sp = req.nextUrl.searchParams;
  const filter: Record<string, any> = {};
  if (sp.get('startDate')) filter.date = { $gte: new Date(sp.get('startDate')!) };
  if (sp.get('endDate')) filter.date = { ...(filter.date || {}), $lte: new Date(sp.get('endDate')!) };
  return ok(await Analytics.find(filter).sort('date'));
});
