/**
 * Minimal axios-shaped fetch client (`api.get('/x', { params })` → `{ data }`) so the existing
 * service modules work unchanged. Auth is an httpOnly cookie: no tokens in JS, no localStorage.
 */
export class HttpError extends Error {
  response: { status: number; data: any };
  constructor(status: number, data: any) {
    super(data?.message || `Request failed (${status})`);
    this.response = { status, data };
  }
}

type Opts = { params?: Record<string, unknown>; headers?: Record<string, string>; signal?: AbortSignal };

function qs(params?: Record<string, unknown>) {
  if (!params) return '';
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue;
    sp.set(k, Array.isArray(v) ? v.join(',') : String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : '';
}

async function request<T = any>(method: string, url: string, body?: unknown, opts: Opts = {}): Promise<{ data: T }> {
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  const res = await fetch(`/api${url}${qs(opts.params)}`, {
    method,
    credentials: 'same-origin',
    headers: isForm ? Object.fromEntries(Object.entries(opts.headers || {}).filter(([k]) => k.toLowerCase() !== 'content-type')) : { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...opts.headers },
    body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
    signal: opts.signal,
  });
  let data: any = null;
  try {
    data = await res.json();
  } catch {
    /* empty body */
  }
  if (!res.ok) throw new HttpError(res.status, data);
  return { data: data as T };
}

const api = {
  get: <T = any>(url: string, opts?: Opts) => request<T>('GET', url, undefined, opts),
  post: <T = any>(url: string, body?: unknown, opts?: Opts) => request<T>('POST', url, body, opts),
  put: <T = any>(url: string, body?: unknown, opts?: Opts) => request<T>('PUT', url, body, opts),
  delete: <T = any>(url: string, opts?: Opts) => request<T>('DELETE', url, undefined, opts),
};

export default api;
export const errorMessage = (e: any, fallback = 'Something went wrong') => e?.response?.data?.message || e?.message || fallback;
