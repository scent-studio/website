'use client';
/**
 * Socket.IO can't run on serverless, so "new order" alerts for the admin panel are delivered by
 * light polling instead. Exposes the same on/off surface the admin modal already uses.
 */
type Handler = (payload: any) => void;

class OrderPoller {
  private handlers = new Set<Handler>();
  private timer: ReturnType<typeof setInterval> | null = null;
  private since = new Date().toISOString();

  on(event: string, h: Handler) {
    if (event !== 'newOrder') return;
    this.handlers.add(h);
    if (!this.timer) this.timer = setInterval(() => void this.tick(), 30_000);
  }
  off(event: string, h: Handler) {
    if (event !== 'newOrder') return;
    this.handlers.delete(h);
    if (!this.handlers.size && this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
  private async tick() {
    if (document.hidden) return;
    try {
      const res = await fetch(`/api/orders/latest?since=${encodeURIComponent(this.since)}`, { credentials: 'same-origin' });
      if (!res.ok) return;
      const { data } = await res.json();
      for (const o of data || []) {
        this.since = o.createdAt > this.since ? o.createdAt : this.since;
        this.handlers.forEach((h) => h(o));
      }
    } catch {
      /* ignore transient errors */
    }
  }
}

let poller: OrderPoller | null = null;
export const getAdminSocket = () => (poller ??= new OrderPoller());
