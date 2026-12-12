import ContactMessage from '@/models/ContactMessage';
import { ApiError, readJson, route, updated } from '@/lib/http';
import { replyContactSchema } from '@/lib/validators';
import { sendContactReplyEmail } from '@/lib/email';

export const PUT = route<{ id: string }>({ auth: 'admin' }, async ({ req, params }) => {
  const { reply } = replyContactSchema.parse(await readJson(req));
  const m: any = await ContactMessage.findById(params.id);
  if (!m) throw ApiError.notFound('Message not found');
  m.reply = reply;
  m.isRead = true;
  await m.save();
  await sendContactReplyEmail(m.email, reply, m.subject).catch(() => console.warn('Reply email could not be sent'));
  return updated(m);
});
