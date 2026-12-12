/**
 * Legacy data stored product/banner/etc. images as base64 `data:` URLs inside MongoDB documents.
 * Shipping those in JSON/HTML is what made the old site slow. Queries use `dataFlag()` so the
 * database never returns the heavy string, and `resolveImage()` turns the marker into a small,
 * immutably-cached `/media/...` URL that `next/image` can optimise (AVIF/WebP, responsive sizes).
 * Real http(s) URLs and `/uploads/...` paths pass straight through.
 */
export const DATA_MARKER = '__data__';

/** Mongo aggregation expression: keep real URLs, replace data: URLs with a marker. */
export const dataFlag = (path: string | Record<string, unknown>) => ({
  $cond: [{ $eq: [{ $substrCP: [path, 0, 5] }, 'data:'] }, DATA_MARKER, path],
});

/** Same for an array of strings. */
export const dataFlagArray = (field: string) => ({
  $map: {
    input: { $ifNull: [`$${field}`, []] },
    as: 'i',
    in: { $cond: [{ $eq: [{ $substrCP: ['$$i', 0, 5] }, 'data:'] }, DATA_MARKER, '$$i'] },
  },
});

export type MediaKind = 'product' | 'banner' | 'category' | 'collection' | 'brand' | 'blog' | 'review' | 'settings';

export function resolveImage(
  value: string | null | undefined,
  kind: MediaKind,
  id: unknown,
  slot: string | number,
  version?: string | number | Date
): string {
  if (!value) return '';
  if (value !== DATA_MARKER) return value;
  const v = version ? new Date(version).getTime() : 0;
  return `/media/${kind}/${String(id)}/${slot}?v=${v}`;
}

export const resolveImages = (
  values: Array<string | null | undefined> | undefined,
  kind: MediaKind,
  id: unknown,
  version?: string | number | Date
): string[] => (values || []).map((v, i) => resolveImage(v, kind, id, i, version)).filter(Boolean);
