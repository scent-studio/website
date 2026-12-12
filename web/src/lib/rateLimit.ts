// Best-effort per-instance limiter. Good enough to blunt brute force on a single instance;
// for strict global limits put Vercel Firewall rate-limit rules in front of /api/auth/*.
const hits = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || now > entry.reset) {
    hits.set(key, { count: 1, reset: now + windowMs });
    if (hits.size > 5000) for (const [k, v] of hits) if (now > v.reset) hits.delete(k);
    return true;
  }
  entry.count += 1;
  return entry.count <= max;
}
