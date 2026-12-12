import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from './db';
import { getAuthUser } from './auth';
import { rateLimit } from './rateLimit';

export class ApiError extends Error {
  statusCode: number;
  errors?: unknown;
  constructor(statusCode: number, message: string, errors?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
  static badRequest = (m: string, e?: unknown) => new ApiError(400, m, e);
  static unauthorized = (m = 'Not authorized to access this route') => new ApiError(401, m);
  static forbidden = (m = 'You do not have permission to perform this action') => new ApiError(403, m);
  static notFound = (m = 'Resource not found') => new ApiError(404, m);
  static conflict = (m: string) => new ApiError(409, m);
  static tooMany = (m = 'Too many requests, please try again later.') => new ApiError(429, m);
}

export interface Pagination {
  page: number;
  limit: number;
  totalPages: number;
  totalItems: number;
}

export const ok = (data: unknown, init?: { status?: number; message?: string; count?: number; pagination?: Pagination; headers?: HeadersInit }) =>
  NextResponse.json(
    {
      success: true,
      data,
      message: init?.message ?? '',
      ...(init?.count !== undefined ? { count: init.count } : {}),
      ...(init?.pagination ? { pagination: init.pagination } : {}),
    },
    { status: init?.status ?? 200, headers: init?.headers }
  );

export const created = (data: unknown, message = 'Created successfully') => ok(data, { status: 201, message });
export const updated = (data: unknown, message = 'Updated successfully') => ok(data, { message });
export const deleted = (message = 'Deleted successfully') => ok(null, { message });

/** Convert thrown errors (ApiError, Mongoose, zod, JWT) to the JSON error shape the UI expects. */
export function toErrorResponse(err: any): NextResponse {
  let status = err?.statusCode || 500;
  let message = err?.message || 'Internal Server Error';
  let errors = err?.errors;

  if (err?.name === 'ZodError') {
    status = 400;
    errors = err.issues.map((i: any) => ({ field: i.path.join('.'), message: i.message }));
    message = err.issues.map((i: any) => `${i.path.join('.') || 'body'}: ${i.message}`).join(', ');
  } else if (err?.name === 'CastError') {
    status = 404;
    message = `Resource not found. Invalid ${err.path}: ${err.value}`;
  } else if (err?.code === 11000) {
    status = 409;
    message = `Duplicate field value: ${Object.keys(err.keyValue || {})[0]}. Please use another value.`;
  } else if (err?.name === 'ValidationError') {
    status = 400;
    const msgs = Object.values(err.errors || {}).map((e: any) => e.message);
    message = `Invalid input data. ${msgs.join('. ')}`;
    errors = msgs;
  }

  if (status >= 500) console.error('[api]', err);
  return NextResponse.json(
    { success: false, message: status >= 500 && process.env.NODE_ENV === 'production' ? 'Internal Server Error' : message, errors },
    { status }
  );
}

export type Ctx<P = Record<string, string>> = { params: Promise<P> };

type HandlerOpts = {
  auth?: 'none' | 'optional' | 'user' | 'admin';
  limit?: { key: string; max: number; windowMs: number };
};

type HandlerFn<P> = (args: {
  req: NextRequest;
  params: P;
  user: any | null;
}) => Promise<NextResponse> | NextResponse;

/**
 * Wraps a route handler: DB connect, optional rate limit, auth, uniform error handling.
 */
export function route<P = Record<string, string>>(opts: HandlerOpts, fn: HandlerFn<P>) {
  return async (req: NextRequest, ctx: Ctx<P>) => {
    try {
      if (opts.limit) {
        const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
        if (!rateLimit(`${opts.limit.key}:${ip}`, opts.limit.max, opts.limit.windowMs)) throw ApiError.tooMany();
      }
      await connectDB();
      const mode = opts.auth ?? 'none';
      let user: any = null;
      if (mode !== 'none') {
        user = await getAuthUser(req);
        if (mode === 'user' || mode === 'admin') {
          if (!user) throw ApiError.unauthorized();
          if (mode === 'admin' && user.role !== 'admin') throw ApiError.forbidden();
        }
      }
      const params = (ctx?.params ? await ctx.params : {}) as P;
      return await fn({ req, params, user });
    } catch (err) {
      return toErrorResponse(err);
    }
  };
}

export async function readJson<T = any>(req: NextRequest): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    throw ApiError.badRequest('Invalid JSON body');
  }
}

export function pageParams(req: NextRequest, defLimit = 10, maxLimit = 100) {
  const sp = req.nextUrl.searchParams;
  const page = Math.max(parseInt(sp.get('page') || '1', 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(sp.get('limit') || String(defLimit), 10) || defLimit, 1), maxLimit);
  return { page, limit, skip: (page - 1) * limit, sp };
}

export const paginate = (page: number, limit: number, total: number): Pagination => ({
  page,
  limit,
  totalPages: Math.ceil(total / limit),
  totalItems: total,
});
