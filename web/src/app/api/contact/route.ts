import ContactMessage from '@/models/ContactMessage';
import { created, ok, pageParams, paginate, readJson, route } from '@/lib/http';
import { contactSchema } from '@/lib/validators';
import { sendEmail } from '@/lib/email';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export const POST = route({ limit: { key: 'contact', max: 10, windowMs: 60 * 60_000 } }, async ({ req }) => {
  const body = contactSchema.parse(await readJson(req));
  const msg = await ContactMessage.create({ ...body, phone: body.phone || '' });
  const notifyTo = process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER;
  if (notifyTo) {
    sendEmail({
      to: notifyTo,
      subject: `New contact message: ${body.subject.replace(/[\r\n]/g, ' ')}`,
      text: `From: ${body.name} <${body.email}>\nPhone: ${body.phone || '—'}\n\n${body.message}`,
      html: `<div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;padding:20px;">
        <h2 style="font-weight:normal;">New contact message</h2>
        <p><strong>From:</strong> ${esc(body.name)} &lt;${esc(body.email)}&gt;</p>
        <p><strong>Phone:</strong> ${esc(body.phone || '—')}</p>
        <p><strong>Subject:</strong> ${esc(body.subject)}</p>
        <p style="white-space:pre-wrap;border-top:1px solid #eee;padding-top:12px;">${esc(body.message)}</p></div>`,
    }).catch((e) => console.warn('Contact notification failed:', e?.message || e));
  }
  return created(msg, 'Your message has been received. We will get back to you shortly.');
});

export const GET = route({ auth: 'admin' }, async ({ req }) => {
  const { page, limit, skip, sp } = pageParams(req, 20);
  const filter: Record<string, unknown> = {};
  if (sp.get('isRead') !== null) filter.isRead = sp.get('isRead') === 'true';
  const [rows, total] = await Promise.all([ContactMessage.find(filter).sort('-createdAt').skip(skip).limit(limit), ContactMessage.countDocuments(filter)]);
  return ok(rows, { count: total, pagination: paginate(page, limit, total) });
});
