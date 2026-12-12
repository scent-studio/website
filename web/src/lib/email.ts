import nodemailer from 'nodemailer';

interface EmailOptions {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export async function sendEmail(opts: EmailOptions): Promise<void> {
  if (!opts.to) return;
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM_EMAIL, SMTP_FROM_NAME } = process.env;
  if (!SMTP_USER || !SMTP_PASS) {
    console.warn('SMTP not configured — skipping email to', opts.to);
    return;
  }
  const port = parseInt(SMTP_PORT || '587', 10);
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  await transporter.sendMail({
    from: `"${SMTP_FROM_NAME || 'Scent Studio'}" <${SMTP_FROM_EMAIL || SMTP_USER}>`,
    ...opts,
  });
}

export const sendPasswordResetEmail = (email: string, resetUrl: string) =>
  sendEmail({
    to: email,
    subject: 'Password Reset Request - Scent Studio',
    html: `<h1>Password Reset Request</h1>
      <p>You requested a password reset. Click the link below to reset your password:</p>
      <a href="${esc(resetUrl)}">${esc(resetUrl)}</a>
      <p>This link will expire in 10 minutes.</p>
      <p>If you did not request this, please ignore this email.</p>`,
  });

export const sendVerificationEmail = (email: string, url: string) =>
  sendEmail({
    to: email,
    subject: 'Email Verification - Scent Studio',
    html: `<h1>Email Verification</h1>
      <p>Thank you for registering. Please verify your email by clicking the link below:</p>
      <a href="${esc(url)}">${esc(url)}</a>
      <p>This link will expire in 24 hours.</p>`,
  });

export const sendContactReplyEmail = (email: string, reply: string, subject: string) =>
  sendEmail({
    to: email,
    subject: `Re: ${subject} - Scent Studio`,
    html: `<h1>Response to your inquiry</h1><p>${esc(reply).replace(/\n/g, '<br/>')}</p>`,
  });

const formatPKR = (n: number) => `Rs. ${Math.round(Number(n) || 0).toLocaleString('en-PK')}`;

export async function sendOrderConfirmationEmail(email: string, o: any): Promise<void> {
  if (!email) return;
  const shortId = String(o._id || '').slice(-8).toUpperCase();
  const customerName = o.guestInfo?.name || o.shippingAddress?.name || 'Customer';
  const items = Array.isArray(o.orderItems) ? o.orderItems : [];
  const rows = items
    .map(
      (i: any) => `<tr>
        <td style="padding:10px 0;border-bottom:1px solid #eee;color:#333;">${esc(i.name || 'Product')}${i.size ? ` (${esc(i.size)})` : ''}
          <div style="color:#888;font-size:12px;">Qty: ${esc(i.quantity)}</div></td>
        <td style="padding:10px 0;border-bottom:1px solid #eee;text-align:right;color:#333;">${formatPKR((i.price || 0) * (i.quantity || 1))}</td>
      </tr>`
    )
    .join('');
  const payment =
    o.paymentMethod === 'cash_on_delivery' ? 'Cash on Delivery' : o.paymentMethod === 'bank_transfer' ? 'Bank Transfer' : o.paymentMethod || '—';

  await sendEmail({
    to: email,
    subject: `Thank you for your order #${shortId} — Scent Studio`,
    text: `Hi ${customerName},\n\nThank you for ordering from Scent Studio!\nOrder #${shortId}\nTotal: ${formatPKR(o.total)}\n\nWe will notify you when your order ships.\n\n— Scent Studio`,
    html: `<div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;padding:24px;background:#faf8f5;color:#2c2c2c;">
      <div style="text-align:center;padding-bottom:20px;border-bottom:1px solid #e8e0d4;">
        <h1 style="margin:0;font-size:24px;letter-spacing:0.12em;font-weight:normal;">Scent Studio</h1>
        <p style="margin:8px 0 0;color:#8a7a5e;font-size:13px;">Premium Fragrances in Pakistan</p>
      </div>
      <h2 style="font-size:20px;font-weight:normal;margin:28px 0 12px;">Thank you for your order!</h2>
      <p style="line-height:1.6;color:#555;">Hi ${esc(customerName)}, we received your order and we're getting it ready. Your order confirmation number is <strong>#${shortId}</strong>.</p>
      <table style="width:100%;border-collapse:collapse;margin:24px 0;">${rows}</table>
      <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
        <tr><td style="padding:4px 0;color:#777;">Subtotal</td><td style="padding:4px 0;text-align:right;">${formatPKR(o.subtotal)}</td></tr>
        <tr><td style="padding:4px 0;color:#777;">Shipping</td><td style="padding:4px 0;text-align:right;">${Number(o.shippingCost) === 0 ? 'Free' : formatPKR(o.shippingCost)}</td></tr>
        ${Number(o.discount) > 0 ? `<tr><td style="padding:4px 0;color:#777;">Discount</td><td style="padding:4px 0;text-align:right;color:#2d6a4f;">-${formatPKR(o.discount)}</td></tr>` : ''}
        <tr><td style="padding:12px 0 0;font-size:16px;border-top:1px solid #e8e0d4;"><strong>Total</strong></td><td style="padding:12px 0 0;text-align:right;font-size:16px;border-top:1px solid #e8e0d4;"><strong>${formatPKR(o.total)}</strong></td></tr>
      </table>
      <p style="color:#555;line-height:1.6;font-size:14px;"><strong>Payment:</strong> ${esc(payment)}<br/>
        <strong>Ship to:</strong> ${esc(o.shippingAddress?.street || '')}, ${esc(o.shippingAddress?.city || '')}${o.shippingAddress?.state ? `, ${esc(o.shippingAddress.state)}` : ''}</p>
      <p style="color:#555;line-height:1.6;">We'll notify you when your order ships. If you have any questions, reply to this email or WhatsApp us.</p>
      <p style="margin-top:32px;color:#8a7a5e;font-size:13px;text-align:center;">With love,<br/>Scent Studio</p>
    </div>`,
  });
}
