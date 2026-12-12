import { revalidateTag } from 'next/cache';
import type { ZodTypeAny } from 'zod';
import { ApiError, created, deleted, ok, pageParams, paginate, readJson, route, updated } from './http';

interface CrudConfig {
  Model: any;
  label: string;
  tags: string[];
  /** Field that must stay unique (case-sensitive), e.g. 'name' or 'code'. */
  unique?: string;
  sort?: string;
  populate?: any;
  /** Allow anonymous GET list / GET one. Defaults to admin-only. */
  publicRead?: boolean;
  /** Paginate the list endpoint. */
  paginated?: boolean;
  defaultLimit?: number;
  createSchema?: ZodTypeAny;
  updateSchema?: ZodTypeAny;
  buildFilter?: (sp: URLSearchParams) => Record<string, unknown>;
  normalize?: (body: any, ctx: { user: any }) => any;
  beforeDelete?: (id: string) => Promise<void>;
}

export const bust = (tags: string[]) => tags.forEach((t) => revalidateTag(t, 'max'));

export function makeCrud(cfg: CrudConfig) {
  const readAuth = cfg.publicRead ? 'none' : 'admin';
  const q = (query: any) => (cfg.populate ? query.populate(cfg.populate) : query);

  const list = route({ auth: readAuth }, async ({ req }) => {
    const sp = req.nextUrl.searchParams;
    const filter: Record<string, unknown> = { ...(cfg.buildFilter?.(sp) ?? {}) };
    if (sp.get('isActive') !== null) filter.isActive = sp.get('isActive') === 'true';
    if (cfg.paginated) {
      const { page, limit, skip } = pageParams(req, cfg.defaultLimit ?? 20);
      const [rows, total] = await Promise.all([
        q(cfg.Model.find(filter)).sort(cfg.sort ?? '-createdAt').skip(skip).limit(limit),
        cfg.Model.countDocuments(filter),
      ]);
      return ok(rows, { count: total, pagination: paginate(page, limit, total) });
    }
    return ok(await q(cfg.Model.find(filter)).sort(cfg.sort ?? '-createdAt'));
  });

  const create = route({ auth: 'admin' }, async ({ req, user }) => {
    let body = await readJson(req);
    if (cfg.createSchema) body = cfg.createSchema.parse(body);
    if (cfg.normalize) body = cfg.normalize(body, { user });
    if (cfg.unique && body[cfg.unique] != null && (await cfg.Model.findOne({ [cfg.unique]: body[cfg.unique] }))) {
      throw ApiError.conflict(`${cfg.label} with this ${cfg.unique} already exists`);
    }
    const doc = await cfg.Model.create(body);
    bust(cfg.tags);
    return created(await q(cfg.Model.findById(doc._id)));
  });

  const getOne = route<{ id: string }>({ auth: readAuth }, async ({ params }) => {
    const doc = await q(cfg.Model.findById(params.id));
    if (!doc) throw ApiError.notFound(`${cfg.label} not found`);
    return ok(doc);
  });

  const update = route<{ id: string }>({ auth: 'admin' }, async ({ req, params, user }) => {
    let body = await readJson(req);
    if (cfg.updateSchema) body = cfg.updateSchema.parse(body);
    if (cfg.normalize) body = cfg.normalize(body, { user });
    if (cfg.unique && body[cfg.unique] != null && (await cfg.Model.findOne({ [cfg.unique]: body[cfg.unique], _id: { $ne: params.id } }))) {
      throw ApiError.conflict(`${cfg.label} with this ${cfg.unique} already exists`);
    }
    // Load + save (not findByIdAndUpdate) so pre-save hooks (slug generation) run.
    const doc = await cfg.Model.findById(params.id);
    if (!doc) throw ApiError.notFound(`${cfg.label} not found`);
    doc.set(body);
    await doc.save();
    bust(cfg.tags);
    return updated(await q(cfg.Model.findById(doc._id)));
  });

  const remove = route<{ id: string }>({ auth: 'admin' }, async ({ params }) => {
    await cfg.beforeDelete?.(params.id);
    const doc = await cfg.Model.findByIdAndDelete(params.id);
    if (!doc) throw ApiError.notFound(`${cfg.label} not found`);
    bust(cfg.tags);
    return deleted(`${cfg.label} deleted successfully`);
  });

  return { list, create, getOne, update, remove };
}
