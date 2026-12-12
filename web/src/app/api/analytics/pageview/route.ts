import Analytics from '@/models/Analytics';
import { readJson, route } from '@/lib/http';
import { NextResponse } from 'next/server';

export const POST = route({ limit: { key: 'pv', max: 120, windowMs: 60_000 } }, async ({ req }) => {
  const { route: path } = await readJson(req).catch(() => ({ route: '/' }));
  await (Analytics as any).recordPageView(String(path || '/').slice(0, 200)).catch(() => {});
  return NextResponse.json({ success: true });
});
