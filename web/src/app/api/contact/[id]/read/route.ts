import ContactMessage from '@/models/ContactMessage';
import { ApiError, route, updated } from '@/lib/http';

export const PUT = route<{ id: string }>({ auth: 'admin' }, async ({ params }) => {
  const m = await ContactMessage.findByIdAndUpdate(params.id, { isRead: true }, { new: true });
  if (!m) throw ApiError.notFound('Message not found');
  return updated(m);
});
